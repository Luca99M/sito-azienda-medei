/* AZIENDA MEDEI: prodotti e spedizioni.
   "disponibile": false quando un prodotto e' finito. "costo": spedizione, con il punto per i decimali.
   Qui non ci sono prezzi dei prodotti: stanno solo nel preventivo interno. */
window.MEDEI = {
  "mostra_prezzi": false,
  "whatsapp": "393317294483",
  "foglio": {
    "prodotti": "",
    "spedizioni": ""
  },
  "prodotti": [
    {
      "id": "formaggio-fresco",
      "gruppo": "formaggio-fresco",
      "nome": "Formaggio fresco di pecora",
      "nome_en": "Fresh sheep's milk cheese",
      "formato": "",
      "disponibile": true
    },
    {
      "id": "formaggio-stagionato",
      "gruppo": "formaggio-stagionato",
      "nome": "Formaggio stagionato di pecora",
      "nome_en": "Aged sheep's milk cheese",
      "formato": "",
      "disponibile": true
    },
    {
      "id": "olio-025l",
      "gruppo": "olio",
      "nome": "Olio EVO - 100% Moraiolo",
      "nome_en": "EVO Oil - 100% Moraiolo",
      "formato": "0,25 L",
      "disponibile": true
    },
    {
      "id": "olio-05l",
      "gruppo": "olio",
      "nome": "Olio EVO - 100% Moraiolo",
      "nome_en": "EVO Oil - 100% Moraiolo",
      "formato": "0,5 L",
      "disponibile": true
    },
    {
      "id": "olio-075l",
      "gruppo": "olio",
      "nome": "Olio EVO - 100% Moraiolo",
      "nome_en": "EVO Oil - 100% Moraiolo",
      "formato": "0,75 L",
      "disponibile": true
    },
    {
      "id": "olio-1l",
      "gruppo": "olio",
      "nome": "Olio EVO - 100% Moraiolo",
      "nome_en": "EVO Oil - 100% Moraiolo",
      "formato": "1 L",
      "disponibile": true
    },
    {
      "id": "olio-2l",
      "gruppo": "olio",
      "nome": "Olio EVO - 100% Moraiolo",
      "nome_en": "EVO Oil - 100% Moraiolo",
      "formato": "2 L",
      "disponibile": true
    },
    {
      "id": "olio-3l",
      "gruppo": "olio",
      "nome": "Olio EVO - 100% Moraiolo",
      "nome_en": "EVO Oil - 100% Moraiolo",
      "formato": "3 L",
      "disponibile": true
    },
    {
      "id": "olio-5l",
      "gruppo": "olio",
      "nome": "Olio EVO - 100% Moraiolo",
      "nome_en": "EVO Oil - 100% Moraiolo",
      "formato": "5 L",
      "disponibile": true
    },
    {
      "id": "miele-05",
      "gruppo": "miele-05",
      "nome": "Miele 0,5 kg",
      "nome_en": "Honey 0.5 kg",
      "formato": "",
      "disponibile": true
    },
    {
      "id": "miele-1",
      "gruppo": "miele-1",
      "nome": "Miele 1 kg",
      "nome_en": "Honey 1 kg",
      "formato": "",
      "disponibile": true
    },
    {
      "id": "noci",
      "gruppo": "noci",
      "nome": "Noci umbre in guscio",
      "nome_en": "Umbrian walnuts in shell",
      "formato": "",
      "disponibile": true
    },
    {
      "id": "lenticchie",
      "gruppo": "lenticchie",
      "nome": "Lenticchie",
      "nome_en": "Lentils",
      "formato": "",
      "disponibile": true
    }
  ],
  "spedizioni": [
    {
      "id": "ritiro",
      "zona": "Ritiro in sede (Coste di Trevi)",
      "zona_en": "Pick-up at the farm (Coste di Trevi)",
      "costo": 0
    },
    {
      "id": "umbria",
      "zona": "Umbria",
      "zona_en": "Umbria",
      "costo": 7
    },
    {
      "id": "italia",
      "zona": "Italia (Sicilia compresa, Sardegna esclusa)",
      "zona_en": "Italy (incl. Sicily, excl. Sardinia)",
      "costo": 13
    },
    {
      "id": "sardegna",
      "zona": "Sardegna",
      "zona_en": "Sardinia",
      "costo": 16
    },
    {
      "id": "eu1",
      "zona": "Austria, Germania",
      "zona_en": "Austria, Germany",
      "costo": 14
    },
    {
      "id": "eu2",
      "zona": "Belgio, Francia, Paesi Bassi, Polonia, Slovacchia",
      "zona_en": "Belgium, France, Netherlands, Poland, Slovakia",
      "costo": 20
    },
    {
      "id": "eu3",
      "zona": "Portogallo, Danimarca, Spagna, Ungheria",
      "zona_en": "Portugal, Denmark, Spain, Hungary",
      "costo": 24
    },
    {
      "id": "eu4",
      "zona": "Grecia, Svezia, Estonia, Lituania, Lettonia, Croazia",
      "zona_en": "Greece, Sweden, Estonia, Lithuania, Latvia, Croatia",
      "costo": 32
    }
  ]
};
