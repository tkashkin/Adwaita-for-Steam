import { config } from "./utils/utils.js";

import("./shared/inject.js");
import("./shared/toasts.js");

if (!config?.style?.extras?.includes("general/no-rounded-menus")) {
    import("./shared/rounded-menus.js");
}