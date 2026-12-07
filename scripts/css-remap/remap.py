#!/usr/bin/env python3
"""Update SteamUI class selectors using a classmap (e.g. from https://github.com/beallio/steamui-watch)."""

import argparse
import difflib
import json
import re
import sys
from collections import Counter
from dataclasses import dataclass, field
from pathlib import Path

DIRECTORY = Path(__file__).resolve().parent
MAPS = DIRECTORY / "maps"
SKIN = DIRECTORY.parent.parent / "adwaita"
IDENTIFIER = re.compile(r"(?:--|-?[_a-zA-Z])[-_a-zA-Z0-9]*")
COMMENT = r"/\*(?:[^*]|\*(?!/))*\*/"
STRING = r"""(?:"(?:\\[\s\S]|[^"\\])*"|'(?:\\[\s\S]|[^'\\])*')"""
ESCAPE = r"\\(?:[0-9a-fA-F]{1,6}(?:\r\n|[ \t\r\n\f])?|[\s\S])"
TOKEN = re.compile(rf"{COMMENT}|{STRING}|{ESCAPE}|[{{}};()[\],]")
CLASS = re.compile(rf"\.({IDENTIFIER.pattern})(?![-\w\\]|[^\x00-\x7f])")
ATTRIBUTE = re.compile(rf"""\[\s*class\s*(?P<operator>[*~]=)\s*(?P<quote>["']?)(?P<name>{IDENTIFIER.pattern})(?P=quote)\s*\]""")
TRIVIA = re.compile(rf"(?:\s|{COMMENT})*")
SUBSTRING_ATTRIBUTE = re.compile(rf"\[\s*class(?:\s|{COMMENT})*\*=", re.IGNORECASE)
SELECTOR_TOKEN = re.compile(
    rf"{COMMENT}|{STRING}|{ESCAPE}|\[(?:{STRING}|{COMMENT}|{ESCAPE}|[^\]'\"\\])*\]"
    rf"|:(?:is|where|not|has)\(|{CLASS.pattern}",
    re.IGNORECASE
)
SAME_LINE_COMMENT = re.compile(rf"[ \t]*({COMMENT})")
TRAILING_COMMENTS = re.compile(rf"(?:\s*{COMMENT})+\s*\Z")
SELECTOR_WHITESPACE = re.compile(rf"{COMMENT}|{STRING}|{ESCAPE}|[ \t\r\n\f]+")


@dataclass(frozen=True)
class ClassHistory:
    label: str
    classes: tuple[str, ...]
    prefixes: frozenset[str]


@dataclass
class SelectorStats:
    before: int = 0
    after: int = 0
    added: int = 0
    removed: int = 0
    rules_changed: int = 0
    unmapped: set[str] = field(default_factory=set)
    unresolved_substrings: set[str] = field(default_factory=set)

    def record_rule(self, original: str, updated: str | None, lookup: dict[str, ClassHistory]) -> None:
        before = count_selectors(original)
        after = count_selectors(updated or "")
        self.before += before.total()
        self.after += after.total()
        self.added += (after - before).total()
        self.removed += (before - after).total()
        self.rules_changed += bool(before and original != updated)
        if not before:
            return
        for match in SELECTOR_TOKEN.finditer(original):
            token = match[0]
            if cls := CLASS.fullmatch(token):
                if cls[1] not in lookup:
                    self.unmapped.add(token)
            elif SUBSTRING_ATTRIBUTE.match(token):
                attribute = ATTRIBUTE.fullmatch(token)
                history = lookup.get(attribute["name"]) if attribute else None
                if history is None or attribute["name"] not in history.prefixes:
                    self.unresolved_substrings.add(token)
            elif attribute := ATTRIBUTE.fullmatch(token):
                if attribute["name"] not in lookup:
                    self.unmapped.add(token)

    def add(self, other: "SelectorStats") -> None:
        self.before += other.before
        self.after += other.after
        self.added += other.added
        self.removed += other.removed
        self.rules_changed += other.rules_changed
        self.unmapped.update(other.unmapped)
        self.unresolved_substrings.update(other.unresolved_substrings)

    def report(self, name: str, stream) -> None:
        print(
            f"{name}: {self.before} → {self.after} selectors "
            f"(+{self.added}, -{self.removed}), {self.rules_changed} rules changed",
            file=stream
        )
        if self.unmapped:
            print(f"  Unmapped classes ({len(self.unmapped)}): {', '.join(sorted(self.unmapped))}", file=stream)
        if self.unresolved_substrings:
            print(
                f"  Dropped substring matches ({len(self.unresolved_substrings)} unique): "
                f"{', '.join(sorted(self.unresolved_substrings))}",
                file=stream
            )


