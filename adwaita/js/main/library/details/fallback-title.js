import { onNavigation } from "../../../utils/navigation.js";
import { getSharedJSContext, observeElements } from "../../../utils/utils.js";

const appPath = /^\/library\/app\/(\d+)(?:\/|$)/;

const detailsObservers = new Map();

observeElements(".Rt1W3uXgXFk-", details => {
    let frame = 0;
    let fallback;
    let appId;

    function updateTitle() {
        frame = 0;
        const header = details.querySelector("._4kRDxEI2EMY- .cqJul5CqzuU-");
        const name = appId && header && details.querySelector(".xs-pwV5Sklo- .K0Dx861ojiY-") && !details.querySelector(".nottVSCFmRA-, .xftA50eui60- > .Panel > h1")
            ? getSharedJSContext()?.appStore?.GetAppOverviewByAppID?.(appId)?.display_name
            : null;

        if (!name) {
            fallback?.remove();
            return;
        }

        if (!fallback) {
            fallback = document.createElement("div");
            fallback.className = "adw-details-fallback-title";
            fallback.append(document.createElement("h1"));
        }

        const title = fallback.firstElementChild;
        if (title.textContent !== name) title.textContent = name;
        if (fallback.parentElement !== header) header.append(fallback);
    }

    function scheduleUpdate() {
        if (!frame) frame = requestAnimationFrame(updateTitle);
    }

    const observer = new MutationObserver(scheduleUpdate);
    observer.observe(details, { childList: true, subtree: true });
    const unlisten = onNavigation(appPath, path => {
        appId = Number(path.match(appPath)[1]);
        scheduleUpdate();
    }, () => {
        appId = null;
        scheduleUpdate();
    });
    detailsObservers.set(details, () => {
        observer.disconnect();
        unlisten();
        cancelAnimationFrame(frame);
        fallback?.remove();
    });
}, document.body, details => {
    detailsObservers.get(details)?.();
    detailsObservers.delete(details);
});