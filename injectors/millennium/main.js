import "../../adwaita/js/main/main.js";
import { getSharedJSContext, injectScript } from "../../adwaita/js/utils/utils.js";

const shared = getSharedJSContext();
if (shared) {
    injectScript(shared.document, new URL("../../adwaita/js/shared/rounded-menus.js", import.meta.url));
    injectScript(shared.document, new URL("../../adwaita/js/shared/toasts.js", import.meta.url));
}