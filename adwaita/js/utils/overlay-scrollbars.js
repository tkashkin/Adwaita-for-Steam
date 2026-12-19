import { injectStyle, observeElements } from "./utils.js";

import { OverlayScrollbars } from "../../vendor/overlayscrollbars/overlayscrollbars.js";
const OVERLAYSCROLLBARS_CSS = new URL("../../vendor/overlayscrollbars/overlayscrollbars.css", import.meta.url);

const instances = new Map();

export function setupOverlayScrollbars(...selectors) {
    observeScrollbars(selectors, true);
}

export function setupInlineOverlayScrollbars(...selectors) {
    observeScrollbars(selectors, false);
}

function observeScrollbars(selectors, useSiblingSlot) {
    const selectorList = selectors.flat();
    if (!selectorList.length) return;
    injectStyle(document, OVERLAYSCROLLBARS_CSS);

    observeElements(selectorList, viewport => {
        if (!viewport.isConnected || instances.has(viewport)) return;

        const slot = useSiblingSlot ? document.createElement("div") : null;
        if (slot) {
            slot.className = "adw-scrollbar-slot";
            viewport.after(slot);
        }

        const instance = OverlayScrollbars({
            target: viewport,
            elements: { viewport },
            scrollbars: slot ? { slot } : undefined
        }, {
            overflow: { x: "hidden", y: "scroll" },
            update: { debounce: { mutation: [100, 400], resize: [1000, 1000] } },
            scrollbars: { theme: null, autoHide: "leave", clickScroll: "instant" }
        }, { destroyed: () => slot?.remove() });

        if (instance) {
            instances.set(viewport, instance);
        } else {
            slot?.remove();
        }
    }, document.body, viewport => {
        instances.get(viewport)?.destroy();
        instances.delete(viewport);
    });
}