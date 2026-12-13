from argparse import Namespace, _ArgumentGroup
from dataclasses import dataclass
from enum import StrEnum

from ..consts import ADW_CSS
from ..utils.args import AdwOptionGroup, AdwParsedOptionGroup
from ..utils.css import AdwCSSConfig, AdwCSSImport

ADW_LIBRARY_DETAILS = ADW_CSS / "main" / "library" / "details"

class AdwDetailsLayout(StrEnum):
    HEADER_FIRST = "header-first"
    ARTWORK_FIRST = "artwork-first"

class AdwDetailsStyle(StrEnum):
    EXTENDED = "extended"
    COMPACT = "compact"

@dataclass
class AdwLibrary(AdwParsedOptionGroup):
    layout: AdwDetailsLayout
    style: AdwDetailsStyle

    def to_css(self) -> AdwCSSConfig:
        return AdwCSSConfig(
            imports=[
                AdwCSSImport(file=ADW_LIBRARY_DETAILS / "header" / f"{self.style}.css"),
                AdwCSSImport(file=ADW_LIBRARY_DETAILS / "layout" / f"{self.layout}.css")
            ],
            blocks=[]
        )

class AdwLibraryOptions(AdwOptionGroup):
    title = "library"

    def add_options(self, args: _ArgumentGroup):
        args.add_argument(
            "--details-layout",
            help="set the game details layout (default: %(default)s)",
            choices=AdwDetailsLayout,
            default=AdwDetailsLayout.HEADER_FIRST,
            type=AdwDetailsLayout
        )
        args.add_argument(
            "--details-style",
            help="set the game details header style (default: %(default)s)",
            choices=AdwDetailsStyle,
            default=AdwDetailsStyle.EXTENDED,
            type=AdwDetailsStyle
        )

    def parse(self, args: Namespace) -> AdwLibrary:
        return AdwLibrary(layout=args.details_layout, style=args.details_style)

    def list_options(self):
        pass