def read_classmap(path: Path) -> dict[str, list[str]]:
    data = json.loads(path.read_bytes())
    if not isinstance(data, dict):
        raise ValueError(f"{path}: expected an object of class histories")
    for key, names in data.items():
        if not isinstance(names, list) or not names or not all(isinstance(name, str) for name in names):
            raise ValueError(f"{path}: expected a nonempty list of names for {key!r}")
    return data


def load_classmap(path: Path, keep: int) -> dict[str, ClassHistory]:
    data = read_classmap(path)
    if not data:
        raise ValueError(f"{path}: expected a nonempty object of class histories")
    for key, names in read_classmap(MAPS / "overlay.json").items():
        # The last name is current. Move existing overlay names to the end too.
        overrides = dict.fromkeys(reversed(names))
        data[key] = [name for name in data.get(key, []) if name not in overrides] + list(reversed(overrides))

    lookup = {}
    ambiguous = set()
    for key, names in data.items():
        _, _, member = key.partition("_")
        current = names[-1]
        if not IDENTIFIER.fullmatch(current):
            continue  # Steam also exports values such as breakpoint sizes.

        # The published histories include synthetic lookup aliases as well as CSS classes.
        # A readable module alias and its trailing-underscore form identify the legacy prefix.
        prefixes = {
            name for name in names[:-1]
            if name.endswith(f"_{member}_") and name[:-1] in names
        }
        aliases = {key, f"_{key}", member}
        for prefix in prefixes:
            aliases.update((prefix, prefix[:-1]))
            aliases.update(
                name for name in names[:-1]
                if name.startswith(prefix) and len(name.removeprefix(prefix)) == 5
            )
        versions = [current]
        versions.extend(
            name for name in reversed(names[:-1])
            if name not in aliases and IDENTIFIER.fullmatch(name)
        )
        classes = tuple(f".{name}" for name in list(dict.fromkeys(versions))[:keep])
        label = next(iter(sorted(prefixes)), "").removesuffix("_") or member or key
        history = ClassHistory(label, classes, frozenset(prefixes))

        for name in names:
            if name in lookup and lookup[name] != history:
                ambiguous.add(name)
            lookup[name] = history

    return {name: history for name, history in lookup.items() if name not in ambiguous}


def split_selectors(text: str):
    """Split on selector-list commas and keep same-line comments with their branch."""
    start = depth = 0
    for token in TOKEN.finditer(text):
        value = token[0]
        if value in ("(", "["):
            depth += 1
        elif value in (")", "]"):
            depth -= 1
        elif value == "," and depth == 0:
            end = token.end()
            # A trailing comment can follow the comma, as in ".old, /* explanation */".
            while match := SAME_LINE_COMMENT.match(text, end):
                end = match.end()
            yield text[start:token.start()] + text[token.end():end]
            start = end
    yield text[start:]


def count_selectors(prelude: str) -> Counter[str]:
    """Count selector occurrences in one rule, ignoring comments and line wrapping."""
    prelude = prelude[TRIVIA.match(prelude).end():]
    if prelude.startswith("@"):
        return Counter()

    selectors = Counter()
    for part in split_selectors(prelude):
        selector = SELECTOR_WHITESPACE.sub(
            lambda token: "" if token[0].startswith("/*") else " " if token[0].isspace() else token[0],
            part
        ).strip()
        if selector:
            selectors[selector] += 1
    return selectors


def closing_parenthesis(text: str, start: int) -> int:
    depth = 1
    for token in TOKEN.finditer(text, start):
        if token[0] == "(":
            depth += 1
        elif token[0] == ")":
            depth -= 1
            if depth == 0:
                return token.start()
    return len(text)


