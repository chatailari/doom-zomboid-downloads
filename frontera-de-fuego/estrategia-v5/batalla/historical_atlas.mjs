export const HISTORICAL_ATLAS={
  "schema": 1,
  "status": "historical_context_not_georeferenced",
  "reviewed": "2026-12-04",
  "sources": {
    "santiago": "https://www.memoriachilena.gob.cl/602/w3-article-634.html",
    "urban": "https://www.memoriachilena.gob.cl/602/w3-article-808.html",
    "tucapel": "https://www.memoriachilena.gob.cl/602/w3-article-95492.html",
    "mariguenu": "https://www.memoriachilena.gob.cl/602/w3-article-95491.html",
    "arauco": "https://www.memoriachilena.gob.cl/602/w3-article-691.html",
    "mataquito": "https://www.memoriachilena.gob.cl/602/w3-article-95496.html",
    "lautaro": "https://www.memoriachilena.gob.cl/602/w3-article-721.html",
    "textil": "https://www.memoriachilena.gob.cl/602/w3-article-718.html",
    "indumentaria": "https://www.memoriachilena.gob.cl/602/w3-article-95489.html",
    "ejercito": "https://www.memoriachilena.gob.cl/602/w3-article-92258.html",
    "armas": "https://www.museodetalca.gob.cl/colecciones/armas-de-la-conquista-espanola",
    "geo": "https://www.ons.ide.cl/index.php/productos-y-servicios/herramientas/geoportal-de-chile"
  },
  "events": [
    {
      "id": "santiago",
      "title": "Santiago del Nuevo Extremo",
      "date": "1541-09-11",
      "precision": "day",
      "place": "Valle del Mapocho, junto al cerro Huelén",
      "fact": "El asentamiento fundado en febrero de 1541 sufrió un ataque dirigido por Michimalonco.",
      "groups": [
        "Poblaciones indígenas de Chile central",
        "Hueste española y aliados indígenas"
      ],
      "refs": [
        "santiago",
        "urban"
      ],
      "mapStatus": "pending",
      "uncertainty": "Sin plano de la batalla validado; no equiparar automáticamente a las comunidades del centro con las coaliciones reche-mapuche del sur."
    },
    {
      "id": "tucapel",
      "title": "Tucapel",
      "date": "1553-12",
      "precision": "month",
      "place": "Zona de Tucapel, actual provincia de Arauco",
      "fact": "Una alianza reche-mapuche liderada por Lautaro venció a la hueste de Pedro de Valdivia.",
      "groups": [
        "Alianza reche-mapuche",
        "Hueste española y aliados indígenas"
      ],
      "refs": [
        "tucapel",
        "lautaro"
      ],
      "mapStatus": "pending",
      "uncertainty": "La fecha diaria y el perímetro del escenario requieren contrastación adicional; no reutilizar planos posteriores del fuerte como si fueran de 1553."
    },
    {
      "id": "mariguenu",
      "title": "Marigüeñu",
      "date": "1554-02",
      "precision": "month",
      "place": "Al sur de Concepción",
      "fact": "Lautaro obtuvo una nueva victoria frente al contingente de Francisco de Villagra.",
      "groups": [
        "Alianza reche-mapuche",
        "Hueste española y aliados indígenas"
      ],
      "refs": [
        "mariguenu",
        "arauco"
      ],
      "mapStatus": "pending",
      "uncertainty": "La ficha específica da 26 de febrero; otra cronología de Memoria Chilena señala 28. No fijar día sin reconciliar fuentes."
    },
    {
      "id": "mataquito",
      "title": "Mataquito",
      "date": "1557-04",
      "precision": "month",
      "place": "Entorno del río Mataquito, actual Región del Maule",
      "fact": "Lautaro murió durante su campaña hacia Chile central.",
      "groups": [
        "Coalición de Lautaro y apoyos locales variables",
        "Hueste española y aliados indígenas"
      ],
      "refs": [
        "mataquito",
        "lautaro"
      ],
      "mapStatus": "pending",
      "uncertainty": "Memoria Chilena indica 29 de abril en su cronología y cita el 30 en otra ficha; ubicación precisa y forma del campamento no certificadas."
    },
    {
      "id": "curalaba",
      "title": "Curalaba",
      "date": "1598",
      "precision": "year",
      "place": "Sur del Biobío, territorio de la frontera colonial",
      "fact": "La derrota española y muerte del gobernador Martín García Óñez de Loyola precedieron al gran levantamiento de 1598.",
      "groups": [
        "Coaliciones mapuche",
        "Fuerzas españolas y aliados indígenas"
      ],
      "refs": [
        "arauco",
        "ejercito"
      ],
      "mapStatus": "pending",
      "uncertainty": "Día exacto, extensión del escenario y paisaje histórico pendientes de contrastación."
    }
  ],
  "materialCulture": {
    "spanish": {
      "documented": [
        "arcabuz",
        "lanza",
        "espada",
        "protecciones metálicas"
      ],
      "refs": [
        "armas"
      ],
      "limit": "Categorías generales de época; cada modelo debe tener fecha, procedencia y evidencia de uso local. Un ejemplar del siglo XVIII no prueba el equipo de 1553."
    },
    "mapuche": {
      "documented": [
        "tradición textil de origen precolombino"
      ],
      "refs": [
        "textil",
        "indumentaria"
      ],
      "limit": "No extrapolar automáticamente fotografías del siglo XIX, joyería posterior ni prendas modernas al siglo XVI. Armas concretas y vestuario de cada episodio pendientes de fuente específica."
    }
  },
  "geography": {
    "refs": [
      "geo",
      "urban"
    ],
    "rule": "Relieve e hidrografía actuales como base; reconstruir cauces y asentamientos históricos por separado. Sin coordenadas exactas, DEM, licencia y control histórico no se declara mapa real."
  },
  "simulation": {
    "terrain": "fictional_grid",
    "equipment": "generic_placeholder",
    "climate": "unknown",
    "units": "fictional",
    "outcome": "alternative_gameplay",
    "historicalReplay": false
  }
};
