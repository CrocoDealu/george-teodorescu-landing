// Single source of truth for the Archive and the Circle.
// Everything in [brackets] is placeholder content.

const PEOPLE = [
  {
    id: "george", name: "George Teodorescu", role: "Sculptor",
    place: "România · Franța · Argentina", years: "1915–1952",
    relation: "Selectează un nume din cerc pentru a vedea legătura cu George Teodorescu și lucrările sau documentele care o atestă.",
  },
  {
    id: "brancusi", name: "Constantin Brâncuși", role: "Sculptor", place: "Paris", years: "1876–1957",
    relation: "[Text de completat: cum s-au cunoscut și ce legături au avut.]",
  },
  ...[
    "Jean Văleanu",
    "Mircea Bassarab",
    "Medi Dinu (Margareta Wechsler)",
    "Dinu-Alexandre Grigoresco",
    "Oscar Walter Cisek",
    "Hedda Sterne",
    "Jean Cassou",
    "Alexandru Istrati",
    "Natalia Dumitresco",
    "Oscar Han",
    "Dan Voinescu",
    "Niță Anghelescu",
    "Aurel Nicolescu",
    "Tache Papatriandafil",
    "Ion Vlasiu",
  ].map((name, n) => ({
    id: `circle-${n + 1}`,
    name,
    role: name === "Oscar Han" ? "Sculptor" : name === "Natalia Dumitresco" || name === "Medi Dinu (Margareta Wechsler)" ? "Pictoriță" : "",
    place: "",
    years: name === "Oscar Han" ? "3 decembrie 1891 – 14 februarie 1976" : name === "Oscar Walter Cisek" ? "6 decembrie 1897 – 30 mai 1966" : name === "Natalia Dumitresco" ? "20 decembrie 1915 – 3 iulie 1997" : name === "Hedda Sterne" ? "4 august 1910 – 8 aprilie 2011" : name === "Medi Dinu (Margareta Wechsler)" ? "22 decembrie 1908 – 18 iulie 2016" : "",
    image: name === "Oscar Walter Cisek" ? "assets/img/oscar-walter-cisek.jpg" : name === "Natalia Dumitresco" ? "assets/img/natalia-dumitresco-atelier-1956.jpg" : name === "Hedda Sterne" ? "assets/img/hedda-sterne.jpg" : "",
    source: name === "Oscar Walter Cisek" ? "https://en.wikipedia.org/wiki/Oscar_Walter_Cisek" : name === "Natalia Dumitresco" ? "https://artexit.ro/natalia-dumitresco/" : name === "Hedda Sterne" ? "https://en.wikipedia.org/wiki/Hedda_Sterne" : "",
    sourceLabel: name === "Oscar Walter Cisek" || name === "Hedda Sterne" ? "Wikipedia" : name === "Natalia Dumitresco" ? "artEXIT" : "",
    imageCredit: name === "Natalia Dumitresco" ? "Foto: Succession Brancusi · © ADAGP, Paris / Artists Rights Society (ARS), New York" : "",
    imageAlt: name === "Natalia Dumitresco" ? "Natalia Dumitresco în atelierul din Impasse Ronsin, Paris, în 1956" : "",
    relation: name === "Oscar Han" ? "A fost profesorul lui George Teodorescu la disciplina Sculptură-Modelaj, la Academia de Arte Frumoase din București." : name === "Medi Dinu (Margareta Wechsler)" ? "Relația cu George Teodorescu este atestată de corespondența din 1938–1939." : "Detaliile legăturii cu George Teodorescu urmează să fie documentate.",
  })),
];

