{
  const box = document.getElementById("news");
  document.getElementById("new").addEventListener("click", () => box.showModal());
  // The button, or anywhere outside the box, closes it. Escape already does.
  box.addEventListener("click", (event) => { if (event.target === box || event.target.closest("button")) box.close(); });
}
