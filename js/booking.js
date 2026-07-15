/* ============================================================
   Boekingssysteem — één bron van waarheid voor beschikbaarheid.
   Gebruikt door de boekingsmodule op de pagina ÉN de digitale
   gastheer. In-memory; de API (beschikbaar/boek/reset) is zo
   opgezet dat er later een echte backend achter kan.
   ============================================================ */

const BookingSystem = (() => {
  const cfg = CONFIG.boeken;
  let bezetting = {}; // "YYYY-MM-DD|HH:MM" -> aantal couverts

  const DAGEN_KORT = ["zo", "ma", "di", "wo", "do", "vr", "za"];
  const MAANDEN_KORT = ["jan", "feb", "mrt", "apr", "mei", "jun", "jul", "aug", "sep", "okt", "nov", "dec"];
  const DAGEN_LANG = ["zondag", "maandag", "dinsdag", "woensdag", "donderdag", "vrijdag", "zaterdag"];
  const MAANDEN_LANG = ["januari", "februari", "maart", "april", "mei", "juni", "juli", "augustus", "september", "oktober", "november", "december"];

  function iso(d) {
    return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
  }

  function tijdsloten() {
    const sloten = [];
    let [u, m] = cfg.eersteSlot.split(":").map(Number);
    const [eu, em] = cfg.laatsteSlot.split(":").map(Number);
    while (u < eu || (u === eu && m <= em)) {
      sloten.push(String(u).padStart(2, "0") + ":" + String(m).padStart(2, "0"));
      m += cfg.slotInterval;
      if (m >= 60) { m -= 60; u += 1; }
    }
    return sloten;
  }

  function isGesloten(d) {
    return cfg.geslotenWeekdagen.includes(d.getDay());
  }

  function datums() {
    const lijst = [];
    const nu = new Date();
    for (let i = 0; i < cfg.dagenVooruit; i++) {
      const d = new Date(nu.getFullYear(), nu.getMonth(), nu.getDate() + i);
      let label;
      if (i === 0) label = "Vandaag";
      else if (i === 1) label = "Morgen";
      else label = DAGEN_KORT[d.getDay()] + " " + d.getDate() + " " + MAANDEN_KORT[d.getMonth()];
      lijst.push({ iso: iso(d), label, gesloten: isGesloten(d) });
    }
    return lijst;
  }

  function datumLang(isoDatum) {
    const [j, m, d] = isoDatum.split("-").map(Number);
    const dt = new Date(j, m - 1, d);
    const vandaag = iso(new Date());
    if (isoDatum === vandaag) return "vandaag";
    const morgen = new Date(); morgen.setDate(morgen.getDate() + 1);
    if (isoDatum === iso(morgen)) return "morgen";
    return DAGEN_LANG[dt.getDay()] + " " + d + " " + MAANDEN_LANG[m - 1];
  }

  function vrijeCouverts(datum, tijd) {
    return cfg.maxCouvertsPerSlot - (bezetting[datum + "|" + tijd] || 0);
  }

  function slotVol(datum, tijd, personen = 1) {
    return vrijeCouverts(datum, tijd) < personen;
  }

  function boek({ datum, tijd, personen, naam, telefoon }) {
    if (slotVol(datum, tijd, personen)) return { ok: false, reden: "vol" };
    bezetting[datum + "|" + tijd] = (bezetting[datum + "|" + tijd] || 0) + personen;
    document.dispatchEvent(new CustomEvent("booking-changed"));
    return { ok: true, boeking: { datum, tijd, personen, naam, telefoon } };
  }

  /* Eerstvolgende open dag (voor de demo-seed en het chip-scenario) */
  function eersteOpenDag() {
    return datums().find((d) => !d.gesloten);
  }

  /* Dichtstbijzijnde vrij slot rond een gewenste tijd op een datum */
  function alternatiefSlot(datum, gewensteTijd, personen = 1) {
    const sloten = tijdsloten();
    const idx = sloten.indexOf(gewensteTijd);
    if (idx === -1) return sloten.find((t) => !slotVol(datum, t, personen)) || null;
    for (let afstand = 1; afstand < sloten.length; afstand++) {
      const later = sloten[idx + afstand];
      if (later && !slotVol(datum, later, personen)) return later;
      const eerder = sloten[idx - afstand];
      if (eerder && !slotVol(datum, eerder, personen)) return eerder;
    }
    return null;
  }

  /* Demo-seed: zet 19:00 op de eerstvolgende open dag vol,
     zodat het "vol om 19:00, wel plek om 19:30"-moment altijd te tonen is. */
  function seed() {
    const dag = eersteOpenDag();
    if (!dag) return;
    (cfg.demoSeed || []).forEach((s) => {
      if (s.vulTotVol) bezetting[dag.iso + "|" + s.tijd] = cfg.maxCouvertsPerSlot;
    });
  }

  function reset() {
    bezetting = {};
    seed();
    document.dispatchEvent(new CustomEvent("booking-changed"));
    document.dispatchEvent(new CustomEvent("demo-reset"));
  }

  seed();

  return { tijdsloten, datums, datumLang, vrijeCouverts, slotVol, boek, alternatiefSlot, eersteOpenDag, reset, maxPersonen: cfg.maxPersonenOnline };
})();


