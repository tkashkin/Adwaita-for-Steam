import { observeElements } from "../utils.js";

document.body.classList.add("adw-sidebar-toggle");

function resolveParent(selector, self) {
    if (selector === "&") return self;
    if (!selector) return null;
    return document.querySelector(selector);
}

function setupSidebarToggle(id, sidebar, toggleParent = "&", scrimParent = "&") {
    const toggleID = `adw-sidebar-toggle-${id}`;
    const openClass = `adw-sidebar-${id}-open`;
    observeElements(sidebar, sidebar => {
        const _toggleParent = resolveParent(toggleParent, sidebar);
        const _scrimParent = resolveParent(scrimParent, sidebar);

        if (_toggleParent && !_toggleParent?.querySelector(":scope > input.adw-sidebar-toggle")) {
            const toggle = Object.assign(document.createElement("input"), {
                type: "checkbox",
                id: toggleID,
                className: "adw-sidebar-toggle"
            });
            toggle.addEventListener("change", () => {
                document.body.classList.toggle(openClass, toggle.checked);
            });
            _toggleParent.append(toggle);
        }

        if (_scrimParent && !_scrimParent?.querySelector(":scope > label.adw-sidebar-scrim")) {
            const scrim = Object.assign(document.createElement("label"), {
                htmlFor: toggleID,
                className: "adw-sidebar-scrim"
            });
            _scrimParent.append(scrim);
        }
    });
}

setupSidebarToggle("library-gamelist", "div.jsz9DAW75D8-", "div.OMX-rn-oGME-");
setupSidebarToggle("library-details", "div.LcjeGTqjtIs-", "div.vhl-71y9Fbg-", null)