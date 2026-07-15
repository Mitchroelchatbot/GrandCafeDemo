/* ============================================================
   Pagina-logica: menukaart renderen, praktisch blok,
   soepel scrollen en de demo-reset in de footer.
   ============================================================ */

(() => {
  /* Menukaart uit de config renderen — één bron voor site én gastheer */
  const kaartEl = document.getElementById("kaart-inhoud");
  if (kaartEl) {
    kaartEl.innerHTML = Object.values(CONFIG.menu)
      .map(
        (groep) => `
      <div class="kaart-groep">
        <h3>${groep.titel}</h3>
        ${groep.subtitel ? `<p class="kaart-subtitel">${groep.subtitel}</p>` : ""}
        <ul class="kaart-lijst">
          ${groep.items
            .map(
              (item) => `
            <li>
              <div class="gerecht">
                <span class="gerecht-naam">${item.naam}${item.v ? ' <span class="label-v" title="vegetarisch">V</span>' : ""}${item.gv ? ' <span class="label-gv" title="glutenvrij">GV</span>' : ""}</span>
                <span class="gerecht-omschrijving">${item.omschrijving}</span>
              </div>
              <span class="gerecht-prijs">${item.prijs}</span>
            </li>`
            )
            .join("")}
        </ul>
      </div>`
      )
      .join("");
  }

  /* Openingstijden uit de config */
  const tijdenEl = document.getElementById("openingstijden");
  if (tijdenEl) {
    tijdenEl.innerHTML =
      CONFIG.openingstijden
        .map((r) => `<div class="tijden-rij"><span>${r.dagen}</span><span>${r.tijden}</span></div>`)
        .join("") + `<p class="tijden-noot">${CONFIG.keukenInfo}</p>`;
  }

  /* Demo-reset: klein, discreet knopje in de footer.
     Wist alle demo-boekingen en zet de chat terug, zodat elke
     sales-demo vers begint. */
  const resetKnop = document.getElementById("demo-reset");
  if (resetKnop) {
    resetKnop.addEventListener("click", () => {
      BookingSystem.reset();
      const toast = document.getElementById("demo-toast");
      toast.hidden = false;
      toast.classList.add("zichtbaar");
      setTimeout(() => {
        toast.classList.remove("zichtbaar");
        setTimeout(() => (toast.hidden = true), 300);
      }, 2000);
    });
  }
})();
