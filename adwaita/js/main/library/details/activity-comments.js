document.body.classList.add("adw-activity-comments");

// Steam keeps threads with comments open and its comment button can only open a thread
document.addEventListener("click", event => {
    const button = event.target.closest(".BGEtRLmyj4E- .pqp-DqOpCA4- .Zwjy3shrbHk-.f1k-wuae8AM-");
    const activity = button?.closest(".gD19oc1L2Rg-");
    if (!activity) return;

    for (const open of document.querySelectorAll(".adw-activity-comments-open")) {
        if (open !== activity) open.classList.remove("adw-activity-comments-open");
    }
    activity.classList.toggle("adw-activity-comments-open");
});