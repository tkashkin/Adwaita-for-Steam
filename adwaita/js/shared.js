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
        match: /^PopupWindow_.*$/,
        css: ["/adwaita/css/dialogs/dialogs.css"],
        js: ["/adwaita/js/dialogs/dialogs.js"]
    },
    menus: {
        match: /^(?:contextmenu_.*|(?!MainMenu|QuickAccess).*(?:Menu|Supernav)(?:_uid[0-9]+)?)$/,
        css: ["/adwaita/css/menus/menus.css"]
    }
};

function inject(popup) {
    const doc = popup?.m_popup?.document;
    if (!doc?.head) return;
    if (popup.browser_info?.m_eUIMode === 4) return;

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

function injectStyle(doc, href) {
    const url = new URL(href, doc.baseURI).href;
    const stylesheets = doc.querySelectorAll('link[rel~="stylesheet"]');
    if ([...stylesheets].some(link => link.href === url)) return;
    doc.head.append(Object.assign(doc.createElement("link"), { rel: "stylesheet", href: url }));
}

function injectScript(doc, src) {
    const url = new URL(src, doc.baseURI).href;
    if ([...doc.scripts].some(script => script.src === url)) return;
    doc.head.append(Object.assign(doc.createElement("script"), { type: "module", src: url }));
}

function waitForKey(object, key, callback, interval = 100) {
    if (Object.hasOwn(object, key) && object[key] != null) {
        callback(object[key]);
    } else {
        setTimeout(() => waitForKey(object, key, callback, interval), interval);
    }
}

waitForKey(globalThis, "g_PopupManager", popupManager => {
    popupManager.AddPopupCreatedCallback(inject);
    for (const popup of popupManager.GetPopups()) {
        inject(popup);
    }
});
