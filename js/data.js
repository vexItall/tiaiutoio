const STATI={visita:'In visita',attesa:'Non ancora iniziata',aula:'In aula magna',finita:'Visita terminata'};
const LABS=[
 {id:'inf',n:'Informatica',d:'Programmazione, reti e progetti web degli studenti.',x:20,y:20,w:130,h:80},
 {id:'ele',n:'Elettronica',d:'Circuiti, sensori e Arduino: costruisci un semaforo.',x:160,y:20,w:130,h:80},
 {id:'fis',n:'Fisica',d:'Esperimenti di meccanica ed elettromagnetismo.',x:300,y:20,w:130,h:80},
 {id:'chi',n:'Chimica',d:'Reazioni, analisi e sicurezza in laboratorio.',x:20,y:170,w:130,h:80},
 {id:'rob',n:'Robotica',d:'Robot realizzati dai ragazzi del triennio.',x:160,y:170,w:130,h:80},
 {id:'aula',n:'Aula magna',d:'Presentazione degli indirizzi e incontro con i docenti.',x:300,y:170,w:130,h:80}
];
const FRESH={
 checkin:0,visitors:0,selectedGroup:1,favorites:[],
 groups:[{n:1,s:'visita',lab:'inf',guide:'Giulia (4A)'},{n:2,s:'attesa',lab:'',guide:'Prof. Rossi'},{n:3,s:'aula',lab:'aula',guide:'Marco (5B)'},{n:4,s:'finita',lab:'',guide:'Sara (3C)'}],
 busy:{inf:true,aula:true},notice:'',visited:[],feedback:[],pass:false
};
