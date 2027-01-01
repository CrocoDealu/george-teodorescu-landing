// Renders Home strip, Work, Archive and Circle from data.js. Each block runs only on its page.

const person = Object.fromEntries(PEOPLE.map(p => [p.id, p]));
const publicItems = ITEMS.filter(i => !/\[/.test(i.title || "") && !/completat|de adăugat/i.test(i.text || ""));
const itemsOf = id => publicItems.filter(i => i.people.includes(id));
const itemUrl = i => `${i.kind === "work" ? "work" : "archive"}.html#${i.id}`;
const personLink = id => `<a class="link" href="circle.html#${id}">${person[id].name}</a>`;

// Home: the three newest works or documents
const strip = document.querySelector(".strip");
if (strip) {
  const fmt = d => new Date(d).toLocaleDateString("ro-RO", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
  strip.insertAdjacentHTML("beforeend", [...publicItems].filter(i => i.kind !== "work" || i.image).sort((a, b) => b.added.localeCompare(a.added)).slice(0, 3).map(i => `
    <a class="mini" href="${itemUrl(i)}">
      ${i.image ? `<img src="${i.image}" alt="${i.imageAlt || i.title}">` : ""}
      <span>${i.title}<time datetime="${i.added}">Adăugat ${fmt(i.added)}</time></span>
    </a>`).join(""));
}

// Work and Archive: same catalogue, filtered by data-kind on the container
const archive = document.querySelector(".archive");
if (archive) {
  const isWork = archive.dataset.kind === "work";
  const items = publicItems.filter(i => i.kind === archive.dataset.kind && (!isWork || i.inWorkIndex !== false));
  if (isWork) {
    const yearOf = item => Number(item.date?.match(/\d{4}/)?.[0] || Infinity);
    items.sort((a, b) => yearOf(a) - yearOf(b));
    for (const item of items.filter(work => work.sortBefore)) {
      const currentIndex = items.indexOf(item);
      if (currentIndex < 0 || !items.some(work => work.id === item.sortBefore)) continue;
      items.splice(currentIndex, 1);
      items.splice(items.findIndex(work => work.id === item.sortBefore), 0, item);
    }
    const lastWorks = items.filter(item => item.sortLast);
    items.splice(0, items.length, ...items.filter(item => !item.sortLast), ...lastWorks);
  }
  archive.innerHTML = items.map(i => `
    <article class="card${isWork && !i.image ? " work-record-no-image" : ""}${isWork && i.cardCaption ? " has-work-caption" : ""}" id="${i.id}" data-type="${i.type}">
      ${i.image ? `${isWork ? `<button class="work-open-image" type="button" data-work-open="${i.id}" aria-haspopup="dialog" aria-label="Deschide prezentarea operei ${i.title}">` : ""}${i.imageZoom ? `<a href="${i.image}" target="_blank" rel="noopener" aria-label="Mărește decupajul">` : ""}<img class="${!isWork ? "archive-photo" : ""}" src="${i.image}" alt="${i.imageAlt || i.title}">${i.imageZoom ? "</a>" : ""}${isWork ? `</button>` : ""}` : ""}
      ${isWork && i.cardCaption ? `<p class="work-card-caption">${i.cardCaption}</p>` : ""}
      <div class="card-body">
        <div class="meta">${[i.type, i.date || i.dateStatus, i.place].filter(Boolean).join(" · ")} </div>
        <h2>${isWork ? `<button class="work-title" type="button" data-work-open="${i.id}" aria-haspopup="dialog">${i.title}</button>` : i.title}</h2>
        ${i.text ? `<p>${i.text}</p>` : ""}
        ${i.note ? `<p><strong>Notă editorială:</strong> ${i.note}</p>` : ""}
        ${i.source ? `<p><strong>Sursa:</strong> ${i.source}</p>` : ""}
        ${i.digitalSource ? `<p><strong>Sursa digitală:</strong> ${i.digitalSource} · <a class="link" href="${i.sourceUrl}" target="_blank" rel="noopener">Document integral</a></p>` : ""}
        ${i.type !== "Presă" && i.people.length ? `<div class="people">Alături de ${i.people.map(personLink).join(", ")}</div>` : ""}
      </div>
    </article>`).join("");

  if (!isWork) {
    const tabs = [...document.querySelectorAll(".archive-tabs [role=tab]")];
    const correspondence = document.querySelector("#archive-panel-correspondence");
    const thoughts = document.querySelector("#archive-panel-thoughts");
    const journal = document.querySelector("#archive-panel-journal");
    const requestedType = new URLSearchParams(location.search).get("type");
    const hashCard = location.hash ? document.getElementById(decodeURIComponent(location.hash.slice(1))) : null;
    const hashType = hashCard?.dataset.type;
    const initialTab = tabs.find(tab => tab.dataset.archiveTab === hashType)
      || tabs.find(tab => tab.dataset.archiveTab === requestedType)
      || tabs[0];

    const showArchiveTab = (tab, updateUrl = false) => {
      const selectedType = tab.dataset.archiveTab;
      const showCorrespondence = selectedType === "correspondence";
      const showJournal = selectedType === "jurnal";
      const showThoughts = selectedType === "ganduri";
      if (thoughts) thoughts.hidden = !showThoughts;
      tabs.forEach(candidate => candidate.setAttribute("aria-selected", candidate === tab));
      correspondence.hidden = !showCorrespondence;
      journal.hidden = !showJournal;
      archive.hidden = showCorrespondence || showJournal || showThoughts;
      if (!showCorrespondence && !showJournal && !showThoughts) {
        archive.setAttribute("aria-labelledby", tab.id);
        archive.querySelectorAll(".card").forEach(card => {
          card.hidden = card.dataset.type !== selectedType;
        });
      }
      if (updateUrl) {
        const url = new URL(location.href);
        if (showCorrespondence) url.searchParams.delete("type");
        else url.searchParams.set("type", selectedType);
        history.replaceState(null, "", url);
      }
    };

    tabs.forEach((tab, index) => {
      tab.addEventListener("click", () => showArchiveTab(tab, true));
      tab.addEventListener("keydown", event => {
        const step = event.key === "ArrowRight" ? 1 : event.key === "ArrowLeft" ? -1 : 0;
        const nextIndex = event.key === "Home" ? 0 : event.key === "End" ? tabs.length - 1 : (index + step + tabs.length) % tabs.length;
        if (step || event.key === "Home" || event.key === "End") {
          event.preventDefault();
          tabs[nextIndex].focus();
          showArchiveTab(tabs[nextIndex], true);
        }
      });
    });

    showArchiveTab(initialTab);
    if (hashCard && !initialTab.dataset.archiveTab.includes("correspondence")) {
      requestAnimationFrame(() => hashCard.scrollIntoView());
    }
  }

  if (isWork) {
    const dialog = document.querySelector("#work-dialog");
    if (dialog) {
      const modalImage = dialog.querySelector(".work-dialog-image");
      const modalFigure = dialog.querySelector(".work-dialog-figure");
      const modalPanel = dialog.querySelector(".work-dialog-panel");
      const modalCaption = dialog.querySelector(".work-dialog-caption");
      const galleryControls = dialog.querySelector(".work-gallery-controls");
      const galleryCount = dialog.querySelector(".work-gallery-count");
      const modalTitle = dialog.querySelector("#work-dialog-title");
      const modalYear = dialog.querySelector(".work-dialog-year");
      const modalMeta = dialog.querySelector(".work-dialog-meta");
      const modalLocation = dialog.querySelector(".work-dialog-location");
      const modalDescription = dialog.querySelector(".work-dialog-description");
      const modalReferences = dialog.querySelector(".work-dialog-references");
      const modalReferenceList = modalReferences.querySelector("ul");
      let currentGallery = [];
      let currentImage = 0;

      const renderGalleryImage = () => {
        const photo = currentGallery[currentImage];
        modalImage.src = photo.src;
        modalImage.alt = photo.alt || modalTitle.textContent;
        modalCaption.textContent = photo.caption || "";
        galleryControls.hidden = currentGallery.length < 2;
        galleryCount.textContent = currentGallery.length > 1 ? `${currentImage + 1} / ${currentGallery.length}` : "";
      };
      const moveGallery = step => {
        currentImage = (currentImage + step + currentGallery.length) % currentGallery.length;
        renderGalleryImage();
      };
      const openWork = id => {
        const item = items.find(work => work.id === id);
        if (!item) return;
        modalTitle.textContent = item.title;
        modalMeta.textContent = [item.type, item.dateStatus].filter(Boolean).join(" · ");
        const knownYear = item.date && !/[\[\]]/.test(item.date);
        modalYear.textContent = knownYear ? item.date : "";
        modalYear.hidden = !knownYear;
        modalLocation.hidden = !item.place;
        modalLocation.innerHTML = item.place ? `<strong>${item.locationLabel || "Loc"}:</strong> ${item.place}` : "";
        modalDescription.innerHTML = item.description || (item.text ? `<p>${item.text}</p>` : "");
        currentGallery = item.gallery?.length ? item.gallery : (item.image ? [{
          src: item.image || "assets/img/placeholder.svg",
          alt: item.imageAlt || item.title,
          caption: item.cardCaption || item.imageCredit || "",
        }] : []);
        modalFigure.hidden = currentGallery.length === 0;
        modalPanel.classList.toggle("without-image", currentGallery.length === 0);
        dialog.classList.toggle("without-image", currentGallery.length === 0);
        currentImage = 0;
        if (currentGallery.length) renderGalleryImage();
        else { galleryControls.hidden = true; modalCaption.textContent = ""; }
        const references = item.references || [];
        modalReferenceList.innerHTML = references.map(reference => `<li>${reference.url ? `<a class="link" href="${reference.url}" target="_blank" rel="noopener noreferrer">${reference.label || reference.url}</a>` : (reference.label || reference)}</li>`).join("");
        modalReferences.hidden = references.length === 0;
        dialog.showModal();
      };

      archive.addEventListener("click", event => {
        const trigger = event.target.closest("[data-work-open]");
        if (trigger) openWork(trigger.dataset.workOpen);
      });
      dialog.querySelector(".work-dialog-close").addEventListener("click", () => dialog.close());
      dialog.addEventListener("click", event => { if (event.target === dialog) dialog.close(); });
      dialog.querySelector(".work-gallery-prev").addEventListener("click", () => moveGallery(-1));
      dialog.querySelector(".work-gallery-next").addEventListener("click", () => moveGallery(1));
      dialog.addEventListener("keydown", event => {
        if (currentGallery.length < 2) return;
        if (event.key === "ArrowLeft") moveGallery(-1);
        if (event.key === "ArrowRight") moveGallery(1);
      });
    }
  }

  // Cards are rendered after load, so the browser can't jump to #D-001 by itself.
  const target = location.hash && document.getElementById(location.hash.slice(1));
  if (target) target.scrollIntoView();
}

// Circle
const svg = document.querySelector(".graph svg");
if (svg) {
  const W = 1100, H = 1000, R = 440;
  const brancusi = PEOPLE.find(p => p.id === "brancusi");
  const others = PEOPLE.filter(p => p.id !== "george");
  const ring = others.filter(p => p.id !== "brancusi");
  const pos = { george: [480, 500], brancusi: [610, 510] };
  // Keep George and Brâncuși together in the center; named people sit around them.
  ring.forEach((p, n) => {
    const a = (n / ring.length) * 2 * Math.PI - Math.PI / 2;
    pos[p.id] = [W / 2 + R * Math.cos(a), H / 2 + R * Math.sin(a)];
  });

  const edges = others.flatMap(p => [["george", p.id], ...(p.knows || []).map(k => [p.id, k])]);
  const line = ([a, b]) => `<line data-a="${a}" data-b="${b}" x1="${pos[a][0]}" y1="${pos[a][1]}" x2="${pos[b][0]}" y2="${pos[b][1]}"/>`;
  const wrapName = name => {
    const words = name.split(" ");
    const lines = [];
    let line = "";
    words.forEach(word => {
      if (line && `${line} ${word}`.length > 19) { lines.push(line); line = word; }
      else line = line ? `${line} ${word}` : word;
    });
    if (line) lines.push(line);
    return lines;
  };
  const node = p => {
    const [x, y] = pos[p.id];
    const george = p.id === "george", companion = p.id === "brancusi";
    const r = george ? 96 : companion ? 68 : 10;
    const lines = george ? ["George", "Teodorescu"] : companion ? ["Constantin", "Brâncuși"] : wrapName(p.name);
    const labelY = y + r + 17;
    const picture = george ? `<image class="portrait" href="assets/img/george-teodorescu.jpg" x="${x - r + 4}" y="${y - r + 4}" width="${(r - 4) * 2}" height="${(r - 4) * 2}" preserveAspectRatio="xMidYMid slice" clip-path="url(#george-portrait)"/>` : "";
    const companionPortrait = companion ? `<image class="portrait" href="assets/img/constantin-brancusi.jpg" x="${x - r + 4}" y="${y - r + 4}" width="${(r - 4) * 2}" height="${(r - 4) * 2}" preserveAspectRatio="xMidYMid slice" clip-path="url(#brancusi-portrait)" role="img" aria-label="Portretul lui Constantin Brâncuși"/>` : "";
    const monogram = companion ? `<text class="monogram" x="${x}" y="${y + 11}">CB</text>` : "";
    return `<g class="node${george ? " center" : companion ? " companion" : ""}" data-id="${p.id}" tabindex="0" role="button" aria-label="${p.name}">
      ${george ? `<circle cx="${x}" cy="${y}" r="${r}"/>${picture}<circle class="portrait-frame" cx="${x}" cy="${y}" r="${r}"/>` : companion ? `<circle cx="${x}" cy="${y}" r="${r}"/>${companionPortrait}<circle class="portrait-frame" cx="${x}" cy="${y}" r="${r}"/>` : `<circle cx="${x}" cy="${y}" r="${r}"/>${monogram}`}
      <text class="${george ? "central-label" : companion ? "companion-label" : ""}" x="${x}" y="${labelY}">${lines.map((line, n) => `<tspan x="${x}" dy="${n ? 18 : 0}">${line}</tspan>`).join("")}</text>
      ${p.place && !george && !companion ? `<text class="sub" x="${x}" y="${labelY + lines.length * 15}">${p.place}</text>` : ""}
    </g>`;
  };
  svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
  svg.innerHTML = `<defs><clipPath id="george-portrait"><circle cx="${pos.george[0]}" cy="${pos.george[1]}" r="${96 - 4}"/></clipPath><clipPath id="brancusi-portrait"><circle cx="${pos.brancusi[0]}" cy="${pos.brancusi[1]}" r="${68 - 4}"/></clipPath></defs>` + edges.map(line).join("") + PEOPLE.map(node).join("");

  const panel = document.querySelector(".panel");
  const select = id => {
    const p = person[id] || person.george;
    svg.querySelectorAll(".node").forEach(n => n.classList.toggle("on", n.dataset.id === p.id));
    svg.querySelectorAll("line").forEach(l => l.classList.toggle("on", l.dataset.a === p.id || l.dataset.b === p.id));
    const items = itemsOf(p.id);
    const known = edges.filter(e => e.includes(p.id) && !e.includes("george")).map(e => e.find(x => x !== p.id));
    panel.innerHTML = `
      ${p.role ? `<p class="label muted">${p.role}</p>` : ""}
      <h2>${p.name}</h2>
      ${p.place || p.years ? `<p class="muted">${[p.place, p.years].filter(Boolean).join(" · ")}</p>` : ""}
      ${p.image ? `<figure class="person-portrait"><img src="${p.image}" alt="${p.imageAlt || `Portretul lui ${p.name}`}"><figcaption>${p.imageCredit ? `${p.imageCredit}. ` : ""}Sursa fotografiei: <a class="link" href="${p.source}">${p.sourceLabel}</a></figcaption></figure>` : ""}
      ${secondaryPortrait(p)}
      <hr class="rule">
      ${p.biography ? `<p>${p.biography}</p>` : ""}
      ${p.relation ? `<p>${p.relation}</p>` : ""}
      ${items.length ? `<p class="label">Lucrări și documente</p><ul>${items.map(i =>
        `<li><a class="link" href="${itemUrl(i)}">${i.title}</a> <span class="muted">(${i.type}, ${i.date})</span></li>`).join("")}</ul>` : ""}
      ${known.length ? `<p class="label">Legături și cu</p><p>${known.map(personLink).join(", ")}</p>` : ""}`;
  };

  svg.addEventListener("click", e => {
    const n = e.target.closest(".node");
    if (n) location.hash = n.dataset.id;
  });
  svg.addEventListener("keydown", e => {
    const n = e.target.closest(".node");
    if (n && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); location.hash = n.dataset.id; }
  });
  addEventListener("hashchange", () => select(location.hash.slice(1)));
  select(location.hash.slice(1));
}

// Compact artistic circle
const mediLettersMarkup = () => [...mediCorrespondence].sort((a,b) => a.date.localeCompare(b.date)).map(letter => letter.html).join("");
const secondaryPortrait = p => p.secondaryImage ? `<figure class="secondary-portrait"><img src="${p.secondaryImage}" alt="${p.secondaryAlt || p.name}"><figcaption>${p.secondaryCredit || ""} ${p.secondarySource ? `<a class="link" href="${p.secondarySource}">artEXIT</a>` : ""}</figcaption></figure>` : "";
const circlePeople = document.querySelector("#circle-people");
if (circlePeople) {
  const featured = [...document.querySelectorAll(".circle-story > .circle-gallery > .circle-record")];
  const featuredRecords = featured.map(card => ({
    id: card.id,
    name: card.querySelector("h2").textContent,
    content: card.innerHTML
  }));
  const records = [...featuredRecords, ...PEOPLE.filter(p => !["george", "brancusi", "circle-3", "circle-10"].includes(p.id)).map(p => ({
    id: p.id, name: p.name,
    content: `${p.image ? `<figure><img src="${p.image}" alt="${p.imageAlt || p.name}"><figcaption>${p.imageCredit ? p.imageCredit + ". " : ""}${p.source ? `<a class="link" href="${p.source}">${p.sourceLabel}</a>` : ""}</figcaption></figure>` : ""}
    ${secondaryPortrait(p)}
    <p class="label muted">${[p.role, p.years].filter(Boolean).join(" · ")}</p>
    ${p.biography ? `<p>${p.biography}</p>` : ""}
    ${p.relation ? `<p>${p.relation}</p>` : ""}`
  }))];
  featured.forEach(card => card.parentElement.hidden = true);
  const surname = name => name.replace(/\s*\([^)]*\)/g, "").trim().split(/\s+/).pop();
  records.sort((a,b) => a.id === "brancusi" ? -1 : b.id === "brancusi" ? 1 : surname(a.name).localeCompare(surname(b.name), "ro") || a.name.localeCompare(b.name, "ro"));
  const dialog = document.createElement("dialog");
  dialog.className = "circle-dialog";
  dialog.innerHTML = '<button type="button" class="circle-dialog-close" aria-label="Închide">×</button><div class="circle-dialog-content"></div>';
  document.body.append(dialog);
  const content = dialog.querySelector(".circle-dialog-content");
  let active;
  const open = id => {
    const record = records.find(r => r.id === id);
    if (!record) return;
    active = id;
    const template = document.createElement("div");
    template.innerHTML = record.content;
    template.querySelectorAll("h2,h3").forEach(h => h.remove());
    const mediLetters = id === "circle-3" ? `<section class="medi-correspondence" id="medi-correspondence"><h3>Corespondența cu Medi Dinu</h3><div class="medi-letter-list">${mediLettersMarkup()}</div></section>` : "";
    content.innerHTML = `<h2 id="circle-dialog-title">${record.name}</h2>${template.innerHTML}${mediLetters}`;
    dialog.setAttribute("aria-labelledby", "circle-dialog-title");
    if (!dialog.open) dialog.showModal();
    if (id === "circle-3" && new URLSearchParams(location.search).get("section") === "medi-correspondence") content.querySelector("#medi-correspondence").scrollIntoView({ block: "start" });
  };
  circlePeople.innerHTML = records.map(r => `<button class="circle-name${r.id === "brancusi" ? " featured" : ""}" type="button" id="${r.id}" data-person="${r.id}" aria-haspopup="dialog">${r.name}</button>`).join("");
  circlePeople.addEventListener("click", e => {
    const button = e.target.closest("[data-person]");
    if (button) { history.replaceState(null, "", "#" + button.dataset.person); open(button.dataset.person); }
  });
  dialog.querySelector("button").addEventListener("click", () => dialog.close());
  dialog.addEventListener("click", e => { if (e.target === dialog) dialog.close(); });
  dialog.addEventListener("close", () => {
    if (location.hash === "#" + active) history.replaceState(null, "", location.pathname + location.search);
    document.getElementById(active)?.focus();
  });
  const fromHash = () => { const id = decodeURIComponent(location.hash.slice(1)); open(id === "medi-correspondence" ? "circle-3" : id); };
  addEventListener("hashchange", fromHash);
  fromHash();
}