document.querySelectorAll("[data-dialog-target]").forEach((trigger) => {
  const dialog = document.getElementById(trigger.dataset.dialogTarget);
  if (!dialog || typeof dialog.showModal !== "function") return;

  trigger.addEventListener("click", () => dialog.showModal());
  dialog.addEventListener("click", (event) => {
    if (event.target === dialog) dialog.close();
  });
});
