import { observeElements } from "../utils/utils.js";

document.body.classList.add("adw-sidebar-toggle");

function resolveParent(selector, self) {
    if (selector === "&") return self;
    if (!selector) return null;
    return document.querySelector(selector);
}

function setupSidebarToggle(id, sidebar, toggleParent = "&", scrimParent = "&") {
    const toggleID = `adw-sidebar-toggle-${id}`;
    const openClass = `adw-sidebar-${id}-open`;
    const sidebars = new Set();
    const toggle = Object.assign(document.createElement("input"), {
        type: "checkbox",
        id: toggleID,
        className: "adw-sidebar-toggle"
    });
    const scrim = scrimParent ? Object.assign(document.createElement("label"), {
        htmlFor: toggleID,
        className: "adw-sidebar-scrim"
    }) : null;

    toggle.addEventListener("change", () => {
        document.body.classList.toggle(openClass, toggle.checked);
    });

    function updateControls() {
        const currentSidebar = [...sidebars].at(-1);
        if (!currentSidebar) {
            toggle.remove();
            scrim?.remove();
            return;
        }

        toggle.checked = document.body.classList.contains(openClass);
        const toggleTarget = resolveParent(toggleParent, currentSidebar);
        if (toggleTarget && toggle.parentElement !== toggleTarget) toggleTarget.append(toggle);

        if (scrim) {
            const scrimTarget = resolveParent(scrimParent, currentSidebar);
            if (scrimTarget && scrim.parentElement !== scrimTarget) scrimTarget.append(scrim);
        }
    }

    observeElements(sidebar, element => {
        sidebars.add(element);
        updateControls();
    }, document.body, element => {
        sidebars.delete(element);
        updateControls();
    });
}

setupSidebarToggle("library-gamelist", "div.jsz9DAW75D8-", "div.OMX-rn-oGME-");
setupSidebarToggle("library-details", "div.LcjeGTqjtIs-", "div.vhl-71y9Fbg-", null);