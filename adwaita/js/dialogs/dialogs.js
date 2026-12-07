import { setupInlineOverlayScrollbars, setupOverlayScrollbars } from "../utils/overlay-scrollbars.js";

document.body.classList.add("adw-injected");

import("./launch-options.js");

setupOverlayScrollbars(
    ".dJXaNmBy-Ag-, .aj4L10-ztdM-",                              // Settings and App Properties navigation
    ".rLxoT9L8pa8- > .DialogContent_InnerWidth > .DialogBody",      // Settings and App Properties page content
    ".rLxoT9L8pa8- .ReactVirtualized__Grid.z6xWEMiBypQ-"             // Storage games list
);

// Keep dropdown scrollbar input inside the menu's outside-click boundary.
setupInlineOverlayScrollbars(".PopupFullWindow > .DialogMenuPosition.vBujnFG7jC4-");
