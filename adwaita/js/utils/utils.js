const configModule = await import("../../config.js").catch(error => {
    console.warn("Adwaita-for-Steam JS config unavailable: ", error);
    return null;
});
export const config = configModule?.default ?? null;

export function getSharedJSContext(start = globalThis) {
    const visited = new Set();
    for (let context = start; context && !visited.has(context);) {
        visited.add(context);
        try {
            if (context.document?.title === "SharedJSContext") return context;
        } catch {}
        try {
            context = context.opener;
        } catch {
            return null;
        }
    }
    return null;
}

export function localize(token, fallback) {
    return getSharedJSContext()?.LocalizationManager?.LocalizeString?.(token) ?? fallback;
}

function selectorList(selectors) {
    if (!Array.isArray(selectors)) return selectors;
    return selectors.length ? selectors.join(", ") : ":not(*)";
}

export function waitForElement(selector, parent = document.body) {
    selector = selectorList(selector);
    const existing = parent.querySelector(selector);
    if (existing) return Promise.resolve(existing);
    return new Promise(resolve => {
        const observer = new MutationObserver(records => {
            for (const record of records) {
                for (const node of record.addedNodes) {
                    if (!(node instanceof Element)) continue;
                    const element = node.matches(selector) ? node : node.querySelector(selector);
                    if (!element) continue;
                    observer.disconnect();
                    resolve(element);
                    return;
                }
            }
        });
        observer.observe(parent, { childList: true, subtree: true });
    });
}

export function waitForChild(parent, selector) {
    selector = selectorList(selector);
    const existing = [...parent.children].find(child => child.matches(selector));
    if (existing) return Promise.resolve(existing);
    return new Promise(resolve => {
        const observer = new MutationObserver(records => {
            for (const record of records) {
                for (const node of record.addedNodes) {
                    if (!(node instanceof Element) || !node.matches(selector)) continue;
                    observer.disconnect();
                    resolve(node);
                    return;
                }
            }
        });
        observer.observe(parent, { childList: true });
    });
}

export function observeElements(selector, onAdded, parent = document.body, onRemoved = null) {
    selector = selectorList(selector);
    const tracked = onRemoved ? new Set() : null;
    const notifyAdded = tracked ? element => {
        if (!parent.contains(element) || tracked.has(element)) return;
        tracked.add(element);
        onAdded(element);
    } : onAdded;

    const observer = new MutationObserver(records => {
        const added = new Set();
        let hasRemovals = false;
        for (const record of records) {
            if (tracked && record.removedNodes.length) hasRemovals = true;
            for (const node of record.addedNodes) {
                if (node instanceof Element) added.add(node);
            }
        }
        if (hasRemovals) {
            for (const element of tracked) {
                if (parent.contains(element)) continue;
                tracked.delete(element);
                onRemoved(element);
            }
        }
        for (const node of added) {
            let ancestor = node.parentElement;
            let nested = false;
            while (ancestor) {
                if (added.has(ancestor)) {
                    nested = true;
                    break;
                }
                ancestor = ancestor.parentElement;
            }
            if (nested) continue;
            if (node.matches(selector)) notifyAdded(node);
            node.querySelectorAll(selector).forEach(notifyAdded);
        }
    });
    observer.observe(parent, { childList: true, subtree: true });
    parent.querySelectorAll(selector).forEach(notifyAdded);
    return observer;
}

export function observeChildren(parent, selector, callback) {
    selector = selectorList(selector);
    for (const child of parent.children) {
        if (child.matches(selector)) callback(child);
    }
    const observer = new MutationObserver(records => {
        for (const record of records) {
            for (const node of record.addedNodes) {
                if (node instanceof Element && node.matches(selector)) {
                    callback(node);
                }
            }
        }
    });
    observer.observe(parent, { childList: true });
    return observer;
}

export function waitForKey(object, key, callback, interval = 100) {
    if (Object.hasOwn(object, key) && object[key] != null) {
        callback(object[key]);
    } else {
        setTimeout(() => waitForKey(object, key, callback, interval), interval);
    }
}

export function waitForPopupManager(callback) {
    waitForKey(globalThis, "g_PopupManager", callback);
}

export function injectStyle(doc, href) {
    const url = new URL(href, doc.baseURI).href;
    const stylesheets = doc.querySelectorAll('link[rel~="stylesheet"]');
    if ([...stylesheets].some(link => link.href === url)) return;
    doc.head.append(Object.assign(doc.createElement("link"), { rel: "stylesheet", href: url }));
}

export function injectScript(doc, src) {
    const url = new URL(src, doc.baseURI).href;
    if ([...doc.scripts].some(script => script.src === url)) return;
    doc.head.append(Object.assign(doc.createElement("script"), { type: "module", src: url }));
}
