"""Translate the theme's legacy CSS module names for Steam's Vite UI.

The class correspondence was derived from matching Steam's stylesheet rules:
SteamTracking 70259c997f18a83e40af9c16893ac91dce01682d and the
December 2026 client (shared stylesheet chunk~7c8d31ab0c).
Only the installed copy of the theme is rewritten.
"""
import json
import re
from pathlib import Path


def class_mapping(target):
    if not target.is_modern:
        return {}
    mapping = json.loads((Path(__file__).resolve().parent.parent / 'data/vite-classes.json').read_text())
    # Fail closed on unknown builds rather than assigning unrelated classes.
    anchor = mapping['_3Z7VQ1IMk4E3HsHvrkLNgo']
    if not any(anchor in p.read_text(encoding='utf-8') for p in target.css_dir.glob('chunk~*.css')):
        raise ValueError('This Steam UI build needs a new CSS class compatibility map')
    return mapping


def translate_classes(content, mapping):
    if not mapping:
        return content
    return re.sub(r'(?<![\w-])[A-Za-z_][\w-]*(?![\w-])',
                  lambda m: mapping.get(m[0], m[0]), content)


def adapt_skin(target, mapping):
    for path in target.skin_dir.rglob('*'):
        if path.suffix in ('.css', '.js'):
            content = path.read_text(encoding='utf-8')
            translated = translate_classes(content, mapping)
            if translated != content:
                path.write_text(translated, encoding='utf-8')
