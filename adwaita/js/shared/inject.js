import { UIMode } from "../utils/constants.js";
import { injectScript, injectStyle, waitForPopupManager } from "../utils/utils.js";

const popups = {
    main: {
        match: /^SP Desktop(?:_.*)?$/,
        css: ["/adwaita/css/main/main.css"],
        js: ["/adwaita/js/main/main.js"]
    },
    chat: {
        match: /^friendslist(?:_.*)?$/,
        css: ["/adwaita/css/chat/chat.css"],
        js: ["/adwaita/js/chat/chat.js"]
    },
    login: {
        match: /^SP DesktopLoginWindow(?:_.*)?$/,
        css: ["/adwaita/css/dialogs/login.css"]
    },
    dialogs: {
        match: /^(?:PopupWindow|ChatRoomGroupSettings)(?:_.*)?$/,
        css: ["/adwaita/css/dialogs/dialogs.css"],
        js: ["/adwaita/js/dialogs/dialogs.js"]
    },
    toasts: {
        match: /^notificationtoasts_/,
        css: ["/adwaita/css/toasts/toasts.css"]
    }
};

function inject(popup) {
    const doc = popup?.m_popup?.document;
    if (!doc?.head) return;
    if (popup.browser_info?.m_eUIMode === UIMode.GamePadUI) return;

    const name = popup.m_strName ?? "";
    const config = Object.values(popups).find(({ match }) => match.test(name));
    if (!config) return;

    for (const href of config.css ?? []) {
        injectStyle(doc, href);
    }
    for (const src of config.js ?? []) {
        injectScript(doc, src);
    }
}

waitForPopupManager(popupManager => {
    popupManager.GetPopups().forEach(inject);
    popupManager.AddPopupCreatedCallback(inject);
});