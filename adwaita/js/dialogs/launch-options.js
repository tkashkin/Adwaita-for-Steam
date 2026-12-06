import { observeElements } from "../utils.js";

const LAUNCH_OPTIONS_INPUT = ".mORFK1ZCuIg- .DialogLabelledControlsSection > .GtIfhcGyDJI- + div input.DialogInput[aria-describedby]";
const setInputValue = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set;

function toSingleLineCommand(value) {
    return value.replace(/\n/g, " ");
}

observeElements(LAUNCH_OPTIONS_INPUT, input => {
    if (input.hidden) return;

    const textarea = Object.assign(document.createElement("textarea"), {
        className: "DialogInput adw-launch-options",
        rows: 3,
        spellcheck: input.spellcheck,
        value: input.value,
        disabled: input.disabled,
        readOnly: input.readOnly
    });

    textarea.addEventListener("input", () => {
        const value = toSingleLineCommand(textarea.value);
        if (value === input.value) return;
        setInputValue.call(input, value);
        input.dispatchEvent(new Event("input", { bubbles: true }));
    });

    new MutationObserver(() => {
        if (toSingleLineCommand(textarea.value) !== input.value) textarea.value = input.value;
        textarea.disabled = input.disabled;
        textarea.readOnly = input.readOnly;
    }).observe(input, { attributes: true, attributeFilter: ["value", "disabled", "readonly"] });

    input.after(textarea);
    input.hidden = true;
});