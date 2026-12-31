{
  const $ = (id) => document.getElementById(id);
  const isCalm = matchMedia("(prefers-reduced-motion: reduce)");

  /* ---- Start with one cabinet ---- */
  const chips = (name, values, picked) => values.map((value) =>
    `<label><input type="radio" id="${name}-${value}" name="${name}" value="${value}"${value === picked ? " checked" : ""}><span>${value}</span></label>`).join("");
  $("widths").innerHTML = chips("width", [12, 15, 18, 21, 24, 27, 30, 33, 36], 27);
  $("drawers").innerHTML = chips("count", [3, 4], 4);

  const TALL = 34.5, TOE = 4, STICK = 3, LEFT = 15;
  const wood = 'fill="#E9C88F" stroke="#5B4632" stroke-width=".12"';
  const y = (height) => TALL - height;
  const box = (x, bottom, top, wide, look) => `<rect x="${x}" y="${y(top)}" width="${wide}" height="${top - bottom}" ${look}/>`;

  /** Draws a front. `width` can be on its way from one size to the next, and `shown` is the one it ends at. */
  const drawFront = (width, shown, fronts) => {
    $("front").innerHTML = [
      box(LEFT, 0, TOE, width, 'fill="#4A3527"'),
      box(LEFT, TOE, TALL, width, wood),
      ...fronts.map(([bottom, top, high], i) => box(LEFT + 1 / 16, bottom, top, width - 1 / 8, wood)
        + box(LEFT + width / 2 - 2.5, top - 1.9, top - 1.4, 5, 'rx=".2" fill="#241B2E"')
        + `<text x="${LEFT + width / 2}" y="${y((top + bottom) / 2) + 1.2}" text-anchor="middle">${i + 1}: ${high}″</text>`),
      box(8, 0, 36.5, STICK, 'fill="#E0A526"'),
      ...[...fronts.map(([, top, , at]) => [top, at]), [TOE, "4"]].map(([height, at]) =>
        box(8, height - 0.1, height + 0.1, STICK, 'fill="#1C1428"') + `<text x="7.2" y="${y(height) + 0.55}" text-anchor="end">${at}″</text>`),
      `<path d="M7 ${TALL}H${LEFT + 37}" stroke="#1C1428" stroke-width=".25"/>`,
      `<path d="M${LEFT} ${TALL + 1.6}v1.2m0 -.6h${width}m0 -.6v1.2" stroke="#1C1428" stroke-width=".12" fill="none"/>`,
      `<text x="${LEFT + width / 2}" y="${TALL + 4.4}" text-anchor="middle">${shown}″</text>`,
    ].join("");
  };

  let last, isWhole = false, frame = 0;
  const show = () => {
    const width = Number($("picker").elements.width.value), count = $("picker").elements.count.value;
    const { pieces, parts, fronts } = window.CABINETS[`${count}-${width}`];
    // The drawing keeps its scale, so a wider cabinet looks wider.
    $("front").setAttribute("viewBox", `0 -3 ${LEFT + 38} ${TALL + 8}`);
    $("front").setAttribute("aria-label", `Front of a ${width} inch drawer base with ${count} drawers, beside a story stick marked at ${fronts.map(([, , , at]) => at).join(", ")} inches`);
    cancelAnimationFrame(frame);
    const from = last?.width ?? width, began = performance.now();
    const step = (now) => {
      const part = isCalm.matches ? 1 : Math.min(1, Math.max(0, now - began) / 260);
      drawFront(from + (width - from) * (1 - (1 - part) ** 3), width, fronts);
      if (part < 1) frame = requestAnimationFrame(step);
    };
    if (from === width) drawFront(width, width, fronts);
    else frame = requestAnimationFrame(step);

    $("count").textContent = `One cabinet. ${pieces} pieces.`;
    $("more").innerHTML = isWhole ? 'Show less <span aria-hidden="true">↑</span>' : `View all ${pieces} pieces <span aria-hidden="true">↓</span>`;
    // A size that isn't what it was lights up.
    const before = new Map(last?.parts.map(([, name, ...size]) => [name, size]));
    const cell = (name, i, size) => `<td${last && before.get(name)?.[i] !== size ? ' class="new"' : ""}>${size}</td>`;
    let sheet = -1;
    $("parts").innerHTML = parts.filter(([, , , , on]) => isWhole || on === 0).map(([quantity, name, long, wide, on]) =>
      (on === sheet ? "" : `<tr class="mat"><td colspan="4">${window.SHEETS[sheet = on].replace('"', "″")}</td></tr>`)
      + `<tr><td>${quantity}</td><td>${name}</td>${cell(name, 0, long)}${cell(name, 1, wide)}</tr>`).join("");
    last = { width, parts };
  };
  $("picker").addEventListener("change", show);
  $("picker").addEventListener("submit", (event) => event.preventDefault());
  $("more").addEventListener("click", () => {
    isWhole = !isWhole;
    $("more").setAttribute("aria-expanded", String(isWhole));
    show();
  });
  show();

  /* ---- Make every sheet count: the same project ripped first, or crosscut first ---- */
  {
    const SIZE = 1.25;
    const fits = (words, room) => words.length * SIZE * 0.5 < room - 0.6;
    const lay = () => {
      const first = $("firstcut").elements.first.value, { sheets, pieces, firstCuts } = window.LAYOUTS[first];
      $("cutnote").textContent = `One of ${sheets} sheets in the sample project. The purple lines are the first cuts.`;
      $("layout").setAttribute("aria-label", `One 4 by 8 sheet of plywood with ${pieces.filter(([, , , , name]) => name).length} parts laid out, ${first === "rip" ? "ripped" : "crosscut"} first`);
      $("layout").innerHTML = '<rect width="96" height="48" fill="#8B6A3E" stroke="#1C1428" stroke-width=".3"/>'
        + pieces.map(([x, down, long, wide, name, size]) => {
          // Written up the piece when it is taller than it is long.
          const isUp = wide > long && !fits(name || size, long);
          const [along, across] = isUp ? [wide, long] : [long, wide];
          const both = `${name}, ${size}`;
          const lines = !name ? (across > 3 && along > 10 ? ["Offcut", size] : [])
            : across > SIZE * 2.6 && fits(size, along) ? [fits(name, along) ? name : name.split(" ")[0], size] : across > SIZE * 1.2 ? [[both, name].find((words) => fits(words, along)) ?? name.split(" ")[0]] : [];
          return `<rect x="${x}" y="${down}" width="${long}" height="${wide}" fill="${name ? "#EFD9A8" : "#EDE9F3"}"/>`
            + `<g transform="translate(${x + long / 2} ${down + wide / 2})${isUp ? " rotate(-90)" : ""}">${lines.map((words, i) => `<text y="${(i - (lines.length - 1) / 2) * SIZE * 1.25}"${name && i === 0 ? ' class="name"' : ""}>${words}</text>`).join("")}</g>`;
        }).join("")
        + firstCuts.map((at) => `<path d="${first === "rip" ? `M0 ${at + 0.06}H96` : `M${at + 0.06} 0V48`}" stroke="#6D3FB0" stroke-width=".4"/>`).join("");
    };
    for (const first of Object.keys(window.LAYOUTS)) $(`sheets-${first}`).textContent = `${window.LAYOUTS[first].sheets} sheets`;
    $("firstcut").addEventListener("change", lay);
    $("firstcut").addEventListener("submit", (event) => event.preventDefault());
    lay();
  }
}