def render_selector(
    selector: str, lookup: dict[str, ClassHistory], labels: dict, version: int, versions: int
) -> str | None:
    """Render one history position across all mapped classes in a selector."""
    pieces = []
    start = 0
    while token := SELECTOR_TOKEN.search(selector, start):
        pieces.append(selector[start:token.start()])
        text = token[0]
        start = token.end()
        history = None
        if text.startswith("["):
            attribute = ATTRIBUTE.fullmatch(text)
            if attribute:
                history = lookup.get(attribute["name"])
            if SUBSTRING_ATTRIBUTE.match(text) and (
                not attribute or history is None or attribute["name"] not in history.prefixes
            ):
                return None
        elif text.startswith("."):
            history = lookup.get(text[1:])
        elif text.startswith(":"):
            end = closing_parenthesis(selector, start)
            if end == len(selector):
                return selector
            inner = selector[start:end]
            names = [CLASS.fullmatch(name.strip()) for name in split_selectors(inner)]
            # Unwrap class-only :is() groups produced by earlier versions of the remapper.
            if text.lower() == ":is(" and all(names):
                alternatives = {lookup.get(name[1]) for name in names}
                if len(alternatives) == 1:
                    history = alternatives.pop()
            if history is None:
                branches = tuple(part.strip() for part in split_selectors(inner))
                # Keep all exclusions in one :not() so a selector with only
                # negative class tests cannot match by choosing another version.
                ranks = range(versions) if text.lower() == ":not(" else (version)
                inner_labels = {}
                expanded = tuple(dict.fromkeys(
                    variant
                    for branch in branches
                    for rank in ranks
                    if (variant := render_selector(branch, lookup, inner_labels, rank, versions)) is not None
                ))
                if not expanded:
                    return None
                labels.update(inner_labels)
                if inner_labels or expanded != branches:
                    inner = ", ".join(expanded)
                text = f"{text}{inner})"
            start = end + 1

        if history is None:
            pieces.append(text)
        else:
            labels[history.label] = None
            # Reuse the oldest known name when this history has fewer changes.
            pieces.append(history.classes[min(version, len(history.classes) - 1)])

    pieces.append(selector[start:])
    return "".join(pieces)


def remap_selector(prelude: str, lookup: dict[str, ClassHistory], comments: bool, versions: int) -> str | None:
    leading = TRIVIA.match(prelude).end()
    first = prelude[leading:]
    if first.startswith("@") or not first:
        return prelude

    prefix = prelude[:leading]
    indent = re.search(r"[ \t]*\Z", prefix)[0]
    trailing = prelude[len(prelude.rstrip()):]
    brace_indent = trailing.rsplit("\n", 1)[1] if "\n" in trailing else indent
    newline = "\r\n" if "\r\n" in prelude else "\n"
    groups = {}
    changed = False
    for part in split_selectors(first):
        part = part.strip()
        front = TRIVIA.match(part).end()
        tail = TRAILING_COMMENTS.search(part, front)
        selector = part[front:tail.start() if tail else None].rstrip()
        labels = {}
        variants = tuple(dict.fromkeys(
            variant
            for version in range(versions)
            if (variant := render_selector(selector, lookup, labels, version, versions)) is not None
        ))
        changed |= bool(labels) or variants != (selector)
        if not variants:
            continue
        variants = tuple(SELECTOR_WHITESPACE.sub(
            lambda token: " " if token[0].isspace() and "\n" in token[0] else token[0], variant
        ) for variant in variants)
        group = groups.setdefault(variants, {"before": {}, "after": {}, "labels": {}, "inline": False})
        if front:
            group["before"][part[:front].strip()] = None
        if tail:
            group["after"][tail[0].strip()] = None
        group["labels"].update(labels)
        group["inline"] |= bool(re.search(COMMENT, selector))

    if not changed:
        return prelude
    if not groups:
        return None

    lines = []
    for index, (variants, group) in enumerate(groups.items(), 1):
        before, after, labels = group["before"], group["after"], group["labels"]
        lines.extend(before)
        line = ", ".join(variants)
        more_groups = index < len(groups)
        if more_groups:
            line += ","
        spacing = " " if more_groups else "  "
        if after:
            line += spacing + " ".join(after)
        elif comments and labels and not (before or group["inline"]):
            label_text = ", ".join(label.replace("*/", "* /") for label in labels)
            line += f"{spacing}/* {label_text} */"
        lines.append(line)
    return prefix + (newline + indent).join(lines) + newline + brace_indent


