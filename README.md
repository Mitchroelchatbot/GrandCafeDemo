# Grand Café de Demo — by Mr. Hostly

Demo-website van het Groei-pakket: one-page restaurantsite met eigen boekingsmodule en digitale gastheer. Volledig statisch (HTML/CSS/JS, geen dependencies, geen backend) — open `index.html` of zet de map op elke statische hosting.

## De drie demo-momenten

1. **Boeken in 20 seconden** — sectie "Reserveren" of de knop *Reserveer* in de duimbalk: datum → tijd → personen → naam + 06 → klaar.
2. **De digitale gastheer om 23:00** — goudkleurige knop rechtsonder. Gebruik de chips (bijv. *"Mag mijn hond mee?"*) zodat er niets getypt hoeft te worden.
3. **Nooit meer no-shows** — het bevestigingsscherm toont de automatische SMS/WhatsApp-bevestiging én de herinnering die 3 uur van tevoren uitgaat.

**Showcase-moment:** de chip *"Is er nog plek vanavond 19:00?"* — 19:00 is in de demo bewust volgeboekt, dus de gastheer checkt live de agenda en biedt 19:30 aan. Boekingen via de chat en via de widget tellen op in dezelfde capaciteit: één systeem.

**Demo resetten:** het kleine ↺-knopje linksonder in de footer wist alle proefboekingen en zet de chat terug. Elke sales-demo begint vers.

## Configuratie per klant

Alles wat per zaak verschilt staat in één object: [`js/config.js`](js/config.js) — naam, adres, telefoonnummer, openingstijden, tijdsloten, capaciteit per slot, sluitingsdagen, de volledige menukaart en de kennisbank van de gastheer. De rest van de code hoeft niet aangepast te worden.

Het boekingssysteem (`js/booking.js`, `BookingSystem`) houdt de bezetting in-memory bij en heeft een kleine API (`datums`, `tijdsloten`, `slotVol`, `boek`, `reset`) die later 1-op-1 aan een echte backend te koppelen is.

## Bewust NIET in deze demo (versie 1.1+)

Tafelplattegronden, aanbetalingen/iDEAL, wachtlijsten, accounts, meertaligheid, CMS.
