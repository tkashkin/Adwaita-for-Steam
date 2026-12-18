from __future__ import annotations

from dataclasses import dataclass
from pathlib import Path
from typing import TYPE_CHECKING, Self

from ..consts import *
from .log import *

if TYPE_CHECKING:
    from ..options.general import AdwInstallTarget

ADW_CSS_INDENT = " " * 4

@dataclass
class AdwCSSImport:
    file: Path
    media_queries: list[str] | None = None
    comment: str | None = None

    def to_css(self) -> str:
        options = ""
        if self.media_queries:
            options += " " + " ".join([f"({q})" for q in self.media_queries])
        comment = f" /* {self.comment} */" if self.comment else ""
        return f"@import \"{self.file.as_posix()}\"{options};{comment}"

@dataclass
class AdwCSSBlock:
    selectors: list[str]
    rules: list[str]
    nested_blocks: list[Self] | None = None
    comment: str | None = None

    def to_css(self, indent: int = 0) -> str:
        if not self.selectors:
            raise ValueError("[AdwCSSBlock] CSS blocks must have at least one selector")

        css = ""
        indent_str = ADW_CSS_INDENT * indent

        if self.comment:
            css += f"{indent_str}/* {self.comment} */\n{indent_str}"

        css += f",\n{indent_str}".join(self.selectors) + f"\n{indent_str}{{"

        if self.rules:
            css += f"\n{indent_str}{ADW_CSS_INDENT}" + f"\n{indent_str}{ADW_CSS_INDENT}".join(self.rules) + "\n"

        if self.nested_blocks:
            css += "\n" + "\n\n".join([b.to_css(indent + 1) for b in self.nested_blocks])

        return indent_str + css.strip() + f"\n{indent_str}}}"

@dataclass
class AdwCSSConfig:
    imports: list[AdwCSSImport]
    blocks: list[AdwCSSBlock]

class AdwCSSConfigBuilder:
    _configs: list[AdwCSSConfig]

    def __init__(self, configs: list[AdwCSSConfig]):
        self._configs = configs

    def append(self, config: AdwCSSConfig):
        self._configs.append(config)

    def build(self, target: AdwInstallTarget):
        config_bytes = self._build_config().encode(encoding="utf-8")
        target.skin_config_css.write_bytes(config_bytes)

    def _build_config(self) -> str:
        imports = ""
        blocks = ""

        for c in self._configs:
            if c.imports:
                imports += "\n" + "\n".join([i.to_css() for i in c.imports])
            if c.blocks:
                blocks += "\n" + "\n\n".join([b.to_css() for b in c.blocks]) + "\n"

        return ADW_CONFIG_HEADER + imports + "\n" + blocks