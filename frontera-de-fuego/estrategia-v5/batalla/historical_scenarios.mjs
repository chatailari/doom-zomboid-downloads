import {createBattle} from './engine.mjs';
export const HISTORICAL_SCENARIOS=[
  {
    "id": "santiago",
    "land": "Valle del Mapocho · cerro Huelén",
    "source": "https://www.memoriachilena.gob.cl/602/w3-article-94069.html",
    "palette": [
      "#879ba3",
      "#c4ad7c",
      "#9a855f",
      "#5f5036"
    ],
    "kind": "asentamiento inicial y valle",
    "blocks": [
      [
        4,
        2
      ],
      [
        5,
        2
      ],
      [
        4,
        3
      ],
      [
        5,
        3
      ],
      [
        8,
        5
      ],
      [
        9,
        5
      ],
      [
        8,
        6
      ],
      [
        9,
        6
      ]
    ]
  },
  {
    "id": "tucapel",
    "land": "Arauco · entorno de Tucapel",
    "source": "https://www.memoriachilena.gob.cl/602/w3-article-808.html",
    "palette": [
      "#6b8790",
      "#b8bd9b",
      "#526848",
      "#33432e"
    ],
    "kind": "entorno boscoso interpretativo",
    "blocks": [
      [
        4,
        2
      ],
      [
        5,
        2
      ],
      [
        7,
        4
      ],
      [
        7,
        5
      ],
      [
        4,
        7
      ],
      [
        5,
        7
      ],
      [
        10,
        6
      ],
      [
        10,
        7
      ]
    ]
  },
  {
    "id": "mariguenu",
    "land": "Llanura de Marigüeñu · sur de Concepción",
    "source": "https://www.memoriachilena.gob.cl/602/w3-article-95491.html",
    "palette": [
      "#6f8999",
      "#a9b9a5",
      "#738761",
      "#40583b"
    ],
    "kind": "llanura y relieve costero interpretativo",
    "blocks": [
      [
        4,
        2
      ],
      [
        5,
        2
      ],
      [
        6,
        2
      ],
      [
        7,
        2
      ],
      [
        8,
        7
      ],
      [
        9,
        7
      ],
      [
        10,
        7
      ]
    ]
  },
  {
    "id": "mataquito",
    "land": "Valle del río Mataquito · Maule",
    "source": "https://www.memoriachilena.gob.cl/602/w3-article-95496.html",
    "palette": [
      "#879ca7",
      "#d4c1a0",
      "#888459",
      "#504b33"
    ],
    "kind": "entorno fluvial interpretativo",
    "blocks": [
      [
        4,
        4
      ],
      [
        5,
        4
      ],
      [
        6,
        4
      ],
      [
        7,
        4
      ],
      [
        7,
        5
      ],
      [
        7,
        6
      ],
      [
        9,
        7
      ]
    ]
  },
  {
    "id": "curalaba",
    "land": "Frontera al sur del Biobío",
    "source": "https://www.memoriachilena.gob.cl/602/w3-article-92258.html",
    "palette": [
      "#687d89",
      "#9da99a",
      "#526b4b",
      "#2f4136"
    ],
    "kind": "entorno de frontera interpretativo",
    "blocks": [
      [
        3,
        2
      ],
      [
        4,
        2
      ],
      [
        6,
        4
      ],
      [
        6,
        5
      ],
      [
        8,
        6
      ],
      [
        9,
        6
      ],
      [
        5,
        8
      ],
      [
        6,
        8
      ],
      [
        7,
        8
      ]
    ]
  }
];
export function scenarioLabels(id){return id==='santiago'?{mapuche:'Poblaciones indígenas de Chile central',espanol:'Hueste española'}:{mapuche:'Coalición reche-mapuche',espanol:'Fuerzas españolas'};}
export function scenarioBattle(side,id){
 const s=createBattle(side);if(id==='lab'||!id)return s;
 const spec=HISTORICAL_SCENARIOS.find(x=>x.id===id);if(!spec)throw Error('Escenario desconocido');
 const grid=Array.from({length:11},(_,y)=>Array.from({length:14},(_,x)=>x===0||y===0||x===13||y===10?'#':'.'));
 for(const [x,y] of spec.blocks)grid[y][x]='#';
 s.map=grid.map(row=>row.join(''));s.scenario=id;s.palette=spec.palette.slice();
 s.reconstruction='schematic_fictional';return s;
}
export const ASSET_POLICY={
 sources:{spanish:'https://www.museodetalca.gob.cl/colecciones/armas-de-la-conquista-espanola',textiles:'https://www.memoriachilena.gob.cl/602/w3-article-718.html',dress:'https://www.memoriachilena.gob.cl/602/w3-article-95489.html',military:'https://www.memoriachilena.gob.cl/602/w3-article-92258.html'},
 referenceCategories:['arcabuz','lanza','espaldar metálico','tradición textil mapuche'],
 // No category reference establishes an individual object's date or use in an episode.
 admission:'requires_reviewed_object_record', banned:['uniforme militar moderno','fusil de asalto moderno','rascacielos','automóvil','asfalto moderno'],
 approvedAssets:[]
};
export function canUseHistoricalAsset(asset,year,region){
 if(!asset||!Number.isInteger(year)||typeof region!=='string')return false;
 return ASSET_POLICY.approvedAssets.some(x=>x.id===asset.id&&x.sha256===asset.sha256&&x.from<=year&&x.to>=year&&x.regions.includes(region)&&x.review==='approved'&&/^https:\/\//.test(x.source)&&x.license);
}
