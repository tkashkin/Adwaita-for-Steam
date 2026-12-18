# Adwaita for Steam

A skin to make Steam look more like a native GNOME app

<p align="center">
    <img alt="Dark" src="/screenshots/dark.png" width="45%">
    &nbsp; &nbsp; &nbsp; &nbsp;
    <img alt="Light" src="/screenshots/light.png" width="45%">
</p>

### Limitations

* **Steam updates may reset theme**: The installer will patch Steam files in order to theme the interface, these files may be reset by Steam updates. When this happens, you will need to reinstall to repatch them.
* **Rounded corners**: Windows and some other UI elements cannot be rounded reliably. Use [Rounded Window Corners Native](https://github.com/ztrahmet/rounded-window-corners) or [Rounded Window Corners Reborn](https://github.com/flexagoon/rounded-window-corners) extensions on GNOME.
* **Steam website pages (Store/Community/Profiles/etc)**: No longer themable with the primary method.

## Color themes

<details><summary>Color theme previews</summary>

<table>
    <tr>
        <td><img alt="adwaita" src="/adwaita/colorthemes/adwaita/preview.png"><br/>adwaita</td>
        <td><img alt="adwaita-gray" src="/adwaita/colorthemes/adwaita-gray/preview.png"><br/>adwaita-gray</td>
        <td><img alt="breeze" src="/adwaita/colorthemes/breeze/preview.png"><br/>breeze</td>
        <td><img alt="canta" src="/adwaita/colorthemes/canta/preview.png"><br/>canta</td>
    </tr>
    <tr>
        <td><img alt="catppuccin-frappe" src="/adwaita/colorthemes/catppuccin-frappe/preview.png"><br/>catppuccin-frappe</td>
        <td><img alt="catppuccin-latte" src="/adwaita/colorthemes/catppuccin-latte/preview.png"><br/>catppuccin-latte</td>
        <td><img alt="catppuccin-macchiato" src="/adwaita/colorthemes/catppuccin-macchiato/preview.png"><br/>catppuccin-macchiato</td>
        <td><img alt="catppuccin-mocha" src="/adwaita/colorthemes/catppuccin-mocha/preview.png"><br/>catppuccin-mocha</td>
    </tr>
    <tr>
        <td><img alt="dracula" src="/adwaita/colorthemes/dracula/preview.png"><br/>dracula</td>
        <td><img alt="everforest" src="/adwaita/colorthemes/everforest/preview.png"><br/>everforest</td>
        <td><img alt="gruvbox" src="/adwaita/colorthemes/gruvbox/preview.png"><br/>gruvbox</td>
        <td><img alt="kate" src="/adwaita/colorthemes/kate/preview.png"><br/>kate</td>
    </tr>
    <tr>
        <td><img alt="metro" src="/adwaita/colorthemes/metro/preview.png"><br/>metro</td>
        <td><img alt="nord" src="/adwaita/colorthemes/nord/preview.png"><br/>nord</td>
        <td><img alt="oled" src="/adwaita/colorthemes/oled/preview.png"><br/>oled</td>
        <td><img alt="one-dark" src="/adwaita/colorthemes/one-dark/preview.png"><br/>one-dark</td>
    </tr>
    <tr>
        <td><img alt="pop" src="/adwaita/colorthemes/pop/preview.png"><br/>pop</td>
        <td><img alt="rose-pine" src="/adwaita/colorthemes/rose-pine/preview.png"><br/>rose-pine</td>
        <td><img alt="tokyo-night" src="/adwaita/colorthemes/tokyo-night/preview.png"><br/>tokyo-night</td>
        <td><img alt="tomorrow-night" src="/adwaita/colorthemes/tomorrow-night/preview.png"><br/>tomorrow-night</td>
    </tr>
    <tr>
        <td><img alt="vapor" src="/adwaita/colorthemes/vapor/preview.png"><br/>vapor</td>
        <td><img alt="vgui2" src="/adwaita/colorthemes/vgui2/preview.png"><br/>vgui2</td>
        <td><img alt="yaru" src="/adwaita/colorthemes/yaru/preview.png"><br/>yaru</td>
        <td></td>
    </tr>
</table>

</details>

## Installation

Adwaita-for-Steam supports multiple installation methods:
* [Installer script](#installer-script) - primary installation method, does not require any third-party CSS injectors.
* [AdwSteamGtk](#adwsteamgtk) (Linux, flatpak) - graphical application to configure installation options and automatically install skin updates.
* [Millennium](#millennium) - open-source modding framework for creating and managing Steam Client themes and plugins.
* [CSSLoader](#cssloader) - a native standalone styling engine for Steam on Windows and Linux. Does not support JavaScript injection.
* [SFP](#sfp) - skin and script injector for Steam (formerly SteamFriendsPatcher).

The installer script or `AdwSteamGtk` are the recommended installation methods.
Third-party injector support is provided for users who already use one of them.

Supported platforms:

| Platform | Installer script | AdwSteamGtk | Millennium | CSSLoader | SFP |
| --- | :-: | :-: | :-: | :-: | :-: |
| Linux, SteamOS | ✅ | ✅ | ✅ | ✅ | ✅ |
| Windows | ✅ | ❌ | ✅ | ✅ | ✅ |
| macOS | ✅ | ❌ | ❌ | ❌ | ✅ |

All installation methods except SFP support most of the available customization options:

| Platform | Installer script | AdwSteamGtk | Millennium | CSSLoader | SFP |
| --- | :-: | :-: | :-: | :-: | :-: |
| Color themes | ✅ | ✅ | ✅ | ✅ | Base theme only |
| Light/Dark mode | ✅ | ✅ | ✅ | ✅ | System only |
| Accent colors | ✅ | ✅ | ✅ | ✅ | Theme default |
| Window controls | ✅ | ✅ | ✅ | ✅ | Theme default |
| Extras | ✅ | ✅ | ✅ | ✅ | ❌ |
| JavaScript features | ✅ | ✅ | ✅ | ❌ | ✅ |
| Automatic updates | ❌ | ✅ | ✅ | ❌ | ❌ |

### Installer script

```bash
git clone https://github.com/tkashkin/Adwaita-for-Steam
cd Adwaita-for-Steam
./install.py
```

#### Arguments

| Option                    | Short | Values                                                                                                                                | Default        | Description                                                                                                              |
| ------------------------- | ----- | ------------------------------------------------------------------------------------------------------------------------------------- | -------------- | ------------------------------------------------------------------------------------------------------------------------ |
| `--target`                | `-t`  | One or more Steam installation paths, `default`, `flatpak`, `snap`                                                                    | All found      | Specify one or more Steam installation directories.                                                                      |
| `--details-layout`        |       | `header-first`, `artwork-first`                                                                                                       | `header-first` | Set the game details layout.                                                                                             |
| `--details-style`         |       | `extended`, `compact`                                                                                                                 | `extended`     | Set the game details header style.                                                                                       |
| `--color-theme`           | `-c`  | Available themes (see `--list-options`)                                                                                               | `adwaita`      | Set the color palette.                                                                                                   |
| `--color-scheme`          | `-s`  | `auto`, `light`, `dark`                                                                                                               | `auto`         | Set the color scheme or follow the system appearance.                                                                    |
| `--accent-color`          | `-a`  | `auto`, `theme`<br/>Predefined color - `blue`, `teal`, `green`, `yellow`, `orange`, `red`, `pink`, `purple`, `slate`<br/>Custom color | `auto`         | Set the accent color.<br/>`auto` uses the system accent when supported.<br/>`theme` uses the selected theme's default.   |
| `--font`                  | `-f`  | `adwaita`, `cantarell`, `system`                                                                                                      | `adwaita`      | Set the UI font.                                                                                                         |
| `--windowcontrols-theme`  |       | `auto`, `adwaita`, `breeze`, `windows`, `macos`                                                                                       | `auto`         | Set the appearance of window control buttons.                                                                            |
| `--windowcontrols-layout` |       | `auto`, `gnome`, `pantheon`, `kde`, `windows`, `macos`, or a custom layout string                                                     | `auto`         | Set the placement of window control buttons.<br/>Custom layouts use GNOME format, e.g. `close,minimize:maximize`.        |
| `--extra`, `--extras`     | `-e`  | One or more extras (see `--list-options`)                                                                                             | None           | Enable one or more optional tweaks.                                                                                      |
| `--custom-css`            |       | Path to a CSS file                                                                                                                    | None           | Load additional CSS after the theme.                                                                                     |
| `--uninstall`             | `-u`  |                                                                                                                                       | Disabled       | Remove the skin from the specified Steam installations.                                                                  |
| `--debug`                 | `-d`  |                                                                                                                                       |                | Show debug output.                                                                                                       |
| `--list-options`          | `-l`  |                                                                                                                                       |                | List available color themes and extras, then exit.                                                                       |
| `--help`                  | `-h`  |                                                                                                                                       |                | Show help and exit.                                                                                                      |
| `--version`               | `-v`  |                                                                                                                                       |                | Show the installer version and exit.                                                                                     |


Examples:

```bash
# Show help
./install.py -h
# List color themes and extras
./install.py -l
# Install with customizations
./install.py -c catppuccin-macchiato -e login/hide-qr -e library/hide-whats-new
# Install with a color theme and a custom CSS file
./install.py -c catppuccin-macchiato --custom-css /path/to/custom.css
```

### AdwSteamGtk

[Graphical installer](https://github.com/Foldex/AdwSteamGtk) by [@Foldex](https://github.com/Foldex). Linux only. Supports automatic skin updates.

<a href="https://flathub.org/apps/details/io.github.Foldex.AdwSteamGtk"><img width="200" alt="Download on Flathub" src="https://flathub.org/assets/badges/flathub-badge-i-en.svg"/></a>

### Millennium

* Install [Millennium](https://steambrew.app).
* Copy Theme ID from the [theme page](https://steambrew.app/theme/7dzdgNotKWgNmQYXc6A0).
* Open Millennium Settings > Themes. Click "Install a theme" and paste the Theme ID.
* Enable the theme in Millennium.

### CSSLoader

* Install [CSSLoader-Desktop](https://github.com/DeckThemes/CSSLoader-Desktop) or the `CSSLoader` plugin for [Decky Loader](https://decky.xyz).
* Download the [latest Adwaita-for-Steam release](https://github.com/tkashkin/Adwaita-for-Steam/releases).
* Extract files to `~/homebrew/themes/Adwaita`.
* Enable the theme in CSSLoader.

### SFP

* Install [SFP](https://github.com/PhantomGamers/SFP).
* Download the [latest Adwaita-for-Steam release](https://github.com/tkashkin/Adwaita-for-Steam/releases).
* Extract files to `<Steam directory>/steamui/skins/Adwaita`.
* Enable the theme in SFP.