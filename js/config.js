/* ============================================================
   Grand Café de Demo — centraal configuratie-object
   Eén plek voor alles wat per klant verschilt:
   openingstijden, tijdsloten, capaciteit, menukaart, kennisbank.
   ============================================================ */

const CONFIG = {
  zaak: {
    naam: "Grand Café de Demo",
    tagline: "Sinds altijd het huiskamergevoel van de stad",
    adres: "Demostraat 1, 5611 AB Eindhoven",
    telefoonWeergave: "040 - 123 45 67",
    telefoonLink: "+31401234567",
    contactpersoon: "Willem", // wie belt er terug bij escalatie
  },

  openingstijden: [
    { dagen: "Maandag", tijden: "Gesloten" },
    { dagen: "Dinsdag t/m donderdag", tijden: "12:00 – 01:00" },
    { dagen: "Vrijdag en zaterdag", tijden: "12:00 – 02:00" },
    { dagen: "Zondag", tijden: "12:00 – 01:00" },
  ],
  keukenInfo: "Keuken open tot 21:30 · borrelkaart tot 23:00",

  boeken: {
    dagenVooruit: 14,          // hoeveel dagen vooruit te boeken
    geslotenWeekdagen: [1],    // 0 = zondag, 1 = maandag, ...
    eersteSlot: "17:00",
    laatsteSlot: "21:30",
    slotInterval: 30,          // minuten
    maxCouvertsPerSlot: 40,    // capaciteit per tijdslot
    maxPersonenOnline: 8,      // daarboven: persoonlijk contact
    // Demo-seed: vult 19:00 op de eerstvolgende open dag tot "vol",
    // zodat het showcase-moment ("19:00 zit ik vol") altijd werkt.
    demoSeed: [{ tijd: "19:00", vulTotVol: true }],
  },

  menu: {
    lunch: {
      titel: "Lunch",
      subtitel: "Dagelijks tot 16:00",
      items: [
        { naam: "Uitsmijter Grand Café", omschrijving: "drie eieren, ham en kaas op boerenbrood", prijs: "11,50" },
        { naam: "Rundercarpaccio", omschrijving: "zuurdesem, truffelmayonaise, oude kaas, pijnboompit", prijs: "13,50" },
        { naam: "Tosti brie", omschrijving: "honing en walnoot, op desembrood", prijs: "9,50", v: true },
        { naam: "12-uurtje", omschrijving: "soepje van de dag, rundvleeskroket, sandwich ei", prijs: "14,50" },
        { naam: "Pompoensoep", omschrijving: "crème fraîche en geroosterde pompoenpit", prijs: "8,50", v: true, gv: true },
        { naam: "Salade geitenkaas", omschrijving: "rode biet, hazelnoot, honingdressing", prijs: "13,50", v: true, gv: true },
      ],
    },
    borrel: {
      titel: "Borrel",
      subtitel: "Dagelijks tot 23:00",
      items: [
        { naam: "Bitterballen (8 st.)", omschrijving: "van Brabants rund, met grove mosterd", prijs: "8,50" },
        { naam: "Vlammetjes (8 st.)", omschrijving: "met chilisaus", prijs: "8,00" },
        { naam: "Oude kaas", omschrijving: "blokjes Brabantse boerenkaas, mosterd", prijs: "7,50", v: true, gv: true },
        { naam: "Nacho's uit de oven", omschrijving: "cheddar, crème fraîche, guacamole", prijs: "9,50", v: true },
        { naam: "Olijven van het huis", omschrijving: "gemarineerd met citroen en tijm", prijs: "5,50", v: true, gv: true },
        { naam: "Broodplankje", omschrijving: "aïoli en kruidenboter", prijs: "6,50", v: true },
        { naam: "Borrelplank de Demo", omschrijving: "voor twee, van alles wat", prijs: "19,50" },
      ],
    },
    diner: {
      titel: "Diner",
      subtitel: "Keuken open tot 21:30",
      items: [
        { naam: "Stoofpotje van Brabants rund", omschrijving: "in donker bier, met frites en sla", prijs: "19,50" },
        { naam: "Zalmfilet van de huid", omschrijving: "hollandaise, seizoensgroenten", prijs: "22,50", gv: true },
        { naam: "Grand Café burger", omschrijving: "cheddar, spek, augurk, frites", prijs: "18,50" },
        { naam: "Schnitzel de Demo", omschrijving: "champignonroomsaus, frites", prijs: "18,00" },
        { naam: "Risotto van paddenstoelen", omschrijving: "parmezaan en rucola", prijs: "17,50", v: true, gv: true },
        { naam: "Spareribs", omschrijving: "zoet én pittig gelakt, coleslaw, frites", prijs: "21,50" },
        { naam: "Biefstuk van de haas", omschrijving: "pepersaus of kruidenboter, frites", prijs: "26,50", gv: true },
      ],
    },
    desserts: {
      titel: "Desserts",
      subtitel: "",
      items: [
        { naam: "Dame blanche", omschrijving: "vanille-ijs, warme chocoladesaus, slagroom", prijs: "7,50" },
        { naam: "Appeltaartje", omschrijving: "warm, met kaneelijs en slagroom", prijs: "8,00", v: true },
        { naam: "Crème brûlée", omschrijving: "met een krakend suikerlaagje", prijs: "8,00", v: true, gv: true },
        { naam: "Zoet kaasplankje", omschrijving: "drie kazen, appelstroop, notenbrood", prijs: "12,50" },
      ],
    },
    dranken: {
      titel: "Van de tap",
      subtitel: "",
      items: [
        { naam: "Fluitje", omschrijving: "pils van de tap", prijs: "3,20" },
        { naam: "Vaasje", omschrijving: "pils van de tap", prijs: "3,90" },
        { naam: "Seizoensbier", omschrijving: "vraag naar de wisseltap", prijs: "5,50" },
        { naam: "Huiswijn", omschrijving: "rood, wit of rosé, per glas", prijs: "4,90" },
      ],
    },
  },

  /* --------------------------------------------------------
     Kennisbank van de digitale gastheer.
     Elk item: trefwoorden (genormaliseerd gematcht) + antwoord.
     Antwoorden in warme u-vorm, nooit robotachtig.
     -------------------------------------------------------- */
  kennisbank: [
    {
      id: "glutenvrij",
      trefwoorden: ["glutenvrij", "gluten", "coeliakie"],
      antwoord:
        "Zeker! Van de kaart zijn bijvoorbeeld de pompoensoep, de risotto van paddenstoelen en de biefstuk van de haas glutenvrij. Geeft u het even aan bij uw reservering, dan houdt de keuken er rekening mee.",
    },
    {
      id: "allergenen",
      trefwoorden: ["allergenen", "allergie", "allergisch", "noten", "lactose", "pinda"],
      antwoord:
        "Goed dat u het vraagt. Onze keuken werkt met een allergenenkaart — vraag er gerust naar bij onze mensen, die lopen alles met u door. Eerlijk is eerlijk: kruisbesmetting kunnen we in een echte keuken nooit voor 100% uitsluiten, maar we doen er alles aan om het veilig te houden.",
    },
    {
      id: "hond",
      trefwoorden: ["hond", "honden", "huisdier", "viervoeter"],
      antwoord:
        "Jazeker! Uw hond is aangelijnd van harte welkom op ons terras én binnen aan de bar. De waterbak staat al klaar.",
    },
    {
      id: "voetbal",
      trefwoorden: ["voetbal", "wedstrijd", "eredivisie", "champions league", "oranje", "psv", "match"],
      antwoord:
        "Zeker! Grote wedstrijden — Eredivisie, Champions League en natuurlijk Oranje — zetten we op het scherm in het bargedeelte. Twijfelt u over een specifieke wedstrijd? Belt u even naar 040 - 123 45 67, dan zet Willem hem voor u aan.",
    },
    {
      id: "bier",
      trefwoorden: ["biertje", "bier", "pils", "fluitje", "vaasje", "tap"],
      antwoord:
        "Een fluitje van de tap kost €3,20, een vaasje €3,90. En op de wisseltap staat altijd een mooi seizoensbier (€5,50). Proost alvast!",
    },
    {
      id: "keukentijden",
      trefwoorden: ["keuken", "hoe laat", "eten bestellen", "laatste ronde", "sluit", "open tot"],
      antwoord:
        "De keuken is open tot 21:30. Daarna kunt u tot 23:00 terecht op onze borrelkaart, en de deur blijft open tot 01:00 — op vrijdag en zaterdag tot 02:00.",
    },
    {
      id: "groep",
      trefwoorden: ["groep", "gezelschap", "feest", "borrel organiseren", "verjaardag", "9 personen", "10 personen", "12 personen", "15 personen", "20 personen"],
      escalatie: true,
      antwoord:
        "Vanaf 9 personen maken we er graag iets moois van — dat regelen we liever even persoonlijk. Laat hieronder uw naam en nummer achter, dan denkt Willem vandaag nog met u mee. Of bel direct: 040 - 123 45 67.",
    },
    {
      id: "terras",
      trefwoorden: ["terras", "buiten zitten", "zonnetje", "buiten"],
      antwoord:
        "Jazeker, we hebben een zonneterras aan de voorkant — deels overdekt en verwarmd, dus ook op frisse avonden goed te doen. Eerlijkheidshalve: terrastafels zijn niet te reserveren, vol is vol. Maar er komt altijd weer wat vrij.",
    },
    {
      id: "parkeren",
      trefwoorden: ["parkeren", "parkeergarage", "auto", "fiets", "bereikbaar"],
      antwoord:
        "Parkeergarage De Wal ligt op drie minuutjes lopen, en voor de deur staan fietsenrekken. Let op: op straat is het betaald parkeren tot 21:00, ook na 18:00.",
    },
    {
      id: "pinnen",
      trefwoorden: ["pinnen", "pin", "contant", "betalen", "rekening", "splitsen", "tikkie", "contactloos"],
      antwoord:
        "Helemaal geen punt. Pinnen en contactloos betalen kan overal in de zaak, en de rekening splitsen doen we met liefde — desnoods per gerecht. Zegt u het maar.",
    },
  ],

  /* Voorbeeldvraag-chips boven het chatveld */
  chips: [
    "Is er nog plek vanavond 19:00?",
    "Kan het voetbal aan?",
    "Mag mijn hond mee?",
    "Wat kost een biertje?",
  ],

  /* Trefwoorden die de boekingsflow in de chat starten */
  boekIntent: ["reserveer", "reserveren", "reservering", "tafel", "boeken", "boek", "plek", "plaats", "beschikbaar", "vanavond", "vrij vanavond"],
};
