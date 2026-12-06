import { config } from "./utils.js";

import("./shared/inject.js");

if (!config?.style?.extras?.includes("general/no-rounded-menus")) {
    import("./shared/rounded-menus.js");
}