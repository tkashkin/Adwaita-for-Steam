import { setupInlineOverlayScrollbars, setupOverlayScrollbars } from "../../../../utils/overlay-scrollbars.js";
import { localize, observeElements } from "../../../../utils/utils.js";

setupOverlayScrollbars(
    ".DeckVerifiedModalDialogClient .CT05Js5REus-",
    ".DeckVerifiedModalDialogClient ._1GTC22hSCmY- > .c3ZsONtZeOk-"
);

const cleanup = new WeakMap();

observeElements(".DeckVerifiedModalDialogClient .uboNutS5k7k-", chart => {
    const viewport = chart.closest("._1GTC22hSCmY-");
    const tabs = viewport?.querySelector(".CAlqxCfPEko-");
    const summary = chart.querySelector("._31u9Wgg0oro-");
    const label = summary?.querySelector(".m9cG66kvPgg-");
    const chartContent = ".WFe7p-8r4T4-";
    const alreadyOpen = !!chart.querySelector(chartContent);
    if (!summary || (label && !alreadyOpen && summary.getAttribute("role") !== "button")) return;

    const launcher = Object.assign(document.createElement("button"), {
        className: "adw-compatibility-performance-link",
        type: "button"
    });
    const text = document.createElement("span");
    const title = document.createElement("span");
    title.textContent = localize("#GamePerformanceStats_MoreInfoTitle", "Framerate Distribution");
    const subtitle = document.createElement("span");
    subtitle.className = "adw-compatibility-performance-subtitle";
    text.append(title, subtitle);
    launcher.append(text);
    chart.before(launcher);

    if (!label) {
        launcher.disabled = true;
        subtitle.textContent = summary.textContent.trim();
        chart.classList.add("adw-compatibility-performance-unavailable");
        cleanup.set(chart, () => launcher.remove());
        return;
    }

    const back = Object.assign(document.createElement("button"), {
        className: "adw-compatibility-performance-back",
        type: "button",
        ariaLabel: "Back"
    });
    const heading = Object.assign(document.createElement("div"), {
        className: "adw-compatibility-performance-heading",
        textContent: title.textContent
    });
    function updateDate() {
        subtitle.textContent = summary.querySelector(".HKN5tcQd-XE-")?.textContent.trim() ?? "";
    }

    chart.classList.add("adw-compatibility-performance-page");
    chart.classList.toggle("adw-compatibility-performance-open", alreadyOpen);
    chart.inert = !alreadyOpen;
    launcher.inert = alreadyOpen;
    chart.prepend(back, heading);

    updateDate();
    const observer = new MutationObserver(updateDate);
    observer.observe(summary, { childList: true, subtree: true, characterData: true });

    function enableAnimation() {
        // Commit the current position before enabling transitions
        if (!chart.classList.contains("adw-compatibility-performance-animate")) {
            getComputedStyle(chart).getPropertyValue("translate");
            chart.classList.add("adw-compatibility-performance-animate");
        }
    }

    launcher.addEventListener("click", () => {
        if (!chart.querySelector(chartContent)) summary.click();
        enableAnimation();
        chart.inert = false;
        chart.scrollTop = 0;
        chart.classList.add("adw-compatibility-performance-open");
        launcher.inert = true;
        back.focus({ preventScroll: true });
    });

    function closeChart() {
        chart.classList.remove("adw-compatibility-performance-open");
        chart.inert = true;
        launcher.inert = false;
    }

    back.addEventListener("click", () => {
        enableAnimation();
        closeChart();
        launcher.focus({ preventScroll: true });
    });
    function onDeviceClick(event) {
        const tab = event.target.closest(".AYShSUpazpQ-:not(.ActiveTab)");
        if (tab?.parentElement === tabs) closeChart();
    }

    tabs?.addEventListener("click", onDeviceClick, true);

    cleanup.set(chart, () => {
        observer.disconnect();
        tabs?.removeEventListener("click", onDeviceClick, true);
        launcher.remove();
        back.remove();
        heading.remove();
        chart.inert = false;
        chart.classList.remove(
            "adw-compatibility-performance-page",
            "adw-compatibility-performance-open",
            "adw-compatibility-performance-animate"
        );
    });
}, document.body, chart => {
    cleanup.get(chart)?.();
    cleanup.delete(chart);
});

setupInlineOverlayScrollbars(".DeckVerifiedModalDialogClient .adw-compatibility-performance-page");