def remap_css(
    css: str, lookup: dict[str, ClassHistory], comments: bool, stats: SelectorStats | None = None
) -> str:
    """Find rule preludes, including those inside nested rules and at-rules."""
    versions = max((len(history.classes) for history in lookup.values()), default=1)
    parts = []
    start = depth = 0
    property_braces = 0
    removed_braces = 0
    for token in TOKEN.finditer(css):
        value = token[0]
        if value in ("(", "["):
            depth += 1
        elif value in (")", "]"):
            depth -= 1
        elif depth == 0 and value in ("{", "}", ";"):
            chunk = css[start:token.start()]
            if property_braces:
                property_braces += (value == "{") - (value == "}")
                continue
            if value == "{" and re.match(r"--[-\w]+\s*:", chunk[TRIVIA.match(chunk).end():]):
                property_braces = 1
                continue
            if removed_braces:
                if stats is not None and value == "{":
                    stats.record_rule(chunk, None, lookup)
                removed_braces += (value == "{") - (value == "}")
                start = token.end()
                continue
            updated = remap_selector(chunk, lookup, comments, versions) if value == "{" else chunk
            if stats is not None and value == "{":
                stats.record_rule(chunk, updated, lookup)
            if updated is None:
                removed_braces = 1
                continue
            parts.append(updated)
            parts.append(value)
            start = token.end()
    parts.append(css[start:])
    return "".join(parts)


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("classmap", nargs="?", type=Path, help="steamui-watch JSON file or bundled build ID (default: latest bundled build)")
    parser.add_argument("--skin-dir", type=Path, default=SKIN, help="CSS root")
    parser.add_argument("--keep", type=int, default=2, help="names per class, including the current one (default: 2)")
    parser.add_argument("--comments", action="store_true", help="add readable names to selectors without comments")
    parser.add_argument("--dry-run", action="store_true", help="show a unified diff on stdout and stats on stderr, without writing files")
    args = parser.parse_args()

    if args.keep < 1:
        parser.error("--keep must be at least 1")
    if not args.skin_dir.is_dir():
        parser.error(f"skin directory does not exist: {args.skin_dir}")
    classmap = args.classmap
    if classmap is None:
        classmap = max(
            (path for path in MAPS.glob("*.json") if path.stem.isascii() and path.stem.isdecimal()),
            key=lambda path: int(path.stem),
            default=None
        )
        if classmap is None:
            parser.error(f"no bundled classmaps found in {MAPS}")
    elif str(classmap).isascii() and str(classmap).isdecimal():
        classmap = MAPS / f"{classmap}.json"

    try:
        lookup = load_classmap(classmap, args.keep)
        total = SelectorStats()
        files_processed = files_changed = 0
        stats_stream = sys.stderr if args.dry_run else sys.stdout
        for path in sorted(args.skin_dir.rglob("*.css")):
            if path.is_symlink() or not path.is_file():
                continue
            original = path.read_bytes().decode("utf-8")
            name = str(path.relative_to(args.skin_dir))
            stats = SelectorStats()
            updated = remap_css(original, lookup, args.comments, stats)
            if updated != original:
                files_changed += 1
                if args.dry_run:
                    sys.stdout.writelines(difflib.unified_diff(
                        original.splitlines(keepends=True), updated.splitlines(keepends=True),
                        fromfile=f"a/{name}", tofile=f"b/{name}", n=0
                    ))
                    sys.stdout.flush()
                else:
                    path.write_bytes(updated.encode("utf-8"))
            stats.report(name, stats_stream)
            total.add(stats)
            files_processed += 1
        total.report(f"Total ({files_processed} files processed, {files_changed} changed)", stats_stream)
    except (OSError, ValueError) as error:
        parser.exit(1, f"{parser.prog}: {error}\n")


if __name__ == "__main__":
    main()
