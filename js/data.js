const STATI={visita:'In visita',attesa:'Non ancora iniziata',aula:'In tappa',finita:'Visita terminata'};
const LABS=[
 {id:'inf',n:'Informatica',d:'Programmazione, reti e progetti web degli studenti.'},
 {id:'fis',n:'Fisica',d:'Esperimenti di meccanica ed elettromagnetismo.'},
 {id:'chi',n:'Chimica',d:'Reazioni, analisi e sicurezza in laboratorio.'},
 {id:'tel',n:'Telecomunicazioni',d:'Reti, segnali e sistemi di comunicazione.'}
];
const FRESH={
 checkin:0,visitors:0,selectedGroup:1,favorites:[],
 groups:[{n:1,s:'visita',lab:'inf',guide:'Guida dimostrativa 1'},{n:2,s:'attesa',lab:'',guide:'Accompagnatore da definire'},{n:3,s:'aula',lab:'fis',guide:'Guida dimostrativa 3'},{n:4,s:'finita',lab:'',guide:'Guida dimostrativa 4'}],
 busy:{inf:true,fis:true},notice:'',visited:[],feedback:[],pass:false
};

// Floor assignments and room counts are examples to be confirmed with the school.
const FLOORS=[
 {id:'p1',name:'Piano 1',classrooms:28,lab:'Informatica'},
 {id:'p2',name:'Piano 2',classrooms:28,lab:'Fisica'},
 {id:'p3',name:'Piano 3',classrooms:28,lab:'Chimica'},
 {id:'p4',name:'Piano 4',classrooms:28,lab:'Telecomunicazioni'}
];

// Fill these values only after the floor plan has been surveyed and georeferenced.
// northBearingDeg is the bearing of the map's upward direction from true north.
// Required fields: anchor {lat, lon}, anchorMap {x, y}, metersPerSvgUnit, northBearingDeg.
const FLOOR_CALIBRATION={
 p1:null,
 p2:null,
 p3:null,
 p4:null
};

const POSITION_ACCURACY_LIMIT_METERS=8;
