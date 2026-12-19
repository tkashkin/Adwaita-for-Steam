import { waitForPopupManager } from "../utils/utils.js";

// Each desktop toast is its own window. Steam marks the top toast of a stack of two or more and the bottom one of three or more;
// every other toast, a single one included, gets the same middle class, so its place is worked out from the others.
const TOAST_POPUP = /^notificationtoasts_/;
const TOAST = "div.CXb21c2ZXTU-";
const TOP = "_5jXgcWi-xuQ-";
const BOTTOM = "PC8Qs-o-wb4-";

const observed = new WeakSet();

function update(popupManager) {
    const toasts = [...popupManager.GetPopups()]
        .filter(popup => TOAST_POPUP.test(popup.m_strName ?? ""))
        .map(popup => popup.m_popup?.document)
        .map(doc => [doc?.body, doc?.querySelector(TOAST)])
        .filter(([body, toast]) => body && toast);

    const hasTop = toasts.some(([, toast]) => toast.classList.contains(TOP));
    const hasBottom = toasts.some(([, toast]) => toast.classList.contains(BOTTOM));

    for (const [body, toast] of toasts) {
        const place = toast.classList.contains(TOP) ? "first"
            : toast.classList.contains(BOTTOM) ? "last"
            : !hasTop ? null
            : hasBottom ? "middle" : "last";
        if (place) body.dataset.adwToast = place;
        else delete body.dataset.adwToast;
    }
}

function watch(popupManager, popup) {
    if (!TOAST_POPUP.test(popup?.m_strName ?? "")) return;
    const body = popup.m_popup?.document?.body;
    if (body && !observed.has(body)) {
        observed.add(body);
        new MutationObserver(() => update(popupManager)).observe(body, { subtree: true, childList: true, attributeFilter: ["class"] });
    }
    update(popupManager);
}

waitForPopupManager(popupManager => {
    [...popupManager.GetPopups()].forEach(popup => watch(popupManager, popup));
    popupManager.AddPopupCreatedCallback(popup => watch(popupManager, popup));
    popupManager.AddPopupDestroyedCallback(() => update(popupManager));
});
