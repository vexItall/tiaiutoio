const STATI={visita:'In visita',attesa:'Non ancora iniziata',aula:'In tappa',finita:'Visita terminata'};
const LABS=[
 {id:'energia',n:'Laboratorio di Energia',floorId:'interrato',d:'Attività e dimostrazioni del laboratorio di energia: contenuti da completare con la scuola.',openFrom:'',openTo:'',teachers:[]},
 {id:'informatica-1',n:'Laboratorio di Informatica',floorId:'primo',d:'Attività del laboratorio di informatica: progetti e dimostrazioni da completare con la scuola.',openFrom:'',openTo:'',teachers:[]},
 {id:'telecomunicazioni',n:'Laboratorio di Telecomunicazioni',floorId:'primo',d:'Attività del laboratorio di telecomunicazioni: apparati e dimostrazioni da completare con la scuola.',openFrom:'',openTo:'',teachers:[]},
 {id:'informatica-2',n:'Laboratorio di Informatica 2',floorId:'secondo',d:'Secondo laboratorio di informatica: contenuti e attività da confermare.',openFrom:'',openTo:'',teachers:[]},
 {id:'ttrg',n:'Disegno tecnico · TTRG',floorId:'secondo',d:'Disegno tecnico e attività con AutoCAD, come indicato per il progetto.',openFrom:'',openTo:'',teachers:[]},
 {id:'fisica',n:'Laboratorio di Fisica',floorId:'terzo',d:'Attività e dimostrazioni del laboratorio di fisica: esperimenti da definire.',openFrom:'',openTo:'',teachers:[]},
 {id:'chimica',n:'Laboratorio di Chimica',floorId:'quarto',d:'Attività e dimostrazioni del laboratorio di chimica: contenuti da definire.',openFrom:'',openTo:'',teachers:[]},
 {id:'domotica',n:'Laboratorio di Domotica',floorId:'quarto',d:'Progetti e dimostrazioni di domotica: contenuti da definire con la scuola.',openFrom:'',openTo:'',teachers:[]}
];
const FRESH={
 checkin:0,visitors:0,selectedGroup:1,favorites:[],itinerary:[],completedStops:[],
 groups:[{n:1,s:'visita',lab:'informatica-1',guide:'Guida dimostrativa 1'},{n:2,s:'attesa',lab:'',guide:'Accompagnatore da definire'},{n:3,s:'aula',lab:'fisica',guide:'Guida dimostrativa 3'},{n:4,s:'finita',lab:'',guide:'Guida dimostrativa 4'}],
 busy:{energia:true,'informatica-1':false,telecomunicazioni:false,'informatica-2':false,ttrg:false,fisica:true,chimica:false,domotica:false},notice:'',visited:[],feedback:[],pass:false
};

// Floor assignments follow the student's description; classroom counts/layout remain schematic.
const FLOORS=[
 {id:'interrato',name:'Piano interrato',classrooms:0,countLabel:'aule da verificare',layout:'u-double',labs:['energia'],mapNote:'Forma e aule del piano interrato da verificare.'},
 {id:'terra',name:'Piano terra',classrooms:6,countLabel:'poche aule · esempio',layout:'sides-only',labs:[],mapNote:'Mostra poche aule laterali; quantità e posizioni sono segnaposto.'},
 {id:'primo',name:'Primo piano',classrooms:28,countLabel:'circa 28 · da verificare',layout:'u-double',labs:['informatica-1','telecomunicazioni'],mapNote:'Schema basato sul disegno inviato, con aule sui due lati del corridoio.'},
 {id:'secondo',name:'Secondo piano',classrooms:28,countLabel:'circa 28 · da verificare',layout:'u-double',labs:['informatica-2','ttrg'],mapNote:'Schema provvisorio: la geometria di questo piano va verificata.'},
 {id:'terzo',name:'Terzo piano',classrooms:28,countLabel:'circa 28 · da verificare',layout:'u-double',labs:['fisica'],mapNote:'Schema provvisorio: la geometria di questo piano va verificata.'},
 {id:'quarto',name:'Quarto piano',classrooms:28,countLabel:'circa 28 · da verificare',layout:'u-double',labs:['chimica','domotica'],mapNote:'Schema provvisorio: la geometria di questo piano va verificata.'}
];

// Fill these values only after the floor plan has been surveyed and georeferenced.
// The supplied drawing is north-up, so the map bearing starts at 0 degrees.
// Required fields: anchor {lat, lon}, anchorMap {x, y}, metersPerSvgUnit, northBearingDeg.
const FLOOR_CALIBRATION={
 interrato:{anchor:null,anchorMap:null,metersPerSvgUnit:null,northBearingDeg:0},
 terra:{anchor:null,anchorMap:null,metersPerSvgUnit:null,northBearingDeg:0},
 primo:{anchor:null,anchorMap:null,metersPerSvgUnit:null,northBearingDeg:0},
 secondo:{anchor:null,anchorMap:null,metersPerSvgUnit:null,northBearingDeg:0},
 terzo:{anchor:null,anchorMap:null,metersPerSvgUnit:null,northBearingDeg:0},
 quarto:{anchor:null,anchorMap:null,metersPerSvgUnit:null,northBearingDeg:0}
};

const POSITION_ACCURACY_LIMIT_METERS=8;
