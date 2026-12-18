from __future__ import annotations

import json
from dataclasses import asdict
from typing import TYPE_CHECKING

from scripts.installer.consts import ADW_CONFIG_HEADER

from .args import AdwParsedOptionGroup

if TYPE_CHECKING:
    from ..options.general import AdwInstallTarget

class AdwJSConfigBuilder:
    _options: dict[str, AdwParsedOptionGroup]

    def __init__(self, options: dict[str, AdwParsedOptionGroup]):
        self._options = options

    def build(self, target: AdwInstallTarget):
        config_bytes = self._build_config().encode(encoding="utf-8")
        target.skin_config_js.write_bytes(config_bytes)

    def _build_config(self) -> str:
        serialized = { key: asdict(group) for key, group in self._options.items() if key != "general" }
        config = json.dumps(serialized, indent=4, default=str)

        return ADW_CONFIG_HEADER + f"\nexport default {config};"