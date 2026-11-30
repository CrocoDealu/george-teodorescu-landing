(() => {
  const dialog = document.getElementById("family-person-dialog");
  const title = document.getElementById("family-dialog-title");
  const content = document.getElementById("family-dialog-content");
  if (!dialog || !title || !content) return;

  document.querySelectorAll(".family-tree-panel details.family-person > summary").forEach((summary) => {
    summary.addEventListener("click", (event) => {
      event.preventDefault();
      const person = summary.closest("details.family-person");
      const biography = person?.querySelector(".family-bio");
      title.textContent = summary.textContent.trim().replace(/\s+/g, " ");
      content.replaceChildren();
      if (biography) {
        [...biography.childNodes].forEach((node) => content.append(node.cloneNode(true)));
      }
      dialog.showModal();
    });
  });

  dialog.addEventListener("click", (event) => {
    if (event.target === dialog) dialog.close();
  });
})();