// kind: "work" | "document". type drives the filters. added (YYYY-MM-DD) feeds "Recently added" on Home.
const ITEMS = [
  { id: "W-001", added: "2026-01-10", kind: "work", type: "Sculptură", inWorkIndex: false, title: "[Formă fără titlu]", date: "[cca 1938]", place: "Paris",
    text: "[Text de completat: material, dimensiuni și locul actual.]", people: ["brancusi"] },
  { id: "W-004", added: "2026-09-04", kind: "work", type: "Sculptură", inWorkIndex: false, title: "[Cap]", date: "[1949]", place: "Buenos Aires",
    text: "[Text de completat: bronz.]", people: [] },
  { id: "W-005", added: "2026-11-29", kind: "work", type: "Sculptură", title: "Fântâna anotimpurilor", date: "1940", place: "Blocul Domnica, Calea Victoriei nr. 101, București",
    locationLabel: "Amplasament", description: "<p>Realizată în 1940, la comanda arhitectului Jean Văleanu, <em>Fântâna anotimpurilor</em> se află în curtea interioară a Blocului Domnica, de pe Calea Victoriei nr. 101, din București.</p><p>Ansamblul sculptural cuprinde patru reliefuri și poartă monograma GT, mărturie a prezenței lui George Teodorescu în arhitectura Bucureștiului anilor ’40.</p><p>În 1968, revista <em>Contemporanul</em> publica articolul „Salvați «Fântâna anotimpurilor»”, semnalând starea de degradare a lucrării. Păstrată la amplasamentul pentru care a fost concepută, fântâna rămâne una dintre mărturiile importante ale creației sculptorului.</p>",
    image: "assets/img/fantana-anotimpurilor.jpeg", imageAlt: "Vedere de ansamblu a Fântânii anotimpurilor, în curtea Blocului Domnica.",
    gallery: [
      { src: "assets/img/fantana-anotimpurilor.jpeg", alt: "Vedere de ansamblu a Fântânii anotimpurilor, în curtea Blocului Domnica.", caption: "Vedere de ansamblu" },
      { src: "assets/img/fantana-iarna.jpeg", alt: "Relieful Iarna al Fântânii anotimpurilor.", caption: "Iarna" },
      { src: "assets/img/fantana-primavara.jpeg", alt: "Relieful Primăvara al Fântânii anotimpurilor.", caption: "Primăvara" },
      { src: "assets/img/fantana-vara.jpeg", alt: "Relieful Vara al Fântânii anotimpurilor.", caption: "Vara" },
      { src: "assets/img/fantana-toamna.jpeg", alt: "Relieful Toamna al Fântânii anotimpurilor.", caption: "Toamna" },
    ], references: [], people: [] },
  { id: "D-001", added: "2026-10-12", kind: "document", type: "Scrisoare", title: "[Scrisoare către un prieten din Paris]", date: "[12 martie 1947]", place: "Paris",
    text: "[Text de completat: două pagini scrise de mână, dintr-o colecție privată.]", people: [] },
  { id: "D-002", added: "2026-01-10", kind: "document", type: "Fotografie", title: "[În atelier]", date: "[cca 1939]", place: "Paris",
    text: "[Text de completat: fotografie pe hârtie cu gelatină și argint.]", people: ["brancusi"] },
  { id: "D-003", added: "2026-06-15", kind: "document", type: "Presă", title: "[Recenzie a unei expoziții]", date: "[1950]", place: "Buenos Aires",
    text: "[Text de completat: decupaj dintr-un ziar.]", people: [] },
  { id: "D-004", added: "2026-01-10", kind: "document", type: "Scrisoare", title: "[Prefața catalogului]", date: "[1946]", place: "Paris",
    text: "[Text de completat: dactilogramă cu corecturi de mână.]", people: [] },
  { id: "D-005", added: "2026-01-10", kind: "document", type: "Fotografie", title: "[Fotografie de clasă]", date: "[1934]", place: "București",
    text: "[Text de completat: Școala de Arte Frumoase.]", people: [] },
  { id: "D-006", added: "2026-11-23", kind: "document", type: "Fotografie", title: "George Teodorescu la 12 ani, alături de mama lui", date: "", place: "",
    text: "", image: "assets/img/george-teodorescu-with-mother.jpg", people: [] },
];
