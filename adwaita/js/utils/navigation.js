import { getSharedJSContext } from "./utils.js";

export function onNavigation(matcher, onMatch, onLeave = null) {
    let timer;
    let unlisten;
    let previousPath;
    let previousMatched = false;

    function connect() {
        const history = getSharedJSContext()?.MainWindowBrowserManager?.m_history;
        if (!history) {
            timer = setTimeout(connect, 100);
            return;
        }

        function update() {
            const path = history.location?.pathname;
            if (path === previousPath) return;

            const from = previousPath;
            const leftMatch = previousMatched;
            previousPath = path;
            previousMatched = typeof path === "string" && (typeof matcher === "string" ? path === matcher : path.search(matcher) !== -1);

            if (leftMatch) onLeave?.(from, path);
            if (previousMatched) onMatch(path);
        }

        unlisten = history.listen(update);
        update();
    }

    connect();
    return () => {
        clearTimeout(timer);
        unlisten?.();
    };
}