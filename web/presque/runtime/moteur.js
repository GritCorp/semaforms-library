if(typeof module!=="undefined")globalThis.DONNEES=Object.fromEntries(["pensees","regles","notions"].map(k=>[k,require("fs").readFileSync(__dirname+"/"+k+".txt","utf8")]));
"use strict";
// Presque II. Les prémisses sont des observations ou des hypothèses.
// Les règles déductives et les interprétations contestables restent distinctes.
const lignes = s=>s.split(/\r?\n/).map(x=>x.trim()).filter(x=>x&&!x.startsWith('#'));
const normal = s=>s.toLowerCase().replace(/œ/g,'oe').normalize("NFD").replace(/[\u0300-\u036f]/g,'').replace(/[^a-z]+/g,' ').trim();
const maj = s=>s[0].toUpperCase()+s.slice(1);
const que = s=>(/^[aeiouéèêâhîôu]/.test(s)?"qu’":"que ")+s;
const si = s=>/^il /.test(s)?"s’"+s:"si "+s;
const joint=(...parts)=>parts.map(x=>maj(x)+(/[.?!…]$/.test(x)?"":".")).join(" ").replace(/\bde (?=[aeiouhéèîô])/g,"d’").replace(/\bque (?!oui)(?=[aeiouhéèîô])/g,"qu’");
function veto(raw){
  const termes=lignes(raw).map(s=>[normal(s),s.endsWith('*')]).filter(([s])=>s);
  return t=>{const text=" "+normal(t)+" ";return termes.some(([s,p])=>text.includes(" "+s+(p?"":" ")))};
}
const notions=Object.fromEntries(lignes(DONNEES.notions).map(x=>{let [k,...a]=x.split("|");return [k,a]}));
const rules=lignes(DONNEES.regles).map(x=>x.split(/\s*->\s*/));
const idees=Object.fromEntries(lignes(DONNEES.pensees).map(x=>{let [k,...a]=x.split("|");return [k,a]}));
// Defeasible links. Each speaker assigns credibility independently.
const liens={
 mouvement:["voulu","choix"],son:["appel","reponse"],signe:["adresse","reponse","choix"],
 retour:["memoire","choix"],passage:["veille","temoin"],trace:["reste","temoin","memoire"],
 corps:["veille","libre","pouvoir"],fin:["pouvoir","reste","faute","sait"],
 cause:["avant","auteur","voulu"],voulu:["choix","auteur"],adresse:["reponse","temoin"],
 appel:["reponse","veille"],reponse:["choix","veille"],temoin:["veille","sait","memoire"],reste:["memoire","temoin"],
 memoire:["temoin","veille"],choix:["sait","libre"],avant:["auteur","cause"],auteur:["sait","pouvoir"],
 sait:["libre","faute"],libre:["faute","choix"],veille:["pouvoir","sait"],pouvoir:["faute","choix"],faute:["libre","pouvoir"]
};
const neg=x=>x.startsWith('!')?x.slice(1):'!'+x;
const atom=x=>x.replace(/^!/,'');
const dire=x=>notions[atom(x)][x.startsWith('!')?1:0];
function deduire(faits){
  const base=new Map(faits.map(f=>[f,null]));
  let change=true;
  while(change){
    change=false;
    for(const [a,b] of rules)if(base.has(a)&&!base.has(b)){base.set(b,a);change=true}
  }
  return base
}
class Agent{
  constructor(bias){this.bias=bias;this.positions=new Map();this.memoire=[]}
  noter(x,e){
    this.positions.set(atom(x),{x,e});
    this.memoire.push([x,e]);if(this.memoire.length>48)this.memoire.shift()
  }
  raisonner(faits,proposition){
    const base=deduire(proposition?[...faits,proposition]:faits);
    const conflits=[],suites=[],doutes=[];
    for(const [f,parent] of base){
      const avant=this.positions.get(atom(f));
      if(avant&&avant.x===neg(f))conflits.push({f,avant});
      if(parent&&notions[atom(parent)]&&notions[atom(f)])suites.push({f,parent});
      for(const q of liens[atom(f)]||[])if(!base.has(q)&&!base.has(neg(q)))doutes.push(q)
    }
    return {base,conflits,suites,doutes}
  }
}
class Presque{
 constructor(raw,interdits,random=Math.random){
  this.r=random;this.agents=[new Agent(.68),new Agent(.32)];this.tour=0;this.history=[];this.used=[];this.acts=[];
  this.last=null;this.depth=0;this.pending=null;this.block=0;this.start=this.r()<.5?0:1;
  this.monde=lignes(raw).map(line=>{
   let [nom,verbe,cause,geste,tags]=line.split('|');
   if(!tags||tags.split(' ').some(t=>!liens[t]))throw Error("Vérifier monde.txt");
   return {nom,verbe,cause,geste,tags:tags.split(' '),mot:nom.split(/[ ’]/).pop(),obs:nom+" "+verbe}
  });
  this.filtrer(interdits)
 }
 filtrer(raw){
  this.interdit=veto(raw);
  this.lex=this.monde.filter(e=>!this.interdit([e.nom,e.verbe,e.cause,e.geste].join(' ')));
  if(this.pending&&!this.lex.includes(this.pending.e))this.pending=null;
  if(this.last&&!this.lex.includes(this.last.e))this.last=null
 }
 pick(a){return a[Math.floor(this.r()*a.length)]}
 entendre(text,force=false){
  if(this.pending||(!force&&this.tour<this.block))return false;
  const mots=new Set(normal(text).split(" "));
  let options=this.lex.filter(e=>mots.has(normal(e.mot))&&e!==this.last?.e);
  if(!options.length||(!force&&this.r()>.53))return false;
  this.pending={e:this.pick(options),due:this.tour+2+Math.floor(this.r()*4)};
  return true
 }
 vide(){
  this.pending=null;
  if(this.emprunt){this.last=null;this.emprunt=false}
 }
 copie(){
  const d=Object.assign(Object.create(Presque.prototype),this);
  for(const name of ["history","used","acts"])d[name]=this[name].slice();
  d.agents=this.agents.map(a=>Object.assign(new Agent(a.bias),{positions:new Map(a.positions),memoire:a.memoire.slice()}));
  return d
 }
 next(){
  const p=this.last,side=(this.tour+this.start)%2, moi=this.agents[side],autre=this.agents[1-side];
  const R=a=>this.pick(a),ou=(...a)=>R(a);
  const due=this.pending&&this.tour>=this.pending.due&&(!p?.s.endsWith("?")||this.tour>=this.pending.due+2);
  if(!this.lex.length)return null;
  const fresh=this.lex.filter(e=>!this.used.includes(e.nom));
  let cand=[];
  const add=(act,s,e,x,weight=1,assert=false,emprunt=false)=>{
    if(!s||s.length>176||this.history.includes(normal(s))||this.interdit(s))return;
    if(p&&s.split(/[.?!]/).some(part=>part.trim().length>20&&normal(p.s).includes(normal(part))))weight*=.025;
    if(this.acts.includes(act))weight*=.31;
    if(p&&p.act===act)weight*=.08;
    cand.push({act,s,e,x,weight,assert,emprunt})
  };
  const nouveau=(!p||(this.depth>=10&&!p.s.endsWith("?"))||this.depth>=12||due||p.act==='repos'||
     (this.depth>5&&!p.s.endsWith('?')&&this.r()<(this.depth-5)*.24));
  if(nouveau){
    const pool=fresh.length?fresh:this.lex;
    const proches=p?pool.filter(e=>e.tags.some(t=>p.e.tags.includes(t))):[];
    for(let i=0;i<24&&pool.length;i++){
      const choices=proches.length&&this.r()<.56?proches:pool;
      const e=due?this.pending.e:R(choices.filter(x=>x!==this.pending?.e))||choices[0];
      const intro=ou("hier soir","ce matin","à mon réveil","juste après ton départ","pendant que tu dormais","la dernière fois","à la même heure","juste à cet instant","au milieu de la nuit","pendant ton absence");
      const moment=ou("j’ai demandé de l’aide","je n’attendais plus rien","j’ai dit merci","j’ai pensé à ma mère","j’ai arrêté de compter","je venais de dire ton nom","j’ai posé la question à voix basse","j’ai souhaité que ça s’arrête","je me suis tu"+(side?"":"e"));
      const forme=/pendant des mois|en novembre|de sa mort|au petit matin|à quatre heures|de chaleur|a poussé|au moment du départ|avant le réveil|après minuit/.test(e.obs)?ou(e.obs,e.obs+". Tu te souviens ?",e.obs+". "+maj("j’ai voulu "+e.geste)):ou(e.obs+", "+intro,intro+", "+e.obs,moment+". "+maj(e.obs),e.obs+". "+maj("j’ai eu envie de "+e.geste),e.obs+". "+maj("tu te rappelles ?"));
      add("constat",joint(forme),e,null,1,false,!!due)
    }
  }
  if(p&&(!nouveau||!cand.length)){
    const e=p.e, h=p.x, q=h&&atom(h), prev=q&&notions[q];
    const {base,conflits,suites,doutes}=moi.raisonner(e.tags,h);
    const parole=p.s.endsWith('?');
    const trace=autre.memoire.slice().reverse().find(([x,f])=>q&&atom(x)===q&&f!==e&&!this.interdit(f.nom));
    const adresse=x=>dire(x).replace("ma demande","ta demande").replace("m’a répondu","t’a répondu");
    const direA=x=>dire(x).replace("ma demande","notre demande").replace("m’a répondu","nous a répondu");
    const idee=q&&idees[q], oppose=h&&neg(h);
    const doute=()=>ou("je ne sais pas","j’hésite","je n’en sais rien","ça dépend","je ne sais plus","j’ai un doute");
    const acquiesce=()=>ou("oui","je crois","c’est possible","peut-être","j’en ai peur","parfois, oui","je l’espère");
    const trame=act=>this.acts.slice(-Math.min(this.depth,4)).includes(act);
    for(let i=0;i<5;i++){
      const tag=e.tags.includes("son")&&this.r()<.35?"son":R(e.tags);
      const t=R(liens[tag]);
      const lead=ou("tu crois","tu imagines","tu penses","tu te dis parfois");
      const geste=ou("j’ai eu envie de ","j’ai bien failli ","j’ai essayé de ","tu m’as vu"+(side?"":"e")+" ");
      const gestePhrase=geste+e.geste;
      if(p.act==="constat"||p.act==="geste"){
        const c=ou("c’est "+e.cause,"je dirais "+e.cause,"ça pourrait être "+e.cause,"tu as pensé à ça ? "+maj(e.cause),"il suffit parfois de peu. "+maj(e.cause)+", par exemple");
        if(p.act==="constat")add("cause",joint(c),e,"cause",1.3*(1-moi.bias),true);
        add("question",joint(ou(lead+" "+que(adresse(t))+" ?","pour toi, "+adresse(t)+" ?","et tu en déduis "+que(adresse(t))+" ?",idees[t][0]+" ?")),e,t,.58);
        if(p.act==="constat"&&!p.s.includes(e.geste)&&!p.s.includes("dormais"))add("geste",joint(gestePhrase,ou("je ne sais pas pourquoi","ça m’a surpris"+(side?"":"e"),"ça ne m’était jamais arrivé","comme la dernière fois")),e,null,.19);
      }
      if(p.act==="cause"){
        const choix=R(["choix","voulu","cause","choix","avant"]);
        const suite={choix:"mais pourquoi à cet instant précis ?",voulu:"ça explique comment. Et qui l’a voulu ?",cause:"et la cause de ça, tu la connais ?",avant:"et si on remonte encore, où est-ce qu’on s’arrête ?"};
        add("precision",joint(ou("je sais","d’accord","admettons","oui, bien sûr","je veux bien"),suite[choix]),e,choix,1.3);
        add("question",joint(maj(e.cause)+", oui",ou("et tu en conclus "+que(adresse(neg(t)))+" ?",lead+" quand même "+que(adresse(t))+" ?")),e,t,.47);
        add("geste",joint(ou("alors explique-moi ça","c’est ce que je me disais","je le sais bien"),gestePhrase),e,null,.22)
      }
      if(h){
        const accept=this.r()<(moi.positions.has(q)?(moi.positions.get(q).x===q?.76:.24):moi.bias);
        const answer=accept?q:neg(q);
        const evidence=idee[accept?1:2];
        const oui=ou("je le pense aussi","oui","je le crois","je l’espère","peut-être");
        const non=ou("je ne crois pas","non","je ne pense pas","j’en doute");
        const prefix=(answer===h?oui:non);
        const stance=ou("je pense "+que(dire(answer)),"pour moi, "+dire(answer),"je préfère me dire "+que(dire(answer)),dire(answer),"j’ai toujours l’impression "+que(dire(answer)));
        if(parole){
          const ouverte=p.act==="precision"||p.act==="epreuve"||p.s.toLowerCase().includes(idee[0]);
          const text=ouverte?ou(evidence,joint(doute(),idee[3]),joint(evidence,stance)):ou(stance,joint(prefix,evidence),joint(prefix,stance),joint(prefix,idee[3]));
          add("position",joint(text),e,answer,1.4,true);
          
        }
        if(!parole&&!["experience","cause","rappel"].includes(p.act)){
          add("epreuve",joint(ou("alors, ","mais ","dans ce cas, ","dis-moi, ","")+idee[0]+" ?"),e,h,.77);
          add("objection",joint(ou("attends","j’ai du mal à te suivre","tu vas vite","une seconde"),ou("comment tu sais "+que(adresse(h))+" ?","qu’est-ce qui te fait dire "+que(adresse(h))+" ?","tu as besoin de penser "+que(adresse(h))+" ?")),e,h,.29);
          if(p.assert)add("objection",joint(ou("et tu n’as jamais pensé "+que(direA(oppose))+" ?","même si je te dis "+que(direA(oppose))+" ?")),e,oppose,.24)
        }
        if(["epreuve","objection","confidence"].includes(p.act)){
          add("repos",joint(doute(),ou("c’est peut-être pour ça que je continue à "+prev[2],"je sais seulement ce que j’ai fait. "+maj("j’ai voulu "+e.geste),"tu te souviens ? "+maj(e.obs),"j’aurais aimé pouvoir te dire "+que(dire(neg(h))))),e,h,.42);
          add("confidence",joint(ou("j’ai du mal à le dire","ce que je sais, c’est autre chose","tu veux vraiment savoir ?"),idee[3]),e,h,.65);
        }
        if(trace&&p.assert&&trace[0]===neg(h)){
          add("rappel",joint("et "+trace[1].nom+" ?", "tu me disais le contraire",maj(adresse(trace[0]))),e,trace[0],3.7)
        }
        if(p.act==="rappel"||(conflits.length&&p.assert)){
          const conf=R(conflits);
          const old=conf?conf.avant.x:h;
          add("revision",joint(ou("oui","tu as raison","c’est vrai","je m’en souviens"),ou("j’ai changé d’avis","je n’oserais plus le dire","aujourd’hui, je dirais "+que(dire(neg(old))),"je me contredis, je sais")),e,neg(old),p.act==="rappel"?3:.29,true)
        }
        if(!parole&&p.act!=="rappel"&&p.assert)for(const {f,parent} of suites.filter(z=>z.parent===h)){
          const conclusion=h==="reponse"&&f==="appel"?"on t’a entendu"+(side?"e":""):adresse(f);
          add("deduction",joint(ou(si(adresse(parent))+", alors "+conclusion,"alors "+conclusion,adresse(parent)+" ? "+maj("ça suppose "+que(conclusion)))),e,f,1.36,true);
        }
        if(!parole&&!["experience","rappel","cause"].includes(p.act)){
          const vers=R(liens[q]);
          add("pont",joint(ou(si(adresse(h))+", est-ce "+que(direA(vers))+" ?","ça veut dire "+que(direA(vers))+" ?","et "+lead+" "+que(direA(vers))+" ?")),e,vers,.47);
          if(!trame("experience"))add("experience",joint(ou("on pourrait essayer quelque chose","je voudrais faire un essai","j’ai une idée","il y a un moyen de le savoir"),idee[4]),e,h,.35);
          if(this.depth>=4){
            const voeu=ou("ce soir","après ton départ","la nuit prochaine","cette fois","demain matin","au réveil");
            add("repos",joint(ou("on verra","tu sais ce que je vais faire ?","il se fait tard","laisse-moi un instant","je vais essayer autre chose"),voeu+", je vais "+ou(e.geste,prev[2])),e,h,.086*this.depth)
          }
        }
        if(p.act==="experience")add("repos",joint(ou("d’accord","pas maintenant","oui","attends un peu","j’ai peur du résultat"),ou("mais reste avec moi","essaie d’abord sans moi","on essaiera quand il fera noir","je n’ai aucune envie de savoir","on commence quand tu veux")),e,h,1.8);
      }
    }
  }
  if(!cand.length){
    if(!this.lex.length)return null;
    const e=R(this.lex.filter(f=>!this.history.includes(normal(f.obs))))||R(this.lex);
    if(this.interdit(e.obs)||this.history.includes(normal(e.obs)))return null;
    cand.push({s:joint(e.obs),act:"constat",e,x:null,weight:1})
  }
  let m=this.r()*cand.reduce((n,a)=>n+a.weight,0);
  let sel=cand.find(a=>(m-=a.weight)<=0)||cand[0];
  if(sel.act==="constat"){
    this.depth=0;this.used.push(sel.e.nom);if(this.used.length>24)this.used.shift();
    this.emprunt=sel.emprunt;
    if(this.emprunt){this.pending=null;this.block=this.tour+18}
  }
  if(sel.assert&&sel.x&&!this.emprunt)moi.noter(sel.x,sel.e);
  this.last=sel;this.depth++;this.tour++;
  this.history.push(normal(sel.s));if(this.history.length>260)this.history.shift();
  this.acts.push(sel.act);if(this.acts.length>4)this.acts.shift();
  return {who:"AB"[side],text:sel.s,act:sel.act,topic:sel.x,motif:sel.e.mot,borrowed:sel.emprunt,turn:this.tour}
 }
}
if(typeof module!=="undefined")module.exports={Presque,veto,deduire,normal};
