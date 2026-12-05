from __future__ import annotations

import re
from typing import TYPE_CHECKING

from .log import critical

if TYPE_CHECKING:
    from ..options.general import AdwInstallTarget

ADW_PATCH = (
    "<script type=module src=/adwaita/js/shared.js></script>"
    "<link rel=stylesheet href=/adwaita/css/shared.css>"
    "<link rel=stylesheet href=/adwaita/config.css>"
)

ADW_RE_MODULE_PRELOAD = re.compile(r'<link rel="modulepreload"[^>]*>')
ADW_RE_HEAD_END = re.compile(r"</head>")

class AdwPatcher:
    def is_patched(self, target: AdwInstallTarget) -> bool:
        return ADW_PATCH.encode("utf-8") in target.entrypoint.read_bytes()

    def patch(self, target: AdwInstallTarget):
        original = target.entrypoint.read_bytes()
        html = original.decode("utf-8")
        if ADW_PATCH in html:
            return

        html = re.sub(r">\s+<", "><", html).strip()
        html, count = ADW_RE_HEAD_END.subn(ADW_PATCH + "</head>", html, count=1)
        if not count:
            raise ValueError(f"Could not find the closing head tag in \"{target.entrypoint}\"")

        patched = html.encode("utf-8")
        while len(patched) > len(original):
            html, count = ADW_RE_MODULE_PRELOAD.subn("", html, count=1)
            if not count:
                raise critical(f"Not enough space for the patch in \"{target.entrypoint}\"")
            patched = html.encode("utf-8")

        target.entrypoint.with_suffix(".original.html").write_bytes(original)
        target.entrypoint.write_bytes(patched.ljust(len(original), b" "))

    def unpatch(self, target: AdwInstallTarget):
        if self.is_patched(target):
            target.entrypoint.with_suffix(".original.html").replace(target.entrypoint)