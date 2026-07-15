/* ============================================================
   De digitale gastheer — hybride chat.
   Vrije vragen komen uit de kennisbank; zodra het over
   reserveren gaat schakelt hij over op dezelfde knoppenflow
   en dezelfde capaciteitsdata als de boekingsmodule.
   ============================================================ */

const Gastheer = (() => {
  const paneel = document.getElementById("gastheer-paneel");
  const toggle = document.getElementById("gastheer-toggle");
  const berichten = document.getElementById("gastheer-berichten");
  const chipsEl = document.getElementById("gastheer-chips");
  const form = document.getElementById("gastheer-form");
  const invoer = document.getElementById("gastheer-invoer");

  let flow = null; // actieve boekingsflow in de chat: { stap, datum, tijd, personen }

  /* ---------- basisbouwstenen ---------- */

  function scrollOnder() {
    berichten.scrollTop = berichten.scrollHeight;
  }

  function bericht(tekst, van = "gastheer") {
    const div = document.createElement("div");
    div.className = "chat-bericht " + van;
    div.innerHTML = tekst;
    berichten.appendChild(div);
    scrollOnder();
    return div;
  }

  /* Knoppengroep in de chat; na een keuze worden de knoppen uitgeschakeld */
  function knoppen(opties, onKies, extraKlasse = "") {
    const div = document.createElement("div");
    div.className = "chat-knoppen " + extraKlasse;
    opties.forEach((o) => {
      const k = document.createElement("button");
      k.type = "button";
      k.className = "keuzeknop klein";
      k.innerHTML = o.label + (o.sub ? `<span class="knop-sub">${o.sub}</span>` : "");
      if (o.uit) k.disabled = true;
      else k.addEventListener("click", () => {
        div.querySelectorAll("button").forEach((b) => (b.disabled = true));
        k.classList.add("gekozen");
        onKies(o.waarde);
      });
      div.appendChild(k);
    });
    berichten.appendChild(div);
    scrollOnder();
  }

  function normaliseer(t) {
    return t.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
  }

  /* ---------- boekingsflow in de chat (zelfde stappen, zelfde data) ---------- */

  function startFlow() {
    flow = { stap: "datum" };
    bericht("Met alle plezier — dat is zo geregeld. Voor welke dag mag ik kijken?");
    knoppen(
      BookingSystem.datums().map((d) => ({
        label: d.label,
        sub: d.gesloten ? "gesloten" : null,
        uit: d.gesloten,
        waarde: d.iso,
      })),
      kiesDatum,
      "scrollbaar"
    );
  }

  function kiesDatum(datum) {
    flow = { stap: "tijd", datum };
    bericht(`Ik kies: ${BookingSystem.datumLang(datum)}.`, "gast");
    bericht("En hoe laat schikt het?");
    toonTijden(datum);
  }

  function toonTijden(datum) {
    knoppen(
      BookingSystem.tijdsloten().map((t) => {
        const vol = BookingSystem.slotVol(datum, t);
        return { label: t, sub: vol ? "vol" : null, uit: vol, waarde: t };
      }),
      (tijd) => kiesTijd(datum, tijd)
    );
  }

  function kiesTijd(datum, tijd) {
    flow = { stap: "personen", datum, tijd };
    bericht(`Om ${tijd} graag.`, "gast");
    bericht("Prima. Met hoeveel personen komt u?");
    const opties = [];
    for (let n = 1; n <= BookingSystem.maxPersonen; n++) {
      opties.push({ label: String(n), waarde: n, uit: BookingSystem.slotVol(datum, tijd, n) });
    }
    opties.push({ label: "9+", waarde: "9plus" });
    knoppen(opties, (n) => kiesPersonen(datum, tijd, n));
  }

  function kiesPersonen(datum, tijd, n) {
    if (n === "9plus") {
      flow = null;
      bericht("Met 9 of meer personen.", "gast");
      bericht(
        `Wat gezellig! Vanaf 9 personen maken we er graag iets moois van — dat regelen we liever even persoonlijk. Belt u ons even, dan denkt ${CONFIG.zaak.contactpersoon} met u mee: <a href="tel:${CONFIG.zaak.telefoonLink}">${CONFIG.zaak.telefoonWeergave}</a>.`
      );
      return;
    }
    flow = { stap: "gegevens", datum, tijd, personen: n };
    bericht(`Met ${n} ${n === 1 ? "persoon" : "personen"}.`, "gast");
    bericht("Bijna rond! Op welke naam mag ik noteren, en op welk 06-nummer kan ik de bevestiging sturen?");
    gegevensFormulier((naam, telefoon) => {
      const res = BookingSystem.boek({ datum, tijd, personen: n, naam, telefoon });
      flow = null;
      if (!res.ok) {
        bericht("O jee, dat slot is net volgelopen. Zal ik een andere tijd voor u opzoeken?");
        toonTijden(datum);
        return;
      }
      const sms = `Beste ${naam}, uw tafel voor ${n} ${n === 1 ? "persoon" : "personen"} bij ${CONFIG.zaak.naam} op ${BookingSystem.datumLang(datum)} om ${tijd} staat genoteerd. Tot dan! Wijzigen? Bel ${CONFIG.zaak.telefoonWeergave}.`;
      bericht(
        `Genoteerd, ${naam.split(" ")[0]}! ${BookingSystem.datumLang(datum).charAt(0).toUpperCase() + BookingSystem.datumLang(datum).slice(1)} om ${tijd}, ${n} ${n === 1 ? "persoon" : "personen"}. Ik verheug me er nu al op.` +
        `<div class="sms-bubbel in-chat">${sms}</div>` +
        `<span class="sms-herinnering">⏰ 3 uur van tevoren sturen we automatisch nog een herinnering.</span>`
      );
    });
  }

  /* Mini-formulier in de chat: naam + 06 (het enige typewerk) */
  function gegevensFormulier(onKlaar, knopTekst = "Zet vast") {
    const div = document.createElement("div");
    div.className = "chat-formulier";
    div.innerHTML = `
      <input type="text" autocomplete="name" placeholder="Uw naam" aria-label="Uw naam">
      <input type="tel" inputmode="tel" autocomplete="tel" placeholder="06 12 34 56 78" aria-label="Uw 06-nummer">
      <p class="veld-fout" hidden></p>
      <button type="button" class="knop knop-groen klein">${knopTekst}</button>`;
    const [naamVeld, telVeld] = div.querySelectorAll("input");
    const fout = div.querySelector(".veld-fout");
    div.querySelector("button").addEventListener("click", () => {
      const naam = naamVeld.value.trim();
      const tel = telVeld.value.trim();
      if (naam.length < 2) { fout.textContent = "Vult u nog even uw naam in?"; fout.hidden = false; return; }
      if (!/^(\+31|0)\s*6[\s\-]*(\d[\s\-]*){8}$/.test(tel)) { fout.textContent = "Dat nummer klopt nog niet helemaal — 06 en dan acht cijfers."; fout.hidden = false; return; }
      div.querySelectorAll("input, button").forEach((e) => (e.disabled = true));
      onKlaar(naam, tel);
    });
    berichten.appendChild(div);
    scrollOnder();
    naamVeld.focus();
  }

  /* ---------- het showcase-moment: live beschikbaarheid checken ---------- */

  function checkBeschikbaarheid(tekst) {
    const tijdMatch = tekst.match(/(\d{1,2})[:.∶]?(00|30)\b/);
    if (!tijdMatch) return false;
    const tijd = String(tijdMatch[1]).padStart(2, "0") + ":" + tijdMatch[2];
    if (!BookingSystem.tijdsloten().includes(tijd)) return false;

    // "vanavond" = vandaag; is vandaag gesloten, dan eerlijk zeggen
    const vandaag = BookingSystem.datums()[0];
    if (vandaag.gesloten) {
      const open = BookingSystem.eersteOpenDag();
      bericht(
        `Vanavond zijn wij helaas gesloten — op maandag laden we op voor de rest van de week. ${open ? `Maar ${BookingSystem.datumLang(open.iso)} om ${tijd} kan ik wél voor u kijken. Zal ik dat doen?` : ""}`
      );
      if (open) knoppen([{ label: `Ja, ${BookingSystem.datumLang(open.iso)} om ${tijd}`, waarde: "ja" }, { label: "Andere dag kiezen", waarde: "anders" }], (w) => {
        if (w === "ja") checkSlot(open.iso, tijd);
        else startFlow();
      });
      return true;
    }
    checkSlot(vandaag.iso, tijd);
    return true;
  }

  function checkSlot(datum, tijd) {
    if (!BookingSystem.slotVol(datum, tijd)) {
      bericht(`Even in de agenda kijken… Om ${tijd} heb ik nog een mooie tafel voor u. Zal ik hem vastzetten?`);
      knoppen([{ label: `Ja, ${tijd} graag`, waarde: "ja" }, { label: "Liever een andere tijd", waarde: "anders" }], (w) => {
        if (w === "ja") kiesTijd(datum, tijd);
        else { bericht("Natuurlijk — dit zijn de mogelijkheden:"); toonTijden(datum); }
      });
      return;
    }
    const alternatief = BookingSystem.alternatiefSlot(datum, tijd);
    if (alternatief) {
      bericht(`Even in de agenda kijken… Om ${tijd} zit ik helemaal vol, maar om ${alternatief} heb ik nog een mooie tafel voor u. Zal ik die vastzetten?`);
      knoppen([{ label: `Ja, ${alternatief} graag`, waarde: "ja" }, { label: "Liever een andere tijd", waarde: "anders" }], (w) => {
        if (w === "ja") kiesTijd(datum, alternatief);
        else { bericht("Natuurlijk — dit zijn de mogelijkheden:"); toonTijden(datum); }
      });
    } else {
      bericht(`Om ${tijd} zit ik vol, en eerlijk gezegd de hele avond — het loopt storm. Zal ik naar een andere dag kijken?`);
      knoppen([{ label: "Ja, andere dag", waarde: "ja" }], () => startFlow());
    }
  }

  /* ---------- escalatie: eerlijk doorverwijzen bij een onbekende vraag ---------- */

  function escaleer(intro) {
    bericht(
      intro ||
      `Goede vraag — daar wil ik u niet mee de mist in sturen. Laat uw naam en nummer achter, dan belt ${CONFIG.zaak.contactpersoon} u vandaag nog terug. Of bel direct: <a href="tel:${CONFIG.zaak.telefoonLink}">${CONFIG.zaak.telefoonWeergave}</a>.`
    );
    gegevensFormulier((naam) => {
      bericht(`Dank u wel, ${naam.split(" ")[0]} — ${CONFIG.zaak.contactpersoon} belt u vandaag nog terug. Dan komt het helemaal goed.`);
    }, "Bel mij terug");
  }

  /* ---------- vraag afhandelen ---------- */

  function beantwoord(tekst) {
    const norm = normaliseer(tekst);

    // 1. Vraag met een concrete tijd → live beschikbaarheid checken
    if (checkBeschikbaarheid(norm)) return;

    // 2. Kennisbank
    let beste = null, besteScore = 0;
    CONFIG.kennisbank.forEach((item) => {
      const score = item.trefwoorden.filter((t) => norm.includes(normaliseer(t))).length;
      if (score > besteScore) { beste = item; besteScore = score; }
    });
    if (beste) {
      if (beste.escalatie) { escaleer(beste.antwoord); return; }
      bericht(beste.antwoord);
      return;
    }

    // 3. Reserveringsintentie → knoppenflow
    if (CONFIG.boekIntent.some((t) => norm.includes(t))) { startFlow(); return; }

    // 4. Onbekend → nette escalatie
    escaleer();
  }

  /* ---------- interface ---------- */

  function toonChips() {
    chipsEl.innerHTML = "";
    CONFIG.chips.forEach((vraag) => {
      const chip = document.createElement("button");
      chip.type = "button";
      chip.className = "chat-chip";
      chip.textContent = vraag;
      chip.addEventListener("click", () => {
        bericht(vraag, "gast");
        beantwoord(vraag);
      });
      chipsEl.appendChild(chip);
    });
  }

  function begroet() {
    berichten.innerHTML = "";
    bericht(
      `Goedenavond! Ik ben de digitale gastheer van ${CONFIG.zaak.naam} — ook om 23:00 sta ik voor u klaar. Waarmee kan ik u van dienst zijn? Een tafel reserveren regel ik direct voor u.`
    );
  }

  toggle.addEventListener("click", () => {
    const open = !paneel.classList.contains("open");
    paneel.classList.toggle("open", open);
    toggle.setAttribute("aria-expanded", open);
    toggle.classList.toggle("open", open);
    if (open && !berichten.hasChildNodes()) begroet();
    if (open) scrollOnder();
  });

  document.getElementById("gastheer-sluit").addEventListener("click", () => {
    paneel.classList.remove("open");
    toggle.classList.remove("open");
    toggle.setAttribute("aria-expanded", "false");
  });

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const tekst = invoer.value.trim();
    if (!tekst) return;
    invoer.value = "";
    bericht(tekst, "gast");
    beantwoord(tekst);
  });

  document.addEventListener("demo-reset", () => {
    flow = null;
    begroet();
  });

  toonChips();
})();