/* ============================================================
   Boekingsmodule — de widget in de sectie "Reserveren".
   Stappen: datum → tijd → personen → naam + 06 → bevestiging.
   Alles tikbaar; alleen naam en nummer worden getypt.
   ============================================================ */

const BookingWidget = (() => {
  const el = document.getElementById("boeking-widget");
  let stap = 1;
  let keuze = { datum: null, tijd: null, personen: null };

  const STAPPEN = ["Datum", "Tijd", "Personen", "Gegevens"];

  function smsPreview(b) {
    return `Beste ${b.naam}, uw tafel voor ${b.personen} ${b.personen === 1 ? "persoon" : "personen"} bij ${CONFIG.zaak.naam} op ${BookingSystem.datumLang(b.datum)} om ${b.tijd} staat genoteerd. Tot dan! Wijzigen? Bel ${CONFIG.zaak.telefoonWeergave}.`;
  }

  function voortgang() {
    if (stap > STAPPEN.length) return "";
    return `<ol class="stappen" aria-label="Voortgang">${STAPPEN.map(
      (s, i) => `<li class="${i + 1 === stap ? "actief" : i + 1 < stap ? "klaar" : ""}">${s}</li>`
    ).join("")}</ol>`;
  }

  function render() {
    if (!el) return;
    let html = voortgang();

    if (stap === 1) {
      html += `<h3 class="widget-vraag">Voor welke dag mogen we u verwachten?</h3><div class="knop-grid datums">`;
      BookingSystem.datums().forEach((d) => {
        html += d.gesloten
          ? `<button type="button" class="keuzeknop" disabled>${d.label}<span class="knop-sub">gesloten</span></button>`
          : `<button type="button" class="keuzeknop" data-datum="${d.iso}">${d.label}</button>`;
      });
      html += `</div>`;
    }

    if (stap === 2) {
      html += `<h3 class="widget-vraag">Hoe laat schuift u aan? <span class="vraag-sub">${BookingSystem.datumLang(keuze.datum)}</span></h3><div class="knop-grid tijden">`;
      BookingSystem.tijdsloten().forEach((t) => {
        const vol = BookingSystem.slotVol(keuze.datum, t);
        html += vol
          ? `<button type="button" class="keuzeknop" disabled>${t}<span class="knop-sub">vol</span></button>`
          : `<button type="button" class="keuzeknop" data-tijd="${t}">${t}</button>`;
      });
      html += `</div><button type="button" class="terugknop" data-terug="1">‹ Andere dag</button>`;
    }

    if (stap === 3) {
      html += `<h3 class="widget-vraag">Met hoeveel personen komt u?</h3><div class="knop-grid personen">`;
      for (let n = 1; n <= BookingSystem.maxPersonen; n++) {
        const vol = BookingSystem.slotVol(keuze.datum, keuze.tijd, n);
        html += `<button type="button" class="keuzeknop" data-personen="${n}" ${vol ? "disabled" : ""}>${n}</button>`;
      }
      html += `<button type="button" class="keuzeknop" data-personen="9plus">9+</button></div><button type="button" class="terugknop" data-terug="2">‹ Andere tijd</button>`;
    }

    if (stap === "9plus") {
      html = `<div class="widget-bericht">
        <h3 class="widget-vraag">Gezellig, met een heel gezelschap!</h3>
        <p>Vanaf 9 personen regelen we het graag persoonlijk — dan maken we er echt iets moois van. Bel ons even, dan denkt ${CONFIG.zaak.contactpersoon} met u mee.</p>
        <a class="knop knop-goud" href="tel:${CONFIG.zaak.telefoonLink}">📞 Bel ${CONFIG.zaak.telefoonWeergave}</a>
        <button type="button" class="terugknop" data-terug="3">‹ Terug</button>
      </div>`;
    }

    if (stap === 4) {
      html += `<h3 class="widget-vraag">Bijna klaar — op welke naam mogen we noteren?</h3>
      <p class="samenvatting-regel">${BookingSystem.datumLang(keuze.datum)} · ${keuze.tijd} · ${keuze.personen} ${keuze.personen === 1 ? "persoon" : "personen"}</p>
      <form id="boeking-form" novalidate>
        <label for="bk-naam">Uw naam</label>
        <input id="bk-naam" name="naam" type="text" autocomplete="name" required placeholder="Bijv. Jan de Vries">
        <label for="bk-tel">Uw 06-nummer</label>
        <input id="bk-tel" name="telefoon" type="tel" inputmode="tel" autocomplete="tel" required placeholder="06 12 34 56 78">
        <p class="veld-fout" id="bk-fout" hidden></p>
        <button type="submit" class="knop knop-groen">Zet mijn tafel vast</button>
      </form>
      <button type="button" class="terugknop" data-terug="3">‹ Terug</button>`;
    }

    if (stap === 5) {
      const b = keuze;
      html = `<div class="bevestiging">
        <div class="bevestiging-vink" aria-hidden="true">✓</div>
        <h3>Uw tafel staat vast, ${b.naam.split(" ")[0]}!</h3>
        <p class="samenvatting-regel">${BookingSystem.datumLang(b.datum)} · ${b.tijd} · ${b.personen} ${b.personen === 1 ? "persoon" : "personen"}</p>
        <div class="sms-preview">
          <p class="sms-label">Dit ontvangt uw gast direct per SMS of WhatsApp:</p>
          <div class="sms-bubbel">${smsPreview(b)}</div>
          <p class="sms-herinnering">⏰ En 3 uur van tevoren gaat er automatisch nog een herinnering uit — daar blijven no-shows niet van over.</p>
        </div>
        <button type="button" class="terugknop" id="bk-opnieuw">Nog een tafel reserveren</button>
      </div>`;
    }

    el.innerHTML = html;
    koppel();
  }

  function toonFout(tekst) {
    const fout = document.getElementById("bk-fout");
    if (fout) { fout.textContent = tekst; fout.hidden = false; }
  }

  function koppel() {
    el.querySelectorAll("[data-datum]").forEach((k) =>
      k.addEventListener("click", () => { keuze.datum = k.dataset.datum; stap = 2; render(); })
    );
    el.querySelectorAll("[data-tijd]").forEach((k) =>
      k.addEventListener("click", () => { keuze.tijd = k.dataset.tijd; stap = 3; render(); })
    );
    el.querySelectorAll("[data-personen]").forEach((k) =>
      k.addEventListener("click", () => {
        if (k.dataset.personen === "9plus") { stap = "9plus"; render(); return; }
        keuze.personen = Number(k.dataset.personen); stap = 4; render();
        const veld = document.getElementById("bk-naam");
        if (veld) veld.focus();
      })
    );
    el.querySelectorAll("[data-terug]").forEach((k) =>
      k.addEventListener("click", () => { stap = Number(k.dataset.terug); render(); })
    );

    const form = document.getElementById("boeking-form");
    if (form) {
      form.addEventListener("submit", (e) => {
        e.preventDefault();
        const naam = form.naam.value.trim();
        const telefoon = form.telefoon.value.trim();
        if (naam.length < 2) return toonFout("Vult u nog even uw naam in?");
        if (!/^(\+31|0)\s*6[\s\-]*(\d[\s\-]*){8}$/.test(telefoon)) return toonFout("Dat nummer lijkt nog niet helemaal te kloppen — 06 en dan acht cijfers.");
        const res = BookingSystem.boek({ ...keuze, naam, telefoon });
        if (!res.ok) { stap = 2; render(); return; }
        keuze.naam = naam; keuze.telefoon = telefoon;
        stap = 5; render();
        el.scrollIntoView({ behavior: "smooth", block: "nearest" });
      });
    }

    const opnieuw = document.getElementById("bk-opnieuw");
    if (opnieuw) opnieuw.addEventListener("click", () => { stap = 1; keuze = { datum: null, tijd: null, personen: null }; render(); });
  }

  /* Live meebewegen: als de gastheer een slot volboekt, toont de widget dat direct */
  document.addEventListener("booking-changed", () => { if (stap === 2 || stap === 3) render(); });
  document.addEventListener("demo-reset", () => { stap = 1; keuze = { datum: null, tijd: null, personen: null }; render(); });

  render();
  return { render };
})();
