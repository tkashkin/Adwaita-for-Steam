from datetime import datetime
from pathlib import Path

ADW_ROOT = Path("adwaita")
ADW_CUSTOM = Path("custom")

ADW_COLORTHEMES = Path("colorthemes")
ADW_CSS = Path("css")
ADW_EXTRAS = Path("extras")
ADW_FONTS = Path("fonts")
ADW_WINDOWCONTROLS = Path("windowcontrols")

ADW_COLORTHEMES_DIR = ADW_ROOT / ADW_COLORTHEMES
ADW_EXTRAS_DIR = ADW_ROOT / ADW_EXTRAS
ADW_FONTS_DIR = ADW_ROOT / ADW_FONTS
ADW_WINDOWCONTROLS_DIR = ADW_ROOT / ADW_WINDOWCONTROLS

ADW_JS_EXTRAS = [
    "general/no-rounded-menus"
]

ADW_VERSION = (ADW_ROOT / "VERSION").read_text()

ADW_CONFIG_HEADER = (
    "/* Adwaita-for-Steam */\n"
    f"/* Version: {ADW_VERSION} */\n"
    f"/* Installed at: {datetime.now():%Y-%m-%d %H:%M:%S} */\n"
)