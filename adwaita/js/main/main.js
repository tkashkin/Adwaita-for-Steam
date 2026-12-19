document.body.classList.add("adw-injected");

import("./sidebar-toggle.js");
import("./library/details/fallback-title.js");
import("./library/details/dialogs/compatibility.js");
import("./library/details/dialogs/achievements.js");

import { setupOverlayScrollbars } from "../utils/overlay-scrollbars.js";

setupOverlayScrollbars(
    ".CejrUD0B-k8- > .xOfwJtO8ewM-",            // Library Home and Collections
    ".Rt1W3uXgXFk- > .shMQ9aPAAXY-",            // Game details content
    ".Rt1W3uXgXFk- .LcjeGTqjtIs-",              // Game details sidebar
    ".lg6-cwV02aQ- .ReactVirtualized__Grid",    // Library game list
    ".Ts7QPz3pNsA- > .kBw3oxuz7a0-",            // Downloads
    ".P2OaKYhATRA- > .zyhchQBIQVY-"             // Console
);
