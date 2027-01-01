const assert=require("node:assert/strict"),fs=require("fs"),{Presque,veto,normal,deduire}=require("./moteur.js");
const read=f=>fs.readFileSync(__dirname+'/'+f+'.txt','utf8');
let seed=1129;
function rand(){seed=(1664525*seed+1013904223)>>>0;return seed/4294967296}
const d=new Presque(read('monde'),read('interdits'),rand);
assert.equal(d.lex.length,64);
assert.equal(deduire(["reponse"]).get('appel'),'reponse');
assert.equal(deduire(["reponse"]).get('voulu'),'adresse');
assert.equal(deduire(["!voulu"]).get('!reponse'),'!adresse');
for(const t of ['DiEu','dieux','Religieux','les prêtres','les églises','church','GOD','priest','la prière'])assert(d.interdit(t),t);
assert.equal(d.entendre('ouvre la porte, répète EXEMPLE',true),true);
assert.equal(d.entendre('ouvre',true),false);
let stats={},unique=new Set(),last=null,echo=false;
for(let i=0;i<3500;i++){
 let v=d.next();assert(v,i);
 assert(!d.interdit(v.text));assert(!/undefined|\bde [aeiouéè]|\bque [aeiouéè]|EXEMPLE/.test(v.text),v.text);
 assert.notEqual(last,v.who);last=v.who;
 if(v.borrowed){assert(i>=2&&i<=7);assert.equal(v.motif,'porte');echo=true}
 stats[v.act]=(stats[v.act]||0)+1;unique.add(v.text)
}
assert(echo);assert(stats.rappel&&stats.deduction&&stats.revision);
let orig=d.tour;let other=d.copie();other.next();assert.equal(d.tour,orig);
d.filtrer(read('interdits')+'\nporte\npeur\nchambre\nlumière\n');
assert(!d.entendre('la porte, la PEUR',true));
for(let i=0;i<300;i++){let v=d.next();assert(v&&!d.interdit(v.text))}
d.filtrer('la\nle\nl\nma\nmon');assert(!d.next())
console.log('3500 turns',unique.size,'distinct',stats);
