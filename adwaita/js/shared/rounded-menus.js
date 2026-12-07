import { PopupFlags, UIMode } from "../utils/constants.js";
import { waitForPopupManager } from "../utils/utils.js";

const HEADER_DROPDOWN_TITLE = /(?: Supernav| Root Menu)$|^(?:Account|Notifications) Menu$/;
const NO_SHADOW_MARGIN = { left: 0, right: 0, top: 0, bottom: 0 };

function addShadowMargins(popup) {
    const window = popup?.SteamClient?.Window;
    if (!window) return;

    const { MoveTo, ResizeTo, PositionWindowRelative } = window;
    if (![MoveTo, ResizeTo, PositionWindowRelative].every(method => typeof method === "function")) return;

    let margins;
    function getShadowMargins() {
        if (margins) return margins;

        const body = popup.document.body;
        if (!body) return NO_SHADOW_MARGIN;
        const style = popup.getComputedStyle(body);
        const entries = Object.keys(NO_SHADOW_MARGIN).map(side => [side, style.getPropertyValue(`--adw-rounded-menu-shadow-margin-${side}`).trim()]);

        // Try again on the next placement call if the menu CSS has not loaded
        if (entries.some(([, value]) => value === "")) return NO_SHADOW_MARGIN;

        margins = Object.fromEntries(entries.map(([side, value]) => [side, parseFloat(value)]));
        body.classList.add("adw-rounded-menu-shadow");
        return margins;
    }

    window.MoveTo = function (x, y, ...args) {
        const { left, top } = getShadowMargins();
        return MoveTo.call(this, x - left, y - top, ...args);
    };

    window.ResizeTo = function (width, height, ...args) {
        const { left, right, top, bottom } = getShadowMargins();
        return ResizeTo.call(this, width + left + right, height + top + bottom, ...args);
    };

    window.PositionWindowRelative = function (owner, x, y, width, height, ...args) {
        const { left, right, top, bottom } = getShadowMargins();
        return PositionWindowRelative.call(this, owner, x - left, y - top, width + left + right, height + top + bottom, ...args);
    };
}

waitForPopupManager(popupManager => {
    const popupType = popupManager.constructor;
    const createPopup = popupType.CreatePopup;
    if (typeof createPopup !== "function") return;

    popupType.CreatePopup = function (name, params) {
        const bodyClass = params?.body_class?.split(/\s+/) ?? [];
        if (name.startsWith("contextmenu_") && bodyClass.includes("ContextMenuPopupBody") && params.target_browser?.m_eUIMode !== UIMode.GamePadUI) {
            bodyClass.push("adw-rounded-menu");
            if (HEADER_DROPDOWN_TITLE.test(params.title ?? "")) {
                bodyClass.push("adw-rounded-menu-dropdown");
            }
            const result = createPopup.call(this, name, {
                ...params,
                eCreationFlags: params.eCreationFlags | PopupFlags.Composited | PopupFlags.TransparentParentWindow,
                body_class: bodyClass.join(" ")
            });
            addShadowMargins(result?.popup);
            return result;
        }
        return createPopup.call(this, name, params);
    };
});