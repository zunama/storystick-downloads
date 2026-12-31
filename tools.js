{
  const $ = (id) => document.getElementById(id);

  /* ---- Why StoryStick? The marks are the 27 inch cabinet's own drawer fronts, at one scale. ---- */
  {
    const scale = 14, floor = 536;
    const marks = [[4, "Bottom"], ...window.CABINETS["4-27"].fronts.map(([, top], i) => [top, `Drawer ${i + 1}`])];
    const at = (height) => floor - height * scale;
    const grain = (x, wide, top, bottom, color, every) => Array.from({ length: Math.floor(wide / every) - 1 }, (_, i) => {
      const line = x + (i + 1) * every + ((i * 7) % 5) - 2;
      return `<path d="M${line} ${top}C${line + 4} ${top + 150} ${line - 5} ${bottom - 170} ${line + 2} ${bottom}" stroke="${color}" fill="none"/>`;
    }).join("");
    $("bench").innerHTML = `<rect width="620" height="560" fill="#6B4A33"/>
      ${[112, 236, 361, 470].map((line) => `<path d="M0 ${line}H620" stroke="#4F3524" stroke-width="3"/>`).join("")}
      <rect x="262" y="30" width="304" height="${at(4) - 14}" fill="#3B2719" opacity=".55"/>
      <rect x="250" y="${at(34.5)}" width="304" height="${30.5 * scale}" fill="#EBCB94"/>${grain(250, 304, at(34.5), at(4), "#D9B377", 26)}
      <rect x="250" y="${at(34.5)}" width="5" height="${30.5 * scale}" fill="#C79A5C"/>
      <rect x="152" y="22" width="58" height="530" fill="#3B2719" opacity=".55"/>
      <rect x="142" y="12" width="58" height="532" fill="#E0A526"/>${grain(142, 58, 12, 544, "#C68D17", 13)}
      <rect x="142" y="12" width="4" height="532" fill="#F2C257"/>
      ${marks.map(([height, name]) => `<path d="M142 ${at(height)}H200" stroke="#1C1428" stroke-width="3"/>
        <path d="M200 ${at(height)}H554" stroke="#3A2A1C" stroke-width="1.5" stroke-dasharray="7 6"/>
        <text x="270" y="${at(height) + (height === 4 ? -10 : 20)}">${name}</text>`).join("")}
      <g transform="translate(62 330) rotate(-14)"><rect x="6" y="8" width="16" height="170" fill="#3B2719" opacity=".5"/><rect width="16" height="150" fill="#6D3FB0"/><rect width="5" height="150" fill="#8A60C8"/><rect y="-14" width="16" height="14" fill="#C9C3D2"/><path d="M0 150H16L8 178Z" fill="#EBCB94"/><path d="M5.500 169.500H10.500L8 178Z" fill="#1C1428"/></g>`;
  }
}

/* ---- Enlarge a picture. Without this script, the link opens the picture by itself. ---- */
{
  const box = document.getElementById("enlarged"), [image, caption] = [box.querySelector("img"), box.querySelector("p")];
  document.querySelectorAll(".zoom").forEach((link) => link.addEventListener("click", (event) => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || !box.showModal) return;
    event.preventDefault();
    const item = link.closest("li, figure"), small = link.querySelector("img");
    image.src = link.getAttribute("href");
    image.alt = small.alt;
    caption.textContent = [...item.querySelectorAll("h3, p, figcaption")].map((part) => part.textContent.replace(/\.$/, "")).join(". ") + ".";
    box.showModal();
  }));
  // The button, or anywhere outside the picture, closes it. Escape already does.
  box.addEventListener("click", (event) => { if (event.target === box || event.target.closest("button")) box.close(); });
  box.addEventListener("close", () => image.removeAttribute("src"));
}
