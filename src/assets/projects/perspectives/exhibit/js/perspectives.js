(function(){
const P=window.P, PM=window.PM;
const norm=s=>String(s||"").toLowerCase().replace(/\(.*?\)/g,"").replace(/[^a-z0-9]/g,"");

const ledger=Object.fromEntries(PM.ledger.map(r=>[r.id,r]));
const CP={}, UNLINKED=[];
for(const [cid,ps] of Object.entries(PM.convPosters)){ const c=P.conversations.find(c=>c.id===cid);
  for(const pid of ps){ const r=ledger[pid]; if(!r||!c)continue;
    const dd=c.date?Math.abs(Date.parse(r.date)-Date.parse(c.date))/864e5:0;
    if(dd<=7)(CP[cid]=CP[cid]||[]).push(pid); else UNLINKED.push([cid,pid,Math.round(dd)]); } }
const usedPosters=new Set(Object.values(CP).flat());
const Q=P.conversations.map(c=>{
  const posters=(CP[c.id]||[]).filter(id=>ledger[id]&&!ledger[id].sens);
  const pd=(CP[c.id]||[]).map(id=>ledger[id]&&ledger[id].date).filter(Boolean).sort()[0];
  const d=c.date||pd||"";
  return {id:c.id,t:c.title,fmt:c.fmt,d,dBasis:c.date?"catalogue":(pd?"poster":""),city:(c.city||"").replace("?",""),cityQ:/\?/.test(c.city||""),
    st:c.status,terr:c.terr.length?c.terr:["meta"],spec:c.spec,scale:c.scale,pages:[...c.pages],posters,sens:!!c.sens,src:"catalogue"};
});
const TERR_GUESS=[[/music|album|film|fiction|art party|play|storytelling workshop|durga|kalighat|japanese|travelling through stories/i,"make"],
 [/kids|parent|father|sibling|generational/i,"family"],[/yoga|supplement|eat|health|body/i,"body"],[/city|roots|commute|travel/i,"place"],
 [/earn|trading|money|financ/i,"money"],[/side hustle|launch|startup|venture|food business/i,"venture"],[/automation|n8n|\bai\b|social media/i,"tech"],
 [/boundaries at work|career|storytelling in a prof|mid-career|work/i,"work"],[/mindful|pattern|sets you off|emotion|calm|focus/i,"inner"]];
const seen=new Set(Q.map(q=>norm(q.t)+q.d));
let k=0;
for(const r of PM.ledger){
  if(usedPosters.has(r.id))continue;
  const key=norm(r.title)+r.date; if(seen.has(key))continue; seen.add(key);
  const g=TERR_GUESS.find(([re])=>re.test(r.title));
  const fmt=/^squares?:/i.test(r.title)?"Square":r.fmt;
  Q.push({id:"PST-"+String(++k).padStart(3,"0"),t:r.title.replace(/^Squares?:\s*/i,""),fmt,d:r.date,dBasis:"poster",city:r.place==="online"?"online":r.place,cityQ:false,
    st:"published",terr:[g?g[1]:"inner"],terrGuess:true,spec:null,scale:null,pages:[],posters:r.sens?[]:[r.id],sens:!!r.sens,src:"poster"});
}
const head=t=>norm(String(t).split(":")[0]);
Q.forEach(q=>q.lib=[]);
const ALIAS={"lib-01":"CONV-001","lib-07":"CONV-001","lib-10":"CONV-001","lib-06":"CONV-002","lib-14":"CONV-003","lib-15":"CONV-003","lib-18":"CONV-007",
  "lib-71":"CONV-047","pm-007483":"CONV-062","pm-007929":"CONV-070","pm-007917":"CONV-079"};
let kb=0;
for(const r of (window.PL||[])){
  if(ALIAS[r.id]){const m=Q.find(q=>q.id===ALIAS[r.id]); if(m){ if(!r.sens)m.lib.push(r.id); continue; }}
  const near=q=>!q.d||Math.abs(Date.parse(q.d)-Date.parse(r.date))<=7*864e5;
  const m=Q.find(q=>near(q)&&(norm(q.t)===norm(r.title)||head(q.t)===head(r.title)||norm(q.t).startsWith(head(r.title))||norm(r.title).startsWith(head(q.t))&&head(q.t).length>8));
  if(m){ if(!r.sens) m.lib.push(r.id); if(!m.d){m.d=r.date;m.dBasis="poster";} continue; }
  const g=TERR_GUESS.find(([re])=>re.test(r.title));
  Q.push({id:"PLB-"+String(++kb).padStart(3,"0"),t:r.title,fmt:r.fmt,d:r.date,dBasis:"poster",city:r.place,cityQ:false,st:"published",terr:[g?g[1]:"inner"],terrGuess:true,
    spec:null,scale:null,pages:[],posters:[],lib:r.sens?[]:[r.id],sens:!!r.sens,src:"library"});
}
if(window.DP&&window.DP.ev){ let ka=0; const have=new Set(Q.map(q=>norm(q.t))), by={};
  for(const e of window.DP.ev){ if(!["arc","circle"].includes(e.f))continue; if(e.ti.split(/\s+/).length<4)continue;
    if(/screening|movie|board game|reading hour|think & build|live music|music is life/i.test(e.ti))continue;
    const k=norm(e.ti); if(have.has(k))continue; (by[k]=by[k]||[]).push(e); }
  for(const es of Object.values(by)){ const e=es[0];
    Q.push({id:"APP-"+String(++ka).padStart(3,"0"),t:e.ti.replace(/[.\s]+$/,"").replace(/\.\.$/,"…"),fmt:e.f==="arc"?"Arc":"Circle",d:e.d,dBasis:"app",city:"Bangalore",cityQ:false,
      st:"listed",terr:["meta"],terrGuess:true,spec:null,scale:null,pages:[],posters:[],lib:[],sens:false,src:"app",times:es.length}); } }
for(const p of P.pages){ if(!p.conv)continue; const q=Q.find(q=>q.id===p.conv); if(q&&!q.pages.includes(p.n))q.pages.push(p.n); }
Q.forEach(q=>q.pages.sort((a,b)=>a-b));

const camByDate={}; for(const p of P.photos){ if(/^\d{4}-\d\d-\d\d$/.test(p.when)) (camByDate[p.when]=camByDate[p.when]||[]).push({src:"cam",id:p.id,w:p.w,h:p.h}); }
const phoneByDate={}; for(const d of PM.days){ if(/^\d{4}/.test(d.date)) phoneByDate[d.date]=d.photos.map(p=>({src:"phone",id:p.id,w:p.w,h:p.h})); }
const sameDay={}; Q.forEach(q=>{ if(q.d) sameDay[q.d]=(sameDay[q.d]||0)+1; });
Q.forEach(q=>{ q.photos=q.sens?[]:[...(camByDate[q.d]||[]),...(phoneByDate[q.d]||[])]; q.shared=sameDay[q.d]>1; });

const XSPAN={X01:["2025-03-23","2025-03-23"],X02:["2025-03-23","2025-05-31"],X03:["2025-06-07","2025-06-07"],X05:["2025-06-15","2025-10-31"],X06:["2025-07-12","2025-10-31"],
 X07:["2025-09-07","2025-10-15"],X09:["2025-11-10","2026-02-15"],X10:["2025-12-04","2026-01-31"],X11:["2026-01-01","2026-03-15"],X12:["2026-03-28","2026-04-19"],X14:["2026-03-01","2026-04-30"],X15:["2026-03-12","2026-04-11"]};
const PUB=v=>typeof v==="string"?v.replace(/Sphere 2\.0/g,"Spheres"):v; // S8: one public name for Spheres
const X=P.experiments.map(e0=>Object.fromEntries(Object.entries(e0).map(([k,v])=>[k,PUB(v)]))).map(e=>({...e,span:XSPAN[e.id]||null,leads:(e.leads||[]).filter(id=>P.experiments.some(x=>x.id===id))}));
const expFor=q=>{ // which experiment a question belongs to, by format and date (our reading)
  const d=q.d||"";
  if(q.id==="CONV-001")return "X01";
  if(q.fmt==="Square")return "X06"; if(q.fmt==="Triangle")return "X07";
  if(q.fmt==="Sphere"&&d>="2026-03-28"&&d<="2026-04-19")return "X12";
  if(q.fmt==="Sphere"&&d>="2026")return "X15";
  if(q.fmt==="Circle"&&d&&d<"2025-06-01")return "X02";
  if(q.fmt==="Circle"&&d>="2025-06-07"&&d<"2025-06-30")return "X03";
  if(q.fmt==="Circle"&&d>="2025-06-30"&&d<="2025-10-31")return "X05";
  return null;
};
Q.forEach(q=>q.x=expFor(q));

const TPOS={inner:[.10,.16],meaning:[.30,.06],body:[.10,.62],family:[.36,.40],bonds:[.56,.30],meta:[.50,.62],make:[.30,.82],
 money:[.10,.96],work:[.56,.82],"work-bonds":[.74,.56],venture:[.78,.96],place:[.82,.20],tech:[.95,.74],society:[.96,.46]};
const TN=Object.fromEntries(P.territories.map(t=>[t.id,t.name]));
const T=P.territories.map(t=>({...t,pos:TPOS[t.id],n:Q.filter(q=>q.terr[0]===t.id).length}));
const co={}; Q.forEach(q=>{ for(let i=0;i<q.terr.length;i++)for(let j=i+1;j<q.terr.length;j++){const a=[q.terr[i],q.terr[j]].sort().join("|");co[a]=(co[a]||0)+1;} });

const datesOf=f=>Q.filter(q=>q.fmt===f&&q.d).map(q=>q.d);
const fwDates=P.pages.map(p=>{const q=Q.find(q=>q.id===p.conv);return q&&q.d}).filter(Boolean);
const LANES=[
 {g:"formats",id:"Circle",shape:"circle",label:"Circle",note:"8–12 people, one question, a host's room",ticks:datesOf("Circle")},
 {g:"formats",id:"Square",shape:"square",label:"Square",note:"activity-led",ticks:datesOf("Square")},
 {g:"formats",id:"Triangle",shape:"triangle",label:"Triangle",note:"expert-initiated",ticks:datesOf("Triangle")},
 {g:"formats",id:"Sphere",shape:"sphere",label:"Sphere",note:"online",ticks:datesOf("Sphere")},
 {g:"formats",id:"Dots",shape:"dots",label:"Dots",note:"a physical third space · dates uncertain",spans:[["2025-11-10","2026-02-15","used",true]]},
 {g:"formats",id:"Floater",shape:"floater",label:"Floater",note:"a thought floated, waiting for company · dates ≈",spans:[["2025-12-04","2026-02-20","implemented"],["2026-04-10","2026-05-15","proposed"]],marks:[["2026-02-20","dropped"],["2026-04-10","reinstated"]]},
 {g:"roles",id:"Roles",label:"Initiator · Host · Seeker",note:"who brings the question, the room, themselves",spans:[["2025-06-01","2025-07-01","idea"],["2025-07-01","2026-04-30","used"]],marks:[["2025-07-01","external initiators"]]},
 {g:"instruments",id:"Framework",label:"Framework page",note:"a map drawn for each question",ticks:fwDates,spans:[["2026-03-01","2026-04-30","prototype"]],marks:[["2025-09-28","standard sidebar"],["2026-03-15","generated by the AI tool"]]},
 {g:"instruments",id:"Poster",label:"Poster",note:"phone archive only",ticks:PM.ledger.map(r=>r.date)},
 {g:"instruments",id:"Ops",label:"Luma · WhatsApp · workbook",note:"the operating system for ~50 events",spans:[["2025-03-23","2025-12-31","used"]]},
 {g:"software",id:"AppV1",label:"App V1",note:"launch meeting 4 Dec 2025 · use not evidenced",spans:[["2025-12-04","2026-03-01","implemented"]]},
 {g:"software",id:"AITool",label:"AI framework tool",note:"interviews a seeker, drafts map and poster",spans:[["2026-03-01","2026-04-30","prototype"]]},
 {g:"software",id:"Rebuild",label:"The rebuilt app",note:"documented, not shown in use",spans:[["2026-04-10","2026-05-31","proposed"]]},
];
const LINKS=[ // hand-offs between lanes, each with its evidence date
 {from:"Circle",to:"Sphere",d:"2025-10-26",label:"the question goes online",left:true},
 {from:"Framework",to:"Poster",d:"2025-09-28",label:"map and poster share a sidebar"},
 {from:"Dots",to:"Square",d:"2025-11-20",label:"'Squares > Circles' at Dots",approx:true},
 {from:"AITool",to:"Framework",d:"2026-03-15",label:"software draws the map",approx:true,left:true},
 {from:"Floater",to:"AITool",d:"2026-04-15",label:"a floated thought becomes a session (designed)",approx:true,skip:true},
 {from:"Roles",to:"Sphere",d:"2026-03-20",label:"initiator card on each poster",skip:true},
];
const EVENTS=[["2025-06-07","Delhi → Bangalore"],["2025-12-04","App V1"],["2026-03-28","recordings begin"],["2026-05-01","the archive goes quiet"]];

const nt=t=>norm(String(t||"").replace(/&/g," and "));
const qTitles=q=>[q.t,...q.posters.map(id=>ledger[id]&&ledger[id].title)].filter(Boolean).map(nt);
const RC=(window.RC||[]).map(s=>({...s,qs:s.title?Q.filter(q=>qTitles(q).some(t=>t===nt(s.title)||t.startsWith(nt(s.title)))).map(q=>q.id):[]}));
Q.forEach(q=>{ q.recaps=RC.filter(s=>s.qs.includes(q.id)); });
window.X={PUB,Q,X,T,TN,co,LANES,LINKS,EVENTS,camByDate,phoneByDate,norm,UNLINKED,ledger,RC,PD:window.PD||[]};
})();

(function(){
  const X=window.X, S=window.S12||{op:[],tool:[],handNew:[],ph2:[]};
  if(!X||X.__s12)return; X.__s12=true;
  const Q=X.Q, norm=X.norm||(s=>String(s).toLowerCase().replace(/[^a-z0-9]/g,""));
  const HELD=new Set(["conducted","published","scheduled","listed"]);
  const toks=s=>new Set(String(s).toLowerCase().replace(/[’']/g,"").replace(/\(.*?\)/g,"").split(/[^a-z0-9]+/).filter(w=>w.length>2&&!/^(the|and|for|you|your|our|what|how|why|with|are|its)$/.test(w))
    .map(w=>w.replace(/is(e|ing|ed)$/,(m,e)=>"iz"+e).replace(/([^s])s$/,(m,c)=>c)));
  const jac=(a,b)=>{const A=toks(a),B=toks(b); let i=0; A.forEach(w=>{if(B.has(w))i++}); return i/Math.max(1,Math.min(A.size,B.size));};
  const days=(a,b)=>Math.abs((Date.parse(a)-Date.parse(b))/864e5);
  let n=0;
  const dated=q=>q.d&&/^\d{4}-\d\d-\d\d$/.test(q.d), pairs=[];
  S.op.forEach(p=>{const head=p.ti.split(/[:?]/)[0];
    Q.forEach(q=>{ if(q.src==="app")return; const j=jac(q.t,p.ti), dd=dated(q)?days(q.d,p.d):3.5;
      const trunc=q.t.length===20&&norm(p.ti).startsWith(norm(q.t).slice(0,-1))&&dd<=2;   // schedule titles cut at 20 characters
      const short=head.length>5&&jac(q.t,head)>=.99&&dd<=1;
      if(!(norm(q.t)===norm(p.ti)||j>=.75||(head.length>12&&jac(q.t,head)>=.99)||trunc||short))return;
      if(dd>7)return; pairs.push({p,q,dd,j:trunc?1:j,trunc});});});
  pairs.sort((a,b)=>a.dd-b.dd||b.j-a.j);
  const took=new Set(), got=new Map();
  pairs.forEach(c=>{ if(got.has(c.p.id)||took.has(c.q.id))return; got.set(c.p.id,c.q); took.add(c.q.id); if(c.trunc){c.q.t0=c.q.t; c.q.t=c.p.ti;} });
  S.op.forEach(p=>{
    const m=got.get(p.id);
    if(m){ (m.op=m.op||[]).push(p.id); if(!dated(m)){m.d=p.d;m.dBasis="poster";} if(!m.city)m.city="online"; }
    else Q.push({id:"OPQ-"+String(++n).padStart(3,"0"),t:p.ti,fmt:"Sphere",d:p.d,dBasis:"poster",city:"online",cityQ:false,st:"published",
      terr:["meta"],terrGuess:true,spec:null,scale:null,pages:[],posters:[],lib:[],op:[p.id],photos:[],sens:false,src:"online"});
  });
  (S.handNew||[]).forEach(h=>{const q=Q.find(q=>jac(q.t,h.t)>=.75); if(q)(q.fwn=q.fwn||[]).push(h.id);});
  Q.forEach(q=>{ q.op=q.op||[]; q.fwn=q.fwn||[]; q.photos=q.photos||[]; q.st0=q.st; q.occ=HELD.has(q.st)?"held":q.st; });
  X.HELD=HELD;
})();

(function(){
const P=window.P, PM=window.PM, XD=window.X, {Q,X:XP}=XD, FI=window.FI||[], PL=window.PL||[], DI=window.DI||[], DR=window.DR||[], DP=window.DP||{ev:[]}, AF=window.AF||{fw:[]}, AFC=window.AFC||{}, G=window.G||{terr:[],links:[],alts:{},t2:{}}, S12=window.S12||{op:[],tool:[],handNew:[],ph2:[]}, CALLS=window.CALLS||[];
const ROOT=document.querySelector(".pz")||document.body;
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
const esc=s=>String(s??"").replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const A=(ROOT.dataset&&ROOT.dataset.assets)||"assets/";
const T=src=>src.startsWith(A)?A+"t/"+src.slice(A.length):src;
const k2=n=>String(n).padStart(2,"0");
const fwSrc=n=>`${A}frameworks/fw-p${k2(n)}.jpg`, isoSrc=n=>`${A}fwiso/p${k2(n)}.png`,
  phSrc=id=>`${A}photos/${id}.jpg`, ppSrc=id=>`${A}phone/photos/${id}.jpg`, poSrc=id=>`${A}phone/posters/${id}.jpg`, plSrc=id=>`${A}plib/${id}.jpg`,
  vdSrc=id=>`${A}phone/video/${id}.mp4`, vpSrc=id=>`${A}phone/video/${id}.jpg`, diSrc=id=>`${A}dotsill/${id}.jpg`,
  afSrc=k=>`${A}appfw/a${k2(k)}.jpg`, afcSrc=k=>`${A}appfwc12/a${k2(k)}.png`,
  opSrc=id=>`${A}online/${id}.jpg`, twSrc=id=>`${A}toolfw/tw-${id}.jpg`, tiSrc=id=>`${A}toolfw/ti-${id}.png`, p2Src=id=>`${A}phone2/${id}.jpg`, fnSrc=id=>`${A}fwnew/${id}.jpg`, fniSrc=id=>`${A}fwnew/${id}-iso.png`, ocSrc=id=>`${A}calls/${id}.jpg`;
const roomSrc=p=>p.src==="cam"?phSrc(p.id):ppSrc(p.id);
const MO=["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"], MOL=["January","February","March","April","May","June","July","August","September","October","November","December"];
const dshort=d=>{const m=(d||"").match(/^(\d{4})-(\d\d)-(\d\d)/);return m?`${+m[3]} ${MO[+m[2]-1]} ${m[1]}`:"undated"};
const PG=Object.fromEntries(P.pages.map(p=>[p.n,p])), QI=Object.fromEntries(Q.map(q=>[q.id,q])), XI=Object.fromEntries(XP.map(x=>[x.id,x])), FIn=Object.fromEntries(FI.map(f=>[f.n,f]));
const held=q=>(q.occ||(q.st==="conducted"?"held":q.st))==="held";
const STATUS={held:"",cancelled:"cancelled",designed:"a map, no session on record",uncertain:"uncertain"};
const stat=q=>held(q)?"":(STATUS[q.occ||q.st]||"");
const SHAPE={Circle:"circle",Square:"square",Triangle:"triangle",Sphere:"sphere",Arc:"arc",Dash:"dash",Dot:"dots"};
function glyph(shape,fill=true,cls="gl"){
  const f=fill?'fill="currentColor"':'fill="none" stroke="currentColor" stroke-width="1.3"';
  const s={circle:`<circle cx="5" cy="5" r="4.2" ${f}/>`,square:`<rect x=".9" y=".9" width="8.2" height="8.2" ${f}/>`,triangle:`<path d="M5 .5 9.6 9.2H.4Z" ${f} stroke-linejoin="round"/>`,
    sphere:`<circle cx="5" cy="5" r="4.2" fill="none" stroke="currentColor" stroke-width="1.3"/>${fill?'<circle cx="5" cy="5" r="1.8" fill="currentColor"/>':""}`,
    dots:`<circle cx="1.6" cy="5" r="1.5" fill="currentColor"/><circle cx="5" cy="5" r="1.5" fill="currentColor"/><circle cx="8.4" cy="5" r="1.5" fill="currentColor"/>`,
    arc:`<path d="M1 8a4.5 4.5 0 0 1 8 0" fill="none" stroke="currentColor" stroke-width="1.4"/>`,
    dash:`<path d="M1 5h8" stroke="currentColor" stroke-width="1.6"/>`,
    floater:`<circle cx="5" cy="5" r="4" fill="none" stroke="currentColor" stroke-width="1.2" stroke-dasharray="1.6 1.6"/>`}[shape]||`<circle cx="5" cy="5" r="2" ${f}/>`;
  return `<span class="${cls}" aria-hidden="true"><svg viewBox="0 0 10 10">${s}</svg></span>`;
}
const qg=q=>glyph(SHAPE[q.fmt]||"circle",held(q));
const byDate=[...Q].sort((a,b)=>(a.d||"9")<(b.d||"9")?-1:(a.d||"9")>(b.d||"9")?1:0);
const qPosters=q=>[...q.posters.map(id=>({src:poSrc(id),id})),...(q.posters.length?[]:(q.lib||[]).map(id=>({src:plSrc(id),id}))),...(q.op||[]).map(id=>({src:opSrc(id),id}))];
const ALLPOST=(()=>{const seen=new Set(),out=[];
  for(const r of PM.ledger){const k=XD.norm(r.title)+r.date; if(seen.has(k))continue; seen.add(k); out.push({...r,src:poSrc(r.id)});}
  for(const r of PL){const k=XD.norm(r.title)+r.date; if(seen.has(k))continue; seen.add(k); out.push({...r,src:plSrc(r.id)});}
  for(const r of S12.op){const k=XD.norm(r.ti)+r.d; if(seen.has(k))continue; seen.add(k); out.push({id:r.id,title:r.ti,date:r.d,src:opSrc(r.id),online:1});}
  return out.sort((a,b)=>a.date<b.date?-1:1);})();
const qOfPoster=id=>Q.find(q=>q.posters.includes(id)||(q.lib||[]).includes(id)||(q.op||[]).includes(id));
function justify(list,W,h0,gap=6){
  const rows=[]; let cur=[],sum=0;
  for(const it of list){ cur.push(it); sum+=it.ar; if(sum*h0+gap*(cur.length-1)>=W){ rows.push([cur,(W-gap*(cur.length-1))/sum]); cur=[];sum=0; } }
  if(cur.length){ if(rows.length&&sum*h0<W*.5){ const [pr]=rows.pop(); const all=[...pr,...cur], s2=all.reduce((a,b)=>a+b.ar,0); rows.push([all,(W-gap*(all.length-1))/s2]); }
    else rows.push([cur,Math.min(h0,(W-gap*(cur.length-1))/sum)]); }
  return rows.map(([r,h],ri)=>{const full=ri<rows.length-1||r.reduce((a,b)=>a+b.ar,0)*h>=W*.8;return `<div class="jr" style="height:${h.toFixed(1)}px">${r.map(it=>`<figure style="${full?`--f:${it.ar.toFixed(3)}`:`flex:0 0 ${(it.ar*h).toFixed(1)}px`}">${it.html}</figure>`).join("")}</div>`}).join("");
}
const head=(no,id,title,line)=>`<header class="ph"><div><span class="no">${no}</span><h2 id="${id}">${title}</h2></div><p>${line}</p></header>`;

const shortT=t=>{const m=t.match(/^(.{6,}?)\s*[:–—]\s+\S/); return (m?m[1]:t).replace(/\s*\((expert-led|Square\/workshop)\)\s*$/i,"").replace(/\s*\.\.\.$/,"…")};
const NODE={}, PRIM={};
G.terr.forEach((t,ti)=>t.tp.forEach((tp,pi)=>tp.forEach(id=>{const ids=[id,...(G.alts[id]||[])]; NODE[id]={id,ti,pi,ids,qs:ids.map(i=>QI[i]).filter(Boolean)}; ids.forEach(i=>PRIM[i]=id);})));
const prim=id=>PRIM[id]||id;
const nodeHeld=n=>n.qs.some(held);
const nodeArt=n=>{const out=[]; const q=n.qs.find(q=>q.pages.length); if(q)out.push({src:isoSrc(q.pages[0]),iso:1,n:q.pages[0]});
  else{const qf=n.qs.find(q=>q.fwn&&q.fwn.length); if(qf)out.push({src:fniSrc(qf.fwn[0]),iso:1});}
  const qp=n.qs.find(q=>!q.sens&&qPosters(q).length); if(qp)out.push({src:qPosters(qp)[0].src});
  const qr=WH?null:n.qs.find(q=>!q.sens&&q.photos&&q.photos.length); if(qr)out.push({src:M(roomSrc(qr.photos[0]))}); return out;};
const NB={}; G.links.forEach(([a,b,s])=>{(NB[a]=NB[a]||new Map()).set(b,s);(NB[b]=NB[b]||new Map()).set(a,s);});
const SAMEDAY=(()=>{const by={}; Object.values(NODE).forEach(n=>new Set(n.qs.map(q=>q.d).filter(d=>/^\d{4}-\d\d-\d\d$/.test(d))).forEach(d=>(by[d]=by[d]||new Set()).add(n.id)));
  const out={}; Object.values(by).forEach(s=>{if(s.size<2)return; s.forEach(a=>s.forEach(b=>{if(a!==b)(out[a]=out[a]||new Set()).add(b)}));}); return out;})();
const KG={sel:null,t:null,geo:null};
const GD=window.GD||null;
function gdRow(pid){const d=GD.q[pid]; return row("(what was discussed)",`<ol class="traj">${d.ph.map((p,i)=>`<li><span class="mono">${["the start","the middle","the end"][i]||""}</span>${p.map(c=>`<b>${esc(c)}</b>`).join(" · ")}</li>`).join("")}</ol><p class="mono">ideas named in the recording by a model run on our own machine, then checked; no words of the people in the room</p>`);}

function header(){
  if(document.querySelector("header.head"))return;   // inside the portfolio, its own header is already there
  const h=document.createElement("header");h.className="hd";
  h.innerHTML=`<a class="mk" href="https://raghavkohli.xyz/" aria-label="Raghav Kohli, home">र.</a>
  <nav aria-label="Site"><a href="https://raghavkohli.xyz/#work" aria-current="page">(selected work)</a><a href="https://raghavkohli.xyz/#about">(about)</a><a href="https://raghavkohli.xyz/thoughts/">(thoughts)</a><a href="https://raghavkohli.xyz/#contact">(contact)</a></nav>`;
  ROOT.prepend(h);
}
function opening(){
  const cols=G.terr.map((t,ti)=>`<section class="tc" data-t="${ti}" aria-label="${esc(t.w.join(", "))}">
    <button class="th" data-t="${ti}" aria-label="Questions worded around ${esc(t.w.join(", "))}"><span class="no">${k2(ti+1)}</span><span class="nm">${t.w.map(esc).join("<br>")}</span></button>
    ${t.tp.map(tp=>`<div class="tp">${tp.map(id=>{const n=NODE[id], q=n.qs[0], hd=nodeHeld(n), art=nodeArt(n).length, b=G.t2&&G.t2[id]!=null;
      return `<button class="e${hd?"":" o"}${art?" a":""}${b?" b":""}" data-q="${id}" data-n="${id}" aria-label="${esc(q.t)}, ${q.d?dshort(q.d):"undated"}${hd?"":", "+stat(q)}${b?`, also near ${esc(G.terr[G.t2[id]].w.join(", "))}`:""}">${esc(shortT(q.t))}</button>`}).join("")}</div>`).join("")}<button class="tall" data-t="${ti}">(all the questions here)</button></section>`).join("");
  $("#open").innerHTML=`<div class="w og">
    <div class="og-t"><h1>Perspectives</h1><div><p class="l">Conversations among strangers, each around one question that someone cared about: in homes in Delhi and Bangalore, in a house called Dots, and online.</p><p class="mono yr">2025–26</p></div></div>
    <div class="kg" id="kg"><svg class="kg-a" aria-hidden="true"></svg><div class="kg-cols" style="--k:${G.terr.length}">${cols}</div><svg class="kg-o" aria-hidden="true"></svg><div class="pv" aria-hidden="true"></div></div>
    <div class="kg-key"><h2 id="h-I">(i) human curiosity: every question we gathered people around, grouped by its wording</h2>
      <span class="mono"><b class="kk">Question</b>with a poster, map or photograph</span>
      <span class="mono"><svg viewBox="0 0 26 8"><path d="M1 4h24" stroke="#1C1B18" stroke-width=".7"/></svg>worded alike</span>
      <span class="mono"><svg viewBox="0 0 26 8"><path d="M1 4h24" stroke="#1C1B18" stroke-dasharray="2 2.5"/></svg>on the same day</span>
      <span class="mono"><svg viewBox="0 0 26 8"><circle cx="20" cy="4" r="2" fill="#1C1B18"/><path d="M17 4H7" stroke="#1C1B18" stroke-width=".8" stroke-dasharray="1 1.4"/><circle cx="4.6" cy="4" r="1.6" fill="none" stroke="#1C1B18" stroke-width=".7"/></svg>near a second group too</span></div>
    <details class="more" id="index"><summary>(every question, by month)</summary><div id="qfield"></div></details></div>`;
  const kg=$("#kg");
  const enter=e=>{const b=e.target.closest(".e,.th"); if(!b||!kg.contains(b))return; if(b.classList.contains("e"))kgSel(b.dataset.n,null); else kgSel(null,+b.dataset.t);};
  kg.addEventListener("pointerover",enter); kg.addEventListener("focusin",enter);
  kg.addEventListener("pointerleave",()=>kgSel(null,null)); kg.addEventListener("focusout",e=>{if(!kg.contains(e.relatedTarget))kgSel(null,null)});
  kg.addEventListener("click",e=>{const a=e.target.closest(".tall"); if(a){const tc=a.closest(".tc"); tc.classList.add("all"); a.remove(); kgDraw(); return}
    const t=e.target.closest(".th"); if(t){kgSel(null,+t.dataset.t)}});
  document.addEventListener("keydown",e=>{if(e.key==="Escape")kgSel(null,null)});
  index();
}
function kgDraw(){
  const kg=$("#kg"); if(!kg)return; const cols=$(".kg-cols",kg), wide=innerWidth>=1180, W=kg.clientWidth;
  const Ha=wide?Math.round(Math.max(150,Math.min(215,W*.14))):0;
  kg.style.paddingTop=Ha+"px";
  const kr=kg.getBoundingClientRect(), tcs=$$(".tc",kg);
  const geo={W,Ha,wide,t:[],n:{}};
  tcs.forEach((tc,ti)=>{const r=tc.getBoundingClientRect(), x=r.left-kr.left+3, th=$(".th",tc).getBoundingClientRect();
    const g={x,top:th.top-kr.top,y0:th.bottom-kr.top-8,es:[]};
    $$(".e",tc).filter(e=>e.offsetParent).forEach((e,ei)=>{const er=e.getBoundingClientRect(); const y=er.top-kr.top+7.5; g.es.push(e.dataset.n); geo.n[e.dataset.n]={x,y,ti,ei,el:e,top:er.top-kr.top,right:r.right-kr.left};});
    g.y1=g.es.length?Math.max(...g.es.map(id=>geo.n[id].y)):g.y0; geo.t.push(g);});
  const H=kg.scrollHeight; let a="",o="";
  if(wide){
    const sx0=geo.t[0].x, sx1=geo.t[geo.t.length-1].x;
    a+=`<line class="spine" x1="${sx0}" x2="${sx1}" y1="${Ha}" y2="${Ha}"/>`;
    geo.t.forEach(g=>{a+=`<rect class="root" x="${g.x-2.5}" y="${Ha-2.5}" width="5" height="5"/>`;});
    const fan=id=>{const n=geo.n[id]; return n.x+3+Math.min(n.ei,26)*.95;};
    G.links.forEach(([p,q,sim])=>{const A=geo.n[p],B=geo.n[q]; if(!A||!B||A.ti===B.ti)return; const xa=fan(p),xb=fan(q), h=(Ha-18)*Math.pow(Math.abs(xb-xa)/W,.62)*.98+8;
      a+=`<path data-a="${p}" data-b="${q}" data-ta="${A.ti}" data-tb="${B.ti}" style="--o:${(.16+Math.max(0,sim-.5)*1.6).toFixed(2)}" d="M${xa.toFixed(1)} ${Ha}C${xa.toFixed(1)} ${(Ha-h*1.33).toFixed(1)} ${xb.toFixed(1)} ${(Ha-h*1.33).toFixed(1)} ${xb.toFixed(1)} ${Ha}"/>`;});
  }
  geo.t.forEach((g,ti)=>{const top=wide?Ha:g.y0; o+=`<line class="stem" x1="${g.x}" x2="${g.x}" y1="${top}" y2="${g.y1}"/>`;
    G.terr[ti].tp.forEach(tp=>{const ys=tp.filter(id=>geo.n[id]).map(id=>geo.n[id].y); if(ys.length<2)return; o+=`<line class="tpk" x1="${g.x}" x2="${g.x}" y1="${Math.min(...ys)}" y2="${Math.max(...ys)}"/>`;});
    g.es.forEach(id=>{const n=geo.n[id], N=NODE[id]; o+=`<circle class="nd${nodeHeld(N)?"":" o"}${nodeArt(N).length?" a":""}" data-n="${id}" cx="${g.x}" cy="${n.y.toFixed(1)}" r="${nodeArt(N).length?2.6:2}"/>`;});});
  if(G.t2) Object.entries(G.t2).forEach(([id,t2])=>{const n=geo.n[id]; if(!n)return; const dir=-1, x0=geo.t[n.ti]?geo.t[n.ti].x:null; if(x0==null)return;
    const xs=dir>0?x0+3:x0-3, xe=xs+dir*9; o+=`<path class="br" d="M${xs} ${n.y}H${xe}"/><circle class="brc" cx="${xe+dir*1.8}" cy="${n.y}" r="1.6"/>`;});
  const sa=$(".kg-a",kg), so=$(".kg-o",kg);
  [sa,so].forEach(s=>{s.setAttribute("width",W);s.setAttribute("height",H);});
  sa.innerHTML=`<g class="arcs">${a}</g>`; so.innerHTML=`${o}<g class="hl"></g>`;
  KG.geo=geo; kgMark();
}
function kgSel(n,t){ if(KG.sel===n&&KG.t===t)return; KG.sel=n; KG.t=t; kgMark(); }
function kgMark(){
  const kg=$("#kg"), geo=KG.geo; if(!kg||!geo)return; const n0=KG.sel, t0=KG.t, pv=$(".pv",kg);
  const on=n0!=null||t0!=null; kg.classList.toggle("focus",on);
  const nb=new Set(), doc=new Set(), lit=new Set();
  if(n0){ (NB[n0]||new Map()).forEach((s,j)=>nb.add(j)); [...(SAMEDAY[n0]||[])].slice(0,8).forEach(j=>{if(!nb.has(j))doc.add(j)}); }
  if(t0!=null){ G.links.forEach(([a,b])=>{const A=NODE[a],B=NODE[b]; if(!A||!B)return; if(A.ti===t0&&B.ti!==t0){nb.add(b);lit.add(B.ti)} if(B.ti===t0&&A.ti!==t0){nb.add(a);lit.add(A.ti)}}); lit.add(t0); }
  if(n0){ lit.add(NODE[n0].ti); nb.forEach(j=>lit.add(NODE[j].ti)); doc.forEach(j=>lit.add(NODE[j].ti)); }
  const mineT=n0?NODE[n0].ti:t0, mineP=n0?NODE[n0].pi:null;
  $$(".e",kg).forEach(e=>{const id=e.dataset.n, N=NODE[id];
    e.classList.toggle("on",id===n0); e.classList.toggle("nb",nb.has(id)||doc.has(id));
    e.classList.toggle("mine",on&&N.ti===mineT&&(t0!=null||N.pi===mineP));});
  $$(".tc",kg).forEach(tc=>{const ti=+tc.dataset.t; tc.classList.toggle("on",ti===t0); $(".th",tc).classList.toggle("lit",lit.has(ti));});
  $$(".nd",kg).forEach(c=>{const id=c.dataset.n; if(!NODE[id])return; c.classList.toggle("dim",on&&!(id===n0||nb.has(id)||doc.has(id)||(NODE[id].ti===mineT&&(t0!=null||NODE[id].pi===mineP))));});
  $$(".arcs path",kg).forEach(p=>p.classList.toggle("on",t0!=null&&(+p.dataset.ta===t0||+p.dataset.tb===t0)));
  let h="";
  if(n0&&geo.n[n0]){ const A=geo.n[n0];
    const route=(j,cls)=>{const B=geo.n[j]; if(!B)return "";
      if(A.ti===B.ti) return `<path class="${cls}" d="M${A.x} ${A.y}C${A.x-18} ${A.y} ${B.x-18} ${B.y} ${B.x} ${B.y}"/>`;
      if(!geo.wide) return "";
      const Ha=geo.Ha, hh=Math.min(Ha-10,20+Math.abs(B.x-A.x)*.3)*1.33;
      return `<path class="${cls}" d="M${A.x} ${A.y}V${Ha}C${A.x} ${Ha-hh} ${B.x} ${Ha-hh} ${B.x} ${Ha}V${B.y}"/>`;};
    nb.forEach(j=>h+=route(j,"sem")); doc.forEach(j=>h+=route(j,"doc"));
    [n0,...nb].forEach(j=>{const B=geo.n[j]; if(B)h+=`<circle cx="${B.x}" cy="${B.y}" r="2.6"/>`;});
  }
  $(".hl",kg).innerHTML=h;
  if(n0&&geo.wide&&geo.n[n0]){ const N=NODE[n0], q=N.qs[0], A=geo.n[n0], art=nodeArt(N);
    pv.innerHTML=`${art.length?`<div class="im">${art.map(a=>`<img class="${a.iso?"iso":""}" src="${a.src}" alt="">`).join("")}</div>`:""}<b>${esc(q.t)}</b>
      <p class="mono">${N.qs.map(q=>`${q.d?dshort(q.d).toLowerCase():"undated"}${q.city?" · "+esc(q.city.toLowerCase()):""}${stat(q)?" · "+stat(q):""}`).filter((v,i,a)=>a.indexOf(v)===i).slice(0,3).join("<br>")}</p>`;
    pv.classList.add("on");
    const pw=pv.offsetWidth, ph=pv.offsetHeight; let L=A.right+4; if(L+pw>geo.W) L=A.x-pw-14; if(L<0)L=Math.max(0,geo.W-pw);
    let T=A.top-14; T=Math.max(0,Math.min(T,$("#kg").scrollHeight-ph)); pv.style.left=L+"px"; pv.style.top=T+"px";
  } else pv.classList.remove("on");
}
const qbtn=q=>`<button class="q${held(q)?"":" np"}" data-q="${q.id}" aria-label="${esc(q.t)}, ${esc(q.fmt)}, ${q.d?dshort(q.d):"undated"}">${qg(q)}<span>${esc(q.t)}</span></button>`;
function index(){
  const rows=[]; for(let y=2025,m=3;y<2026||m<=5;m++){ if(m>12){m=1;y++} rows.push(`${y}-${k2(m)}`); }
  const by=k=>byDate.filter(q=>(q.d||"").startsWith(k));
  $("#qfield").innerHTML=rows.map(k=>{const it=by(k),[y,m]=k.split("-");return it.length?`<div class="mo"><div class="ml">${MOL[+m-1].toLowerCase()} ${y}</div><div class="mq">${it.map(qbtn).join("")}</div></div>`:""}).join("")
   +`<div class="mo"><div class="ml">undated</div><div class="mq">${byDate.filter(q=>!q.d).map(qbtn).join("")}</div></div>`;
}

const FAM=[
 ["G2","two poles","when a question pulls two ways"],
 ["G3","a range","when the answer is a matter of degree"],
 ["G1","two axes","when two questions cross"],
 ["G6","a sequence","when the question is a path"],
 ["G5","a cycle","when something comes back around"],
 ["G4","rings","when it moves outward from the self"],
 ["G7","tiles","when many parts sit side by side"],
 ["G8","an equation","when parts add up to something"],
 ["G9","a worksheet","when each person fills in their own"]];
const GG={G1:'<rect x="6" y="6" width="32" height="32" fill="none" stroke="currentColor"/><path d="M22 6v32M6 22h32" stroke="currentColor"/>',
 G2:'<circle cx="12" cy="22" r="9" fill="none" stroke="currentColor"/><circle cx="32" cy="22" r="9" fill="none" stroke="currentColor"/>',
 G3:'<path d="M4 22h36" stroke="currentColor"/>'+[4,13,22,31,40].map((x,i)=>`<circle cx="${x}" cy="22" r="${1.4+i*.7}" fill="currentColor"/>`).join(""),
 G4:'<circle cx="22" cy="22" r="17" fill="none" stroke="currentColor"/><circle cx="22" cy="22" r="11" fill="none" stroke="currentColor"/><circle cx="22" cy="22" r="4.5" fill="currentColor"/>',
 G5:'<path d="M22 6a16 16 0 1 1-13.9 8" fill="none" stroke="currentColor"/><path d="M5 10l3.2 4.4 4.6-2.6" fill="none" stroke="currentColor"/>',
 G6:'<rect x="2" y="17" width="10" height="10" fill="none" stroke="currentColor"/><rect x="17" y="17" width="10" height="10" fill="none" stroke="currentColor"/><rect x="32" y="17" width="10" height="10" fill="currentColor"/><path d="M12 22h5M27 22h5" stroke="currentColor"/>',
 G7:'<rect x="5" y="5" width="15" height="15" fill="none" stroke="currentColor"/><rect x="24" y="5" width="15" height="15" fill="currentColor"/><rect x="5" y="24" width="15" height="15" fill="currentColor"/><rect x="24" y="24" width="15" height="15" fill="none" stroke="currentColor"/>',
 G8:'<circle cx="7" cy="22" r="5" fill="none" stroke="currentColor"/><path d="M14 22h4M16 20v4" stroke="currentColor"/><circle cx="25" cy="22" r="5" fill="none" stroke="currentColor"/><path d="M32 20h4M32 24h4" stroke="currentColor"/><circle cx="41" cy="22" r="3" fill="currentColor"/>',
 G9:'<rect x="7" y="4" width="30" height="36" fill="none" stroke="currentColor"/><path d="M12 12h20M12 18h14M12 24h20M12 30h10" stroke="currentColor"/>'};
const TOOL={
  pull:"What's the central tension or polarity in this topic — the two opposing pulls people feel?",
  core:"What's the emotional core — the feeling this conversation needs to honour?",
  p0:["Perspectives and host intro","Initiator Intent","Grounding/Meditation (3-5 mins)","Framework explanation","Ground Rules"],
  depth:["Clichés","Facts","Observations","Hopes","Fears","Failures","Needs"],
  stems:["What's the story behind your relationship with","Share a moment when you felt","Tell me about a time when you","When did you last feel truly","What would you want someone to know about your experience of"],
  pal:["#F4978E","#8CB369","#7EB2DD","#B8B8D1","#F9C74F","#83D0C9","#E8A0BF","#6B7B8C"]};
const PAIR={hand:33,soft:3};
const LEAD={G1:1,G2:2,G3:26,G6:35,G9:5,G8:6,G4:8,G5:9,G7:37}, REPEAT=new Set([38]);
const SUP={G1:["a5","nstory","t008015"],G2:["h30","h46","t001787"],G3:["h3","h31","h50"],G4:["h28","a11","t007926"],G5:["h15","h33","a1"],
  G6:["h16","h40","a13"],G7:["h14","h21","h18"],G8:["h36"],G9:["h7","h10"]};
const DOES={G1:"place a story in a quadrant",G2:"compare two sides of one thing",G3:"find themselves on a scale",G4:"decide how close something sits",
  G5:"enter a process at any point",G6:"pick their stage",G7:"take one part each, a small group to a part",G8:"assemble an idea from its parts",G9:"fill it in, each for themselves"};
let FWC=null;
function fwAll(){
  if(FWC)return FWC;
  const out=[];
  P.pages.filter(p=>!REPEAT.has(p.n)).forEach(p=>{const fi=FIn[p.n]||{w:720,h:540}, q=QI[p.conv];
    out.push({key:"h"+p.n,g:p.g,ar:fi.w/fi.h,src:isoSrc(p.n),full:fwSrc(p.n),t:(q?q.t:p.title)+(p.n===39?" (second layout)":""),d:q&&q.d||"",qid:q&&prim(q.id),by:"hand",how:"a framework page, by hand"});});
  (S12.handNew||[]).forEach(x=>{const q=Q.find(q=>(q.fwn||[]).includes(x.id));
    out.push({key:"n"+x.id,g:x.g,ar:x.w/x.h,src:fniSrc(x.id),full:fnSrc(x.id),t:x.t,d:q&&q.d||"",qid:q&&prim(q.id),by:"hand",how:"a framework page, by hand · the initiator's name is removed"});});
  AF.fw.forEach(a=>{const sz=AFC["a"+k2(a.k)]||[600,500];
    out.push({key:"a"+a.k,g:a.g,ar:sz[0]/sz[1],src:afcSrc(a.k),full:afSrc(a.k),t:a.t,d:a.d,by:"app",how:"drawn with the framework tool, in the Dots app"});});
  (S12.tool||[]).forEach(t=>out.push({key:"t"+t.id,g:t.g,ar:(t.w||4)/(t.h||3),src:tiSrc(t.id),full:twSrc(t.id),t:t.t,d:t.d||"",by:"tool",how:"drawn with the framework tool"}));
  const ord={hand:0,app:1,tool:2};
  out.sort((a,b)=>(a.d||"9")<(b.d||"9")?-1:(a.d||"9")>(b.d||"9")?1:(ord[a.by]-ord[b.by])||(a.key<b.key?-1:1));
  return FWC=out;
}
function plate2(){
  const s=$("#p2");
  s.innerHTML=`<div class="w">${head("(ii)","h-II","Designing human interaction","Every evening followed the same plan. Every question got its own map.")}
    <div class="sec"><p class="lab">(how the maps worked) the shapes a question was given, grouped afterwards · for each, one map drawn large and a few beside it · <b>click</b> to read one · every map, in order of date, is in <a class="lnk2" href="#fmx">(iii) evolution</a></p><div class="atlas" id="fld"></div></div>
    <p class="src">(sources) the framework pages, 2025–26 · maps drawn with the framework tool we built for Dots, 2026 · grouping by shape and what each shape asks of the room are our reading, made afterwards (the visual review of the framework pages) · host names are removed.</p></div>`;
  s.addEventListener("click",e=>{const b=e.target.closest("#fld [data-i]"); if(b)openFieldSeq(+b.dataset.i);});
  fields();
}
function epilogue(){
  let s=$("#make"); if(!s){s=document.createElement("section"); s.id="make"; s.className="pl"; s.setAttribute("aria-labelledby","h-E"); const c=$("#credit"); c?c.before(s):$("main",ROOT).append(s);}
  s.innerHTML=`<div class="w">${head("(epilogue)","h-E","Make a conversation framework","Optional. The way we drew a map for a question, as a sketch you can make here.")}
    <div class="sec fb" id="fb" aria-label="Make a conversation framework"></div></div>`;
  builder();
}
let FLD=[];
function fieldItems(){
  const by=Object.fromEntries(fwAll().map(x=>[x.key,x])), out=[];
  FAM.forEach(([g,name,use])=>{const f={g,name,use};
    [("h"+LEAD[g]),...(SUP[g]||[])].map(k=>by[k]).filter(Boolean).forEach((x,i)=>out.push({...x,f,lead:i===0}));});
  out.forEach((x,i)=>x.i=i); return out;
}
function fields(){
  FLD=fieldItems();
  const fig=(x,cls)=>`<figure class="${cls}"><button data-i="${x.i}" aria-label="${esc(x.t)}${x.d?", "+dshort(x.d):""}: open larger"><img src="${x.lead?x.src:T(x.src)}" alt="" loading="lazy"></button>
    <figcaption><span class="t">${esc(x.t)}</span><span class="m">${x.d?dshort(x.d).toLowerCase():"undated"} · ${x.by==="hand"?"by hand":x.by==="app"?"by the tool, in the app":"by the tool"}</span></figcaption></figure>`;
  $("#fld").innerHTML=FAM.map(([g,name,use])=>{const it=FLD.filter(x=>x.f.g===g), L=it.find(x=>x.lead);
    return `<article class="fam" aria-labelledby="fam-${g}"><header class="fam-h"><svg viewBox="0 0 44 44" aria-hidden="true">${GG[g]}</svg><div><h3 id="fam-${g}">${name}</h3><p>${esc(use)}</p><p class="does">the room is asked to <b>${esc(DOES[g])}</b></p></div></header>
      ${L?fig(L,"fam-lead"):""}<div class="fam-sup">${it.filter(x=>!x.lead).map(x=>fig(x,"fam-s")).join("")}</div></article>`;}).join("")
    +`<a class="fam fam-end" href="#fmx"><span class="lab">(all of them)</span><span class="t">Every map, once, under the month of its question and the place it was drawn for</span><span class="lab">→ (iii) Evolution of Perspectives</span></a>`;
}
function openFieldSeq(i){const g=FLD[i].f.g, items=FLD.filter(x=>x.f.g===g);
  lbSeq(items.map(x=>({src:x.full,cap:`${x.t}${x.d?" · "+dshort(x.d):""} · ${x.how}`,qid:x.qid})),items.indexOf(FLD[i]));}
const FB={step:0,t:"",why:"",a:"",b:"",dims:[],core:"",shape:null,rel:null,ov:{}};
const FBDEMO={t:"Balancing Work and Life",why:"the two keep trading places",a:"work",b:"life",dims:["focus time","work friends","good breaks","people who matter"],core:"ease",shape:"G2"};
const FREL=[["PART","side by side",["G7","G4","G2","G3"]],["OPPOSE","against each other",["G2"]],["ORDER","one after another",["G5","G6","G3","G7","G4","G2"]],["NEST","one inside another",["G4"]],["CROSS","across two questions",["G1","G2"]],["COMPOSE","adding up",["G8"]]];
const FSH=[["G2","two poles"],["G3","a range"],["G1","two axes"],["G6","a sequence"],["G5","a cycle"],["G4","rings"],["G7","tiles"],["G8","an equation"]];
const FSTEP=[
  {k:"t",q:"What would you like to talk about?",ph:"a question, or a few words"},
  {k:"why",q:"Why does it matter to you?",ph:"in a line",opt:1},
  {k:"ab",q:TOOL.pull,opt:1},
  {k:"dims",q:"What are its parts? Name three to five.",ph:"a part, then enter",opt:1},
  {k:"core",q:TOOL.core,ph:"one feeling",opt:1},
  {k:"shape",q:"Which shape holds it?"}];
function fbSuggest(){
  const s=(FB.t+" "+FB.why).toLowerCase(), n=FB.dims.length;
  const R=[[/\b(between|versus|vs\.?|or)\b/,"G2","your question weighs one thing against another"],[/\b(how much|enough|too|more|less|degree)\b/,"G3","it reads as a matter of degree"],
    [/\b(self|inner|identit|famil|parent|friend|relationship|home|belong)/,"G4","it moves outward from the self"],[/\b(begin|beginning|start|launch|path|journey|becom|grow|first|from)\b/,"G6","it reads as a path"],[/\b(again|habit|routine|cycle|daily|every|back)\b/,"G5","something in it comes back around"],
    [/\b(adds? up|sum|equals|recipe|formula|ingredients)\b/,"G8","its parts add up to something"]];
  for(const [re,g,why] of R) if(re.test(s)) return {g,why};
  if(FB.a&&FB.b&&n<=2) return {g:"G2",why:"you named two pulls and few parts"};
  if(n>=5) return {g:"G7",why:"you named many parts that sit side by side"};
  return {g:FB.core?"G4":"G5",why:FB.core?"it has a feeling at its centre":"its parts can follow one another"};
}
function builder(){
  const el=$("#fb"); if(!el)return;
  el.innerHTML=`<div class="fb-g"><div class="fb-q" aria-live="polite"></div><div class="fb-d"><svg class="fb-s" viewBox="0 0 760 540" role="img" aria-label="Your framework, drawn as you answer"></svg><div class="fb-plan"></div></div></div>
    <p class="mono fb-n">a guided version of the framework tool we built for Dots. there, a language model wrote the questions and drew the map; here, simple rules draw it, in your browser. nothing you type is stored or sent.</p>`;
  fbQ(); fbDraw();
  el.addEventListener("input",e=>{const i=e.target.closest("[data-k]"); if(!i)return; const k=i.dataset.k;
    if(k==="dim"){FB.dims[+i.dataset.j]=i.value; } else FB[k]=i.value; fbDraw(); if(FB.step>=6)fbPlan();});
  el.addEventListener("keydown",e=>{const i=e.target.closest("input"); if(!i||e.key!=="Enter")return; e.preventDefault();
    if(i.dataset.k==="newdim"){const v=i.value.trim(); if(v&&FB.dims.length<6){FB.dims.push(v); i.value=""; fbQ(true); fbDraw();} else if(!v) fbNext(); return;}
    fbNext();});
  el.addEventListener("click",e=>{const b=e.target.closest("[data-act]"); if(!b)return; const a=b.dataset.act;
    if(a==="next")fbNext(); else if(a==="demo"){Object.assign(FB,FBDEMO,{dims:[...FBDEMO.dims],ov:{},rel:null,step:6,demo:true}); fbQ(); fbDraw(); fbPlan();} else if(a==="ex"){FB.t=b.dataset.v; fbNext();} else if(a==="rel"){FB.rel=FB.rel===b.dataset.r?null:b.dataset.r; fbQ();}
    else if(a==="shape"){FB.shape=b.dataset.g; FB.ov={}; if(FB.step<6)FB.step=6; fbQ(); fbDraw(); fbPlan();}
    else if(a==="rmdim"){FB.dims.splice(+b.dataset.j,1); fbQ(); fbDraw(); if(FB.step>=6)fbPlan();}
    else if(a==="again"){Object.assign(FB,{step:0,t:"",why:"",a:"",b:"",dims:[],core:"",shape:null,rel:null,ov:{},demo:false}); fbQ(); fbDraw(); $(".fb-plan").innerHTML=""; $(".fb-q input").focus();}
    else if(a==="keep")fbKeep();});
  fbDrag();
}
function fbNext(){ if(FB.step===0&&!FB.t.trim()){ $(".fb-q input").focus(); return; }
  if(FB.step<5){FB.step++; if(FB.step===5&&!FB.shape){FB.shape=null;} fbQ(); fbDraw(); const f=$$(".fb-q .cur input, .fb-q .cur button")[0]; if(f)f.focus({preventScroll:true});} }
function fbQ(keepFocus){
  const q=$(".fb-q"); const rel=FREL.find(r=>r[0]===FB.rel); const sug=FB.step>=5?(rel?{g:rel[2][0]}:fbSuggest()):null;
  const inp=(k,v,ph,extra="")=>`<input data-k="${k}" value="${esc(v)}" placeholder="${esc(ph||"")}" autocomplete="off" spellcheck="false" aria-label="${esc(ph||k)}" ${extra}>`;
  const EX=["Growing Roots in a City of Strangers","Emotional Dependency","Balancing Work and Life","Is forgiveness for them, or for you?"].filter(t=>Q.some(q=>q.t===t)).slice(0,3);
  q.innerHTML=(FB.demo?`<p class="mono fb-demo">(an illustrative example) the question is one of ours; the answers below were written for this page and are not from the record of that evening.</p>`:"")+FSTEP.slice(0,FB.step+1).map((st,i)=>{const cur=i===FB.step; let body="";
    if(st.k==="t") body=inp("t",FB.t,st.ph)+(cur&&!FB.t?`<p class="mono fb-ex">or one of ours: ${EX.map(t=>`<button data-act="ex" data-v="${esc(t)}">${esc(t)}</button>`).join(" · ")}<br>or <button data-act="demo">see an illustrative example, start to finish</button></p>`:"");
    else if(st.k==="why") body=inp("why",FB.why,st.ph);
    else if(st.k==="ab") body=`<div class="fb-ab">${inp("a",FB.a,"one pull")}<span aria-hidden="true">↔</span>${inp("b",FB.b,"the other")}</div>`;
    else if(st.k==="dims") body=`<div class="fb-dims">${FB.dims.map((d,j)=>`<span class="fb-dim" style="--c:${TOOL.pal[j%8]}">${inp("dim",d,"",`data-j="${j}" size="${Math.max(4,d.length)}"`)}<button data-act="rmdim" data-j="${j}" aria-label="Remove ${esc(d)}">×</button></span>`).join("")}${FB.dims.length<6?inp("newdim","",FB.dims.length?"another":st.ph):""}</div>`;
    else if(st.k==="core") body=inp("core",FB.core,st.ph);
    else if(st.k==="shape") body=`<p class="mono fb-rel" role="group" aria-label="How the parts stand to one another">its parts stand ${FREL.map(r=>`<button data-act="rel" data-r="${r[0]}" aria-pressed="${FB.rel===r[0]}" class="${FB.rel===r[0]?"on":""}">${r[1]}</button>`).join(" · ")}</p><div class="fb-sh" role="group" aria-label="Shapes">${FSH.map(([g,n])=>`<button data-act="shape" data-g="${g}" class="${FB.shape===g?"on":""}${sug&&sug.g===g?" sg":""}${rel&&rel[2].includes(g)?" hd":""}" aria-pressed="${FB.shape===g}"><svg viewBox="0 0 44 44" aria-hidden="true">${GG[g]}</svg><span>${n}</span></button>`).join("")}</div>
      ${rel?`<p class="mono fb-why">in the maps we drew, parts that stand ${rel[1]} took ${rel[2].length>1?"these shapes":"this shape"}: ${rel[2].map(g=>FSH.find(f=>f[0]===g)[1]).join(", ")}. our reading of them, made afterwards.</p>`:sug?`<p class="mono fb-why">suggested: ${FSH.find(f=>f[0]===sug.g)[1]}, because ${esc(sug.why)}. any shape will hold it.</p>`:""}`;
    return `<div class="fb-st${cur?" cur":""}"><p class="fb-qq"><span class="no">${k2(i+1)}</span>${esc(st.q)}</p>${body}${cur&&st.k!=="shape"?`<p class="mono fb-go"><button data-act="next">${st.opt&&!(st.k==="ab"?FB.a||FB.b:st.k==="dims"?FB.dims.length:FB[st.k])?"(skip)":"(next) ↵"}</button></p>`:""}</div>`;}).join("")
    +(FB.step>=6?`<p class="mono fb-end"><button data-act="keep">(keep this drawing)</button> <button data-act="again">(begin again)</button><br>drag any part to move it · every answer above can still be changed</p>`:"");
  if(keepFocus){const n=$("[data-k=newdim]",q); if(n)n.focus();}
}
const wrapT=(t,n)=>{const w=String(t).trim().split(/\s+/), L=[]; let c=""; w.forEach(x=>{if((c+" "+x).trim().length>n&&c){L.push(c);c=x}else c=(c+" "+x).trim()}); if(c)L.push(c); return L.slice(0,4);};
function fbLayout(){
  const cx=400, cy=300, n=FB.dims.length, P={}, F=[]; const g=FB.shape;
  const ring=(r,a0=-90)=>FB.dims.forEach((d,i)=>{const a=(a0+i*360/Math.max(1,n))*Math.PI/180; P["d"+i]={x:cx+r*Math.cos(a),y:cy+r*Math.sin(a),r:34};});
  if(!g){ P.t={x:cx,y:cy,r:62}; P.a={x:cx-240,y:cy,r:34}; P.b={x:cx+240,y:cy,r:34}; P.c={x:cx,y:cy+132,r:FB.core?24:0}; ring(185,-90+180/Math.max(1,n));
    if(FB.a||FB.b)F.push(`<path class="h" d="M${cx-206} ${cy}H${cx+206}"/>`); if(FB.why)F.push(`<circle class="h d" cx="${cx}" cy="${cy}" r="96"/>`); }
  else if(g==="G2"){ P.a={x:cx-170,y:cy-6,r:30}; P.b={x:cx+170,y:cy-6,r:30}; P.t={x:cx,y:cy-6,r:0}; P.c={x:cx,y:cy-6,r:FB.core?30:0};
    F.push(`<circle class="big" cx="${cx-95}" cy="${cy}" r="150" fill="${TOOL.pal[0]}"/><circle class="big" cx="${cx+95}" cy="${cy}" r="150" fill="${TOOL.pal[2]}"/>`);
    const G2P=[[-200,-100],[-215,88],[-120,160]]; FB.dims.forEach((d,i)=>{const L=i%2===0, q=G2P[Math.floor(i/2)%3]; P["d"+i]={x:cx+(L?q[0]:-q[0]),y:cy+q[1],r:24};});}
  else if(g==="G3"){ const x0=cx-290,x1=cx+290; P.a={x:x0,y:cy,r:10}; P.b={x:x1,y:cy,r:10}; P.t={x:cx,y:cy-150,r:0}; P.c={x:cx,y:cy-64,r:16};
    F.push(`<path class="k" d="M${x0} ${cy}H${x1}"/>`); FB.dims.forEach((d,i)=>{P["d"+i]={x:x0+(i+1)*(x1-x0)/(n+1),y:cy,r:12+i*5};});}
  else if(g==="G1"){ P.a={x:cx-270,y:cy,r:10}; P.b={x:cx+270,y:cy,r:10}; P.c={x:cx,y:cy-205,r:12}; P.t={x:cx,y:cy+236,r:0};
    F.push(`<path class="k" d="M${cx-250} ${cy}H${cx+250}M${cx} ${cy-190}V${cy+190}"/>`); const Qd=[[-1,-1],[1,-1],[-1,1],[1,1]];
    FB.dims.forEach((d,i)=>{const q=Qd[i%4], k=Math.floor(i/4); P["d"+i]={x:cx+q[0]*125+k*40,y:cy+q[1]*95+k*40,r:30};});}
  else if(g==="G6"){ const x0=cx-300, st=n>1?600/(n-1):0; P.t={x:cx,y:cy-150,r:0}; P.a={x:x0-10,y:cy+120,r:8}; P.b={x:cx+310,y:cy+120,r:8}; P.c={x:cx,y:cy+180,r:0};
    FB.dims.forEach((d,i)=>{P["d"+i]={x:n>1?x0+i*st:cx,y:cy,r:40};});
    if(n>1)F.push(`<path class="k" d="M${x0+44} ${cy}H${x0+(n-1)*st-44}"/>`+FB.dims.slice(1).map((d,i)=>`<path class="k" d="M${x0+(i+1)*st-52} ${cy-6}l8 6-8 6"/>`).join(""));
    F.push(`<path class="k t" d="M${x0-10} ${cy+120}H${cx+310}"/>`);
    if(FB.core)F.push(`<rect class="ul" x="${x0-40}" y="${cy+160}" width="680" height="38" rx="19" fill="${TOOL.pal[6]}"/>`);}
  else if(g==="G5"){ P.t={x:cx,y:cy,r:0}; P.c={x:cx,y:cy,r:FB.core?44:0}; P.a={x:cx-260,y:cy-200,r:8}; P.b={x:cx+260,y:cy+200,r:8}; ring(170);
    F.push(`<circle class="k" cx="${cx}" cy="${cy}" r="170" fill="none"/>`); FB.dims.forEach((d,i)=>{const a=(-90+(i+.5)*360/Math.max(1,n))*Math.PI/180, x=cx+170*Math.cos(a), y=cy+170*Math.sin(a), t=a+Math.PI/2;
      F.push(`<path class="k" d="M${x-7*Math.cos(t)-5*Math.cos(a)} ${y-7*Math.sin(t)-5*Math.sin(a)}L${x} ${y}L${x-7*Math.cos(t)+5*Math.cos(a)} ${y-7*Math.sin(t)+5*Math.sin(a)}"/>`);});
  }
  else if(g==="G4"){ P.c={x:cx,y:cy,r:56}; P.t={x:cx,y:cy-242,r:0}; P.a={x:cx-235,y:cy,r:8}; P.b={x:cx+235,y:cy,r:8};
    F.push(`<circle class="rg" cx="${cx}" cy="${cy}" r="225" fill="${TOOL.pal[3]}"/><circle class="rg" cx="${cx}" cy="${cy}" r="150" fill="${TOOL.pal[3]}"/>`);
    FB.dims.forEach((d,i)=>{const r=i%2?188:118, a=(-60+i*360/Math.max(1,n))*Math.PI/180; P["d"+i]={x:cx+r*Math.cos(a),y:cy+r*Math.sin(a),r:26};});}
  else if(g==="G7"){ const cols=n<=4?2:3, rows=Math.ceil((n+1)/cols), s=Math.min(150,420/rows), x0=cx-cols*s/2, y0=cy-rows*s/2+10;
    P.t={x:cx,y:y0-50,r:0}; P.a={x:x0-30,y:y0+rows*s+28,r:6}; P.b={x:x0+cols*s+30,y:y0+rows*s+28,r:6};
    FB.dims.forEach((d,i)=>{const c=i%cols, r=Math.floor(i/cols); P["d"+i]={x:x0+c*s+s/2,y:y0+r*s+s/2,r:0}; F.push(`<rect class="tl" x="${x0+c*s+3}" y="${y0+r*s+3}" width="${s-6}" height="${s-6}" fill="${TOOL.pal[i%8]}"/>`);});
    const i=n, c=i%cols, r=Math.floor(i/cols); P.c={x:x0+c*s+s/2,y:y0+r*s+s/2,r:0}; if(FB.core)F.push(`<rect class="tl ink" x="${x0+c*s+3}" y="${y0+r*s+3}" width="${s-6}" height="${s-6}"/>`);}
  else if(g==="G8"){ const m=Math.max(1,n), st=Math.min(150,560/(m+1)), x0=cx-(m)*st/2; P.t={x:cx,y:cy-150,r:0}; P.a={x:cx-120,y:cy+150,r:6}; P.b={x:cx+120,y:cy+150,r:6};
    FB.dims.forEach((d,i)=>{P["d"+i]={x:x0+i*st,y:cy,r:Math.min(52,st*.36)}; if(i)F.push(`<path class="k" d="M${x0+i*st-st/2-7} ${cy}h14M${x0+i*st-st/2} ${cy-7}v14"/>`);});
    P.c={x:x0+m*st+20,y:cy,r:FB.core?46:20}; F.push(`<path class="k" d="M${x0+m*st-st/2+2} ${cy-5}h16M${x0+m*st-st/2+2} ${cy+5}h16"/>`);}
  Object.keys(P).forEach(k=>{const o=FB.ov[(g||"_")+k]; if(o){P[k].x+=o[0];P[k].y+=o[1];}});
  return {P,F};
}
function fbDraw(){
  const sv=$(".fb-s"); if(!sv)return; const {P,F}=fbLayout(); const g=FB.shape;
  let fr=sv.querySelector(".fr0"); if(!fr){ sv.innerHTML=`<g class="fr0"></g><g class="nodes"></g><g class="ttl"></g>`; fr=sv.querySelector(".fr0"); }
  fr.innerHTML=F.join(""); fr.classList.remove("in"); void fr.getBBox; requestAnimationFrame(()=>fr.classList.add("in"));
  const N=sv.querySelector(".nodes");
  const want=[];
  const tt=FB.t.trim();
  sv.classList.toggle("empty",!tt);
  if(!tt) fr.innerHTML=`<circle class="h" cx="400" cy="300" r="58"/><circle class="h d" cx="400" cy="300" r="170"/><text class="tw" x="400" y="304" text-anchor="middle" style="font-size:${11*Math.min(2,Math.max(1,9.5/(11.5*((sv.getBoundingClientRect().width||760)/760))))}px">your question</text>`;
  if(tt&&!g) want.push({k:"t",lab:tt,cls:"nt",fill:"#fff",max:14,big:1});
  if(FB.core.trim()) want.push({k:"c",lab:FB.core.trim(),cls:"nc",fill:g==="G7"?"none":TOOL.pal[6],max:12});
  if(FB.a.trim()) want.push({k:"a",lab:FB.a.trim(),cls:"np",fill:"#1C1B18",max:14});
  if(FB.b.trim()) want.push({k:"b",lab:FB.b.trim(),cls:"np",fill:"#1C1B18",max:14});
  FB.dims.forEach((d,i)=>{if(d&&d.trim())want.push({k:"d"+i,lab:d.trim(),cls:"nd",fill:TOOL.pal[i%8],max:12});});
  const keep=new Set(want.map(w=>w.k));
  $$("g.n",N).forEach(n=>{if(!keep.has(n.dataset.k)){n.classList.add("out"); setTimeout(()=>n.remove(),300);}});
  const sc=(sv.getBoundingClientRect().width||760)/760, m=Math.min(2,Math.max(1,9.5/(11.5*sc)));
  const near=k=>{const a=P[k]; let d=1e9; want.forEach(o=>{const b=P[o.k==="t"?"t":o.k]; if(o.k!==k&&b&&b.r>0)d=Math.min(d,Math.hypot(a.x-b.x,a.y-b.y));}); return d;};
  want.forEach(w=>{const p=P[w.k==="t"?"t":w.k]||{x:400,y:300,r:20}; let n=N.querySelector(`g.n[data-k="${w.k}"]:not(.out)`);
    if(!n){n=document.createElementNS("http://www.w3.org/2000/svg","g"); n.setAttribute("class","n new "+w.cls); n.dataset.k=w.k; n.style.transform=`translate(${p.x}px,${p.y}px) scale(.2)`; N.append(n); requestAnimationFrame(()=>requestAnimationFrame(()=>n.classList.remove("new")));}
    const pole=w.k==="a"||w.k==="b", lines=wrapT(w.lab,m>1?Math.max(7,Math.round(w.max*1.25/m)):w.max);
    let fs=(w.big?(g?22:15):pole?12:11.5)*m;
    let under=false;
    if(!pole&&p.r>0){const L=Math.max(...lines.map(l=>l.length)), half=f=>Math.max(L*f*.29,lines.length*f*.62)+5, r0=p.r, f0=fs;
      const cap=Math.max(p.r,Math.min(p.r*1.25*m,near(w.k==="t"?"t":w.k)/2-4));
      if(half(fs)>p.r)p.r=Math.min(cap,half(fs)); while(fs>8*Math.min(m,1.3)&&half(fs)>p.r)fs-=.5;
      if(m>1&&fs*sc<8.5){under=true; p.r=r0; fs=Math.max(f0*.85,8.6/sc);}}
    const lh=fs*1.18;
    const up=under&&p.y<260&&p.y>150;
    const ty=up?-p.r-fs*.45-(lines.length-1)*lh:(pole||under)?p.r+fs*(pole?1.33:1.05):(-(lines.length-1)*lh/2+fs*.35), anchor="middle", halo=under?";paint-order:stroke;stroke:#FAFAF8;stroke-width:3px;stroke-linejoin:round":"";
    n.innerHTML=`<circle r="${p.r}" fill="${w.fill}" ${w.k==="t"&&!g?'stroke="#1C1B18" stroke-width=".8"':""}/>${lines.map((l,i)=>`<text x="0" y="${(ty+i*lh).toFixed(1)}" text-anchor="${anchor}" style="font-size:${fs}px${halo}">${esc(l)}</text>`).join("")}`;
    n.style.transform=`translate(${p.x.toFixed(1)}px,${p.y.toFixed(1)}px)`;});
  const tl=sv.querySelector(".ttl"); const tn=Math.round(46/m); tl.innerHTML=g&&tt?`<text class="tb" x="24" y="${30+4*m}" style="font-size:${17*Math.min(m,1.6)}px">${esc(wrapT(tt,tn)[0])}${wrapT(tt,tn).length>1?"…":""}</text>${FB.why?`<text class="tw" x="24" y="${50+12*m}" style="font-size:${11*m}px">${esc(FB.why.slice(0,Math.round(80/m)))}</text>`:""}`:"";
  sv.classList.toggle("shaped",!!g);
}
function fbPlan(){
  const el=$(".fb-plan"); if(!el||!FB.shape){if(el)el.innerHTML="";return}
  const dims=FB.dims.filter(d=>d&&d.trim()).slice(0,3), tp=FB.t.trim();
  const chip=v=>`<b>${esc(v)}</b>`;
  const lad=(a,b)=>`<svg class="lad" viewBox="0 0 70 8" aria-label="depth ${a} to ${b} of 7">${TOOL.depth.map((d,i)=>`<rect x="${i*10}" y="1" width="8" height="6" ${i+1>=a&&i+1<=b?'fill="#1C1B18"':'fill="none" stroke="#9C9A90" stroke-width=".6"'}/>`).join("")}</svg>`;
  el.innerHTML=`<ol class="pl">
    <li><p class="k">phase 0 · 15 min</p><p>${TOOL.p0.map(a=>a==="Initiator Intent"&&FB.why.trim()?`${esc(a)}: ${chip(FB.why.trim())}`:esc(a)).join(" · ")}</p></li>
    <li><p class="k">phase 1 · together ${lad(1,3)}</p><p>${esc(TOOL.stems[0])}… ${chip(tp)}</p><span class="dl">${TOOL.depth.slice(0,3).join(" · ").toLowerCase()}</span></li>
    <li><p class="k">phase 2 · in pairs and threes ${lad(5,7)}</p>${(dims.length?dims:[FB.a||tp]).map((d,i)=>`<p>${esc(TOOL.stems[1+i%4])}… ${chip(d)}</p>`).join("")}<span class="dl">${TOOL.depth.slice(4,7).join(" · ").toLowerCase()}</span></li>
    <li><p class="k">phase 3 · together again ${lad(3,5)}</p><p>a minute of silence. ${esc(TOOL.stems[4])}… ${chip(FB.core.trim()||tp)}</p><span class="dl">${TOOL.depth.slice(2,5).join(" · ").toLowerCase()}</span></li></ol>`;
}
function fbDrag(){
  const sv=$(".fb-s"); let d=null;
  const pt=e=>{const r=sv.getBoundingClientRect(); return [(e.clientX-r.left)*760/r.width,(e.clientY-r.top)*540/r.height];};
  sv.addEventListener("pointerdown",e=>{const n=e.target.closest("g.n"); if(!n||!FB.shape)return; const k=(FB.shape)+n.dataset.k, o=FB.ov[k]||[0,0]; d={k,o,p:pt(e)}; sv.setPointerCapture(e.pointerId); n.classList.add("drag"); e.preventDefault();});
  sv.addEventListener("pointermove",e=>{if(!d)return; const p=pt(e); FB.ov[d.k]=[d.o[0]+p[0]-d.p[0],d.o[1]+p[1]-d.p[1]]; fbDraw();});
  const up=()=>{if(!d)return; d=null; $$("g.n.drag",sv).forEach(n=>n.classList.remove("drag"));}; sv.addEventListener("pointerup",up); sv.addEventListener("pointercancel",up);
}
function fbKeep(){
  const sv=$(".fb-s").cloneNode(true); sv.setAttribute("xmlns","http://www.w3.org/2000/svg"); sv.setAttribute("width","1520"); sv.setAttribute("height","1080");
  sv.insertAdjacentHTML("afterbegin",`<style>text{font-family:Inter Tight,Helvetica,Arial,sans-serif;fill:#1C1B18}.tw{font-family:IBM Plex Mono,monospace;font-size:11px;fill:#6E6C63}.tb{font-size:18px;font-weight:500}.k,.h{fill:none;stroke:#1C1B18;stroke-width:1}.h{stroke-dasharray:2 3;stroke-width:.7}.big,.rg{fill-opacity:.35;stroke:none}.tl{fill-opacity:.8}.ul{fill-opacity:.45}.ink{fill:#1C1B18}.np text{font-family:IBM Plex Mono,monospace}</style><rect width="760" height="540" fill="#FAFAF8"/>`);
  const url=URL.createObjectURL(new Blob([sv.outerHTML],{type:"image/svg+xml"})); const a=document.createElement("a"); a.href=url; a.download="perspectives-framework.svg"; a.click(); setTimeout(()=>URL.revokeObjectURL(url),2000);
}
function openTW(id){const t=(S12.tool||[]).find(x=>x.id===id); if(t) lightbox(twSrc(id),`${t.t} · drawn by software: the framework tool on its own${t.d?`, ${dshort(t.d)}`:", spring 2026 (undated)"}: the plan on the left, the question's own drawing on the right`);}
function openAF(k){const a=AF.fw.find(f=>f.k===k); if(a) lightbox(afSrc(k),`${a.t} · drawn by software in the Dots app, ${dshort(a.d)}: the plan on the left, the question's own drawing on the right`);}

const T0="2025-03-08", T1="2026-05-12";
const WT={"2025-11":1.5,"2025-12":1.5,"2026-01":2.1,"2026-02":2.1,"2026-03":1.9,"2026-04":2,"2026-05":.45};
const PH=[
 {id:"delhi",a:"2025-03-08",b:"2025-06-06",place:"Delhi",what:"circles in living rooms"},
 {id:"blr",a:"2025-06-07",b:"2025-11-09",place:"Bangalore",what:"circles in other people's homes · squares · spheres"},
 {id:"dots",a:"2025-11-10",b:"2026-03-15",place:"Dots",what:"a house of our own, then a second; a daily programme"},
 {id:"sph",a:"2026-03-16",b:"2026-05-12",place:"Online",what:"spheres, and a tool that drafts the map"}];
const inPh=(d,ph)=>d&&d>=ph.a&&d<=ph.b;
const XN={
 X01:{a:{t:"po",id:"lib-01"},why:"Can a conversation about conversation be made on purpose?",then:"A Circle every week."},
 X02:{a:{t:"fw",n:5},why:"Can one structure hold any subject?",saw:"A new map each time; the same four phases.",then:"Phases printed on every map."},
 X03:{a:{t:"ph",re:/^Circle 12:/},why:"Where are the people who want this most?",then:"Circles in Bangalore homes until October."},
 X05:{a:{t:"img",src:"fwparts/p31-script.jpg"},why:"Can someone else run a Circle?",saw:"Many more questions; the structure often unused.",then:"Lighten the facilitator's work."},
 X06:{a:{t:"ph",re:/^Square/},why:"What if the activity is the reason to come?",saw:"At Dots, the app's programme leaned on Squares and Arcs.",then:"‘Squares > Circles’."},
 X07:{a:{t:"po",id:"lib-60"},why:"Can an expert lead a peer conversation?",then:"Expert-led Spheres."},
 X09:{a:{t:"ph",re:/^Dots/},why:"Can a place become a home for this?",saw:"A daily programme from January to March, set in the app.",then:"A place for specific events."},
 X10:{a:{t:"none"},why:"Can booking move off WhatsApp?",saw:"From January, the house's programme was created in the app.",then:"Rebuilt."},
 X11:{a:{t:"none"},why:"Can a topic gather its own people?",saw:"Floated topics were collected in the app.",then:"Back in the rebuilt app."},
 X12:{a:{t:"none"},why:"Can a simpler online format bring its own initiators?",saw:"Demand improved once Spheres were free.",then:"Expert-led Spheres."},
 X14:{a:{t:"af",k:3},why:"Can a tool design the conversation?",saw:"It asks three questions, keeps the plan fixed, and drafts the map.",then:"Top of the March 2026 plan."},
 X15:{a:{t:"none"},why:"How fast could this grow in a month?",saw:"The tracker stayed empty."}};
const SYS=[
 {id:"ops",label:"luma · whatsapp · a workbook",a:"2025-03-23",b:"2025-12-31",cls:"used"},
 {id:"fw",label:"framework pages, drawn by hand",a:"2025-03-23",b:"2026-02-28",cls:"used"},
 {id:"app",label:"the Dots app: a day, its sessions, a QR code at the door",a:"2025-12-04",b:"2026-03-14",cls:"used",s:true,ticks:()=>DP.ev.map(e=>e.d)},
 {id:"tool",label:"the framework tool, inside the app",a:"2026-02-23",b:"2026-04-30",cls:"used",s:true},
 {id:"re",label:"the rebuilt app (documented, not shown in use)",a:"2026-04-10",b:"2026-05-12",cls:"proposed"}];
const FCOL={circle:"#1C1B18",arc:"#C4166F",square:"#E58CB4",dot:"#8E8C83",dash:"#3B3A34",triangle:"#1C1B18",sphere:"#5F5E55"};
function scale(W){
  const segs=[]; let d=new Date(T0+"T00:00:00Z"), end=new Date(T1+"T00:00:00Z");
  while(d<end){const k=d.toISOString().slice(0,7), nx=new Date(Date.UTC(d.getUTCFullYear(),d.getUTCMonth()+1,1)), e=nx<end?nx:end, days=(e-d)/864e5; segs.push({k,a:+d,days,w:WT[k]||1}); d=e;}
  const tot=segs.reduce((s,g)=>s+g.days*g.w,0), k=W/tot; let acc=0; segs.forEach(g=>{g.x=acc; acc+=g.days*g.w*k; g.px=g.w*k;});
  const x=ds=>{const t=Date.parse(ds+(ds.length===10?"T12:00:00Z":"")); if(isNaN(t))return null; let g=segs[0]; for(const s of segs){ if(t>=s.a)g=s; } return Math.max(0,Math.min(W,g.x+(t-g.a)/864e5*g.px));};
  return {x,segs};
}
function plate3(){
  const s=$("#p3");
  s.innerHTML=`<div class="w">${head("(iii)","h-III","Evolution of Perspectives","From living rooms in Delhi to a house of our own, a daily programme, and online.")}
    <div class="mini" aria-hidden="true"></div>
    <div class="sky-wrap"><div class="sky-sc"><div class="sky" aria-label="Fourteen months on one time axis. Photographs above, with the Dots programme; questions and posters below; then the system and the experiments."></div></div></div>
    <div class="sec fmx-s"><p class="lab"><b>the frameworks</b> · every map once, under the month of its question, within its place · by hand; from February 2026 mostly with the framework tool, <span class="sw-k">underlined</span> · <b>hover</b> to read, <b>click</b> to enlarge and step through them in order</p><div class="fmx" id="fmx" aria-label="Every framework, by month and place"></div></div>
    <div class="sky-more"><button class="lnk2" data-panel="app">(how the Dots app worked)</button><button class="lnk2" data-panel="prog">(the Dots programme, January – March 2026)</button>${WH?"":`<button class="lnk2" data-panel="photos">(all photographs)</button>`}<button class="lnk2" data-panel="ill">(illustrations made with our poster generator: not records)</button></div>
    <p class="src">(sources) photographs, posters and framework pages, dated; the first house at Dots by period · the Dots programme from the app's event records · the axis is marked in weeks: where they widen, the record is denser · in each period the photographs stand in order of date, and the magnifier gives each one's day · online, screenshots of the calls, names on them softened · frameworks: each once, under the month of its question; undated ones apart · threads: solid used, dotted documented only · arcs: an experiment that led to the next.</p></div>`;
  sky(); loupe($("#fmx"));
  s.addEventListener("click",e=>{const x=e.target.closest("[data-x]"); if(x){openX(x.dataset.x,x);return}
    const dd=e.target.closest("[data-day]"); if(dd){openProg(dd.dataset.day,dd);return}
    const b=e.target.closest("[data-panel]"); if(b){const k=b.dataset.panel; k==="app"?openApp(b):k==="prog"?openProg(null,b):k==="ill"?openIll(b):openPhotos(b);}});
  const sk=$(".sky",s);
  sk.addEventListener("pointerover",e=>{const el=e.target.closest("[data-d]"); if(!el||!el.dataset.d)return; sk.classList.add("linking"); $$("[data-d]",sk).forEach(x=>x.classList.toggle("lk",x.dataset.d===el.dataset.d));});
  sk.addEventListener("pointerout",e=>{if(!e.target.closest("[data-d]"))return; sk.classList.remove("linking"); $$(".lk",sk).forEach(x=>x.classList.remove("lk"));});
}
const M=src=>src.startsWith(A)?A+"m/"+src.slice(A.length):src;
const WH=!!window.PZ_WITHHOLD;
const PHQ={}; Q.forEach(q=>{if(!q.sens)(q.photos||[]).forEach(p=>PHQ[p.id]=PHQ[p.id]||q);});
let SKYC=null;
function skyItems(){
  if(SKYC)return SKYC;
  const ph=[], city=d=>{const h=PH.find(h=>inPh(d,h)); return h&&h.id!=="dots"?h.place:"";};
  P.photos.forEach(p=>{if(/^\d{4}-\d\d-\d\d$/.test(p.when))ph.push({id:p.id,d:p.when,src:phSrc(p.id),place:[city(p.when),/^Square/.test(p.label)?"a Square":/^Dots/.test(p.label)?"Dots":"a Circle"].filter(Boolean).join(" · ")})});
  PM.days.forEach(d=>d.photos.forEach(p=>{ if(/^\d{4}/.test(d.date)) ph.push({id:p.id,d:d.date,src:ppSrc(p.id),place:d.date>="2025-11-10"&&d.date<="2025-12-31"?"Dots, the first house":d.date>="2026-01-01"&&d.date<="2026-03-15"?"Dots, the second house":city(d.date)}); }));
  (S12.ph2||[]).filter(p=>p.d).forEach(p=>ph.push({id:p.id,d:p.d,src:p2Src(p.id),place:p.place||city(p.d)}));
  const first=[...P.photos.filter(p=>/^Dots/.test(p.label)).map(p=>({id:p.id,src:phSrc(p.id)})),...(S12.ph2||[]).filter(p=>!p.d&&p.dots).map(p=>({id:p.id,src:p2Src(p.id)}))];
  first.forEach((f,i)=>{const t=Date.parse("2025-11-12")+i*(Date.parse("2025-12-28")-Date.parse("2025-11-12"))/Math.max(1,first.length-1);
    ph.push({...f,d:"",dx:new Date(t).toISOString().slice(0,10),g:"dots1",place:"Dots, the first house",when:"november – december 2025, date approximate"});});
  PM.video.forEach(v=>ph.push({id:v.id,d:v.date,src:vpSrc(v.id),vid:v.id,place:city(v.date)}));
  CALLS.forEach(c=>{const q=c.q&&QI[c.q]; ph.push({id:c.id,d:c.d||"",dx:c.dx,when:c.when,g:c.d?undefined:"oc-"+c.id,src:ocSrc(c.id),call:1,ar:16/9,
    place:c.d&&c.d<"2026-03-20"?"Online · on a call, before the first Sphere on record":"Online · a Sphere, on a call",qc:q&&!q.sens?q:null});});
  ph.forEach(p=>{p.k="ph"; p.g=p.g||("d"+p.d); p.cap=[p.place,p.d?dshort(p.d):p.when].filter(Boolean).join(" · ")+(p.vid?" · a few seconds, without sound":""); const q=PHQ[p.id]||p.qc; if(q)p.qid=prim(q.id);});
  return SKYC=ph;
}
let SKY=[], GRP={};
function skyReg(it){it.ix=SKY.length; SKY.push(it); (GRP[it.g]=GRP[it.g]||[]).push(it.ix); return it.ix;}
const ACT=[["conversation",/circle|sphere|conversation|dialogue/i],["arc",/arc\b|prompt/i],["reading",/read/i],["journaling",/journal/i],["meditation",/meditat|breath|silence/i],["reflection",/reflect/i],
  ["film",/film|movie|documentary|screening/i],["working together",/co-?work|work together|deep work|focus/i],["games",/game/i],["art",/art|paint|draw|craft/i],["yoga",/yoga|movement|stretch/i],["music",/music|jam|sing/i],["food",/lunch|dinner|potluck|cook|breakfast/i]];
function sky(){
  const sk=$("#p3 .sky"), sc=$("#p3 .sky-sc"); if(!sk)return;
  const narrow=innerWidth<1060, W=narrow?1700:sc.clientWidth;
  const {x,segs}=scale(W); sk.style.width=W+"px";
  const BW=narrow?24:Math.max(20,Math.min(27,W/54)), TH=Math.round(BW*.74), PS=BW-3;
  const bucket=d=>Math.floor(x(d)/BW), NB=Math.ceil(W/BW)+2;
  let html="", svg="", HB=0;
  const R0="2026-01-01", R1="2026-03-15", HH=narrow?8:Math.max(8,Math.min(10.5,W/140)), progH=(22-11)*HH;
  const acts=ACT.filter(([,re])=>DP.ev.some(e=>re.test(e.ti))).map(([k])=>k), cpl=Math.max(20,Math.floor((x(R1)-x(R0)-4)/6.2));
  const legL=Math.ceil(38/cpl)+Math.ceil(44/cpl)+Math.ceil(acts.join(" · ").length/cpl), legH=legL*15+8, progB=DP.ev.length?progH+20+legH+22:0;
  SKY=[]; GRP={};
  const all=skyItems(); all.forEach(p=>skyReg({...p,full:p.src,m:M(p.src),th:T(p.src)}));
  const FLDS=[["2025-03-08","2025-06-06",0,0,.7],["2025-06-07","2025-11-09",0,0,.7],["2025-11-10","2025-12-31",DP.ev.length?44:0,0,.7],[R0,R1,0,progB,.7],["2026-03-16",T1,0,0,.5625]];
  const FH=narrow?330:Math.max(300,Math.min(430,W*.3)), GP=3, Ytop=58, tiles=[], dlab=[]; let need=progB;
  FLDS.forEach(([a,b,padR,bs,ta])=>{const its=SKY.filter(p=>{const d=p.d||p.dx; return d>=a&&d<=b;}).sort((p,q)=>(p.d||p.dx)<(q.d||q.dx)?-1:(p.d||p.dx)>(q.d||q.dx)?1:0), N=its.length; if(!N)return;
    const xa=x(a)+(a===T0?0:7), xb=x(b)-7-padR, fw=Math.max(40,xb-xa), h=Math.max(80,FH-bs);
    if(a===R0){const days=[...new Set(its.map(p=>p.d||p.dx))], grp=days.map(d=>({d,its:its.filter(p=>(p.d||p.dx)===d)})), GAPC=10;
      let w=narrow?60:72, th, rows;
      for(;w>=26;w-=2){th=w*ta; rows=Math.max(1,Math.floor((h+GP)/(th+GP))); grp.forEach(g=>{g.c=Math.ceil(g.its.length/rows); g.w=g.c*(w+GP)-GP;}); if(grp.reduce((s,g)=>s+g.w,0)+GAPC*(grp.length-1)<=fw)break;}
      grp.forEach(g=>{g.L=Math.max(xa,Math.min(xb-g.w,x(g.d)-g.w/2));});
      for(let i=1;i<grp.length;i++)grp[i].L=Math.max(grp[i].L,grp[i-1].L+grp[i-1].w+GAPC);
      for(let i=grp.length-1;i>=0;i--){const lim=i===grp.length-1?xb:grp[i+1].L-GAPC; if(grp[i].L+grp[i].w>lim)grp[i].L=lim-grp[i].w;}
      grp.forEach(g=>{const r0=Math.ceil(g.its.length/g.c); g.its.forEach((p,k)=>{const c=Math.floor(k/r0), r=k%r0; tiles.push({p,L:g.L+c*(w+GP),up:bs+(r+1)*(th+GP),w,h:th});}); need=Math.max(need,bs+Math.min(g.its.length,r0)*(th+GP)); dlab.push({L:g.L,up:bs+Math.min(g.its.length,r0)*(th+GP),d:g.d});});
      return;}
    const WM=narrow?66:86; let cols=1, w=WM;
    for(cols=1;cols<=N;cols++){w=Math.min(WM,(fw-GP*(cols-1))/cols); if(Math.ceil(N/cols)*(w*ta+GP)<=h||w<=22)break;}
    const th=w*ta; let i=0;
    for(let c=0;c<cols;c++){const n=Math.floor((c+1)*N/cols)-Math.floor(c*N/cols); for(let r=0;r<n;r++)tiles.push({p:its[i++],L:xa+c*(w+GP),up:bs+(r+1)*(th+GP),w,h:th}); need=Math.max(need,bs+n*(th+GP));}});
  const Y0=Ytop+need+10;
  const tile=(p,L,Tp,w,h,cls="")=>`<button class="th ph${p.vid?" vid":""}${cls}" style="left:${L.toFixed(1)}px;top:${Tp.toFixed(1)}px;width:${w.toFixed(1)}px;height:${h.toFixed(1)}px" ${p.d?`data-d="${p.d}"`:""} data-s="${p.ix}" aria-label="${p.vid?"Video":p.call?"Screenshot of a call":"Photograph"}, ${esc(p.cap)}"><img src="${p.th}" alt="" loading="lazy"></button>`;
  tiles.forEach(t=>{html+=tile(t.p,t.L,Y0-5-t.up,t.w,t.h);});
  dlab.forEach(l=>{html+=`<span class="ann dl" style="left:${l.L.toFixed(1)}px;top:${(Y0-5-l.up-16).toFixed(1)}px">${dshort(l.d).replace(/ \d{4}$/,"").toLowerCase()}</span>`;});
  PH.forEach(ph=>{const a=x(ph.a),b=x(ph.b); html+=`<p class="ph-l" style="left:${a+6}px;top:0;width:${Math.max(90,b-a-16)}px">${ph.place}<span>${esc(ph.what)}</span></p>`;
    svg+=`<line class="tick" x1="${a}" x2="${a}" y1="2" y2="${Y0}" stroke-dasharray="1 3"/>`; if(ph.id==="dots")svg=`<rect class="band" x="${a}" y="0" width="${b-a}" height="__HB__"/>`+svg;});
  if(DP.ev.length){
    const Yb=Y0-14, hy=h=>Yb-progH+(h-11)*HH, dayW=Math.max(2,(x("2026-01-02")-x("2026-01-01"))-1);
    [12,15,18,21].forEach(h=>{svg+=`<line class="grid" x1="${x(R0)-2}" x2="${x(R1)}" y1="${hy(h)}" y2="${hy(h)}"/><text x="${x(R0)-8}" y="${hy(h)+3}" text-anchor="end">${h}:00</text>`;});
    const byDay={}; DP.ev.forEach(e=>(byDay[e.d]=byDay[e.d]||[]).push(e));
    Object.entries(byDay).forEach(([d,es])=>{ if(d<R0)return; const L=x(d)-dayW/2;
      es.filter(e=>e.f==="dot").forEach(()=>{svg+=`<rect x="${L.toFixed(1)}" y="${hy(16.8).toFixed(1)}" width="${dayW.toFixed(1)}" height="${(hy(21.2)-hy(16.8)).toFixed(1)}" fill="#C4166F" fill-opacity=".09"/>`;});
      es.filter(e=>e.f!=="dot").forEach(e=>{const [hh,mm]=(e.t||"18:00").split(":").map(Number), Y=hy(hh+mm/60);
        svg+=`<rect x="${L.toFixed(1)}" y="${(Y-2).toFixed(1)}" width="${dayW.toFixed(1)}" height="${e.f==="square"?6:4}" fill="${FCOL[e.f]||"#1C1B18"}"/>`;});
      html+=`<button class="dayb" data-day="${d}" data-d="${d}" style="left:${L}px;top:${hy(11)}px;width:${dayW+1}px;height:${hy(22)-hy(11)}px" aria-label="The programme at Dots, ${dshort(d)}" title="${dshort(d)} · ${es.filter(e=>e.f!=="dot").map(e=>e.t+" "+e.ti).join(" · ")||es.map(e=>e.ti).join(" · ")}"></button>`;});
    html+=`<span class="ann pa" style="left:${x(R0)+1}px;top:${hy(11)-legH-14}px;width:${x(R1)-x(R0)-2}px"><b class="pt">the day at Dots</b> <span class="pd">january – march 2026, from the app</span><span class="pk"><i style="--c:var(--p)"></i>arc <i style="--c:#E58CB4"></i>square <i style="--c:var(--ink)"></i>circle <i class="o"></i>open house</span><span class="pa-a">${acts.map(esc).join(" · ")}</span></span>`;
  }
  svg+=`<line class="ax" x1="0" x2="${W}" y1="${Y0}" y2="${Y0}"/>`;
  for(let t=Date.parse("2025-03-10");t<Date.parse(T1);t+=7*864e5){const xx=x(new Date(t).toISOString().slice(0,10)); svg+=`<line class="wk" x1="${xx}" x2="${xx}" y1="${Y0}" y2="${Y0+3}"/>`;}
  segs.forEach(g=>{const dt=new Date(g.a); if(dt.getUTCDate()!==1&&g!==segs[0])return; const lbl=MO[dt.getUTCMonth()].toLowerCase()+(dt.getUTCMonth()===0||g===segs[0]?" "+String(dt.getUTCFullYear()).slice(2):"");
    svg+=`<line class="tick" x1="${g.x}" x2="${g.x}" y1="${Y0}" y2="${Y0+7}"/><text x="${g.x+3}" y="${Y0+15}">${lbl}</text>`;});
  const col=new Array(NB).fill(Y0+30), place=(b0,b1,h,gap=2)=>{let t=0; for(let b=Math.max(0,b0);b<=Math.min(NB-1,b1);b++)t=Math.max(t,col[b]); for(let b=Math.max(0,b0);b<=Math.min(NB-1,b1);b++)col[b]=t+h+gap; return t;};
  const pick=(b,h)=>{let best=b; for(const c of [b-1,b+1]) if(c>=0&&c<NB&&col[c]<col[best]-h*4) best=c; return best;};
  byDate.filter(q=>q.d&&/^\d{4}-\d\d-\d\d$/.test(q.d)).forEach(q=>{const b=pick(bucket(q.d),9), t=place(b,b,7,2);
    html+=`<button class="tq" style="left:${b*BW+BW/2}px;top:${t}px" data-q="${prim(q.id)}" data-d="${q.d}" aria-label="${esc(q.t)}, ${dshort(q.d)}" title="${esc(q.t)}">${qg(q)}</button>`;});
  col.forEach((v,b)=>{if(v>Y0+30)col[b]=v+6;});
  ALLPOST.filter(r=>!r.sens).forEach(r=>{const b=pick(bucket(r.date),PS+2), t=place(b,b,PS,2); const q=qOfPoster(r.id);
    const ix=skyReg({k:"po",g:"p"+r.date,d:r.date,full:r.src,m:M(r.src),th:T(r.src),cap:`${r.title} · ${dshort(r.date)}`,qid:q?prim(q.id):null});
    html+=`<button class="th po" style="left:${b*BW+1.5}px;top:${t}px;width:${PS}px;height:${PS}px" data-d="${r.date}" data-s="${ix}" aria-label="Poster: ${esc(r.title)}, ${dshort(r.date)}"><img src="${T(r.src)}" alt="" loading="lazy"></button>`;});
  HB=Math.max(...col)+8;
  const Ys=Math.max(...col)+34;
  SYS.forEach((l,i)=>{const yy=Ys+i*17, a=x(l.a), b=x(l.b); svg+=`<line class="ln${l.cls==="proposed"?" c":""}${l.s?" s":""}" x1="${a}" x2="${b}" y1="${yy}" y2="${yy}"/>`;
    if(l.ticks) [...new Set(l.ticks())].forEach(d=>{const t=x(d); if(t!=null)svg+=`<line class="${l.s?"lnk p":"lnk"}" x1="${t}" x2="${t}" y1="${yy-3}" y2="${yy+3}"/>`;});
    html+=`<span class="lane-l${l.s?" s":""}" style="left:${Math.max(0,Math.min(a-2,W-l.label.length*6.1-4))}px;top:${yy-13}px">${esc(l.label)}</span>`;});
  let y=Ys+SYS.length*17+34;
  const XS=XP.filter(e=>e.span).sort((a,b)=>a.span[0]<b.span[0]?-1:1); let maxArc=0;
  const lrow=[], lr=XS.map(e=>{const x0=x(e.span[0]); let r=0; while(lrow[r]!=null&&lrow[r]>x0-4)r++; lrow[r]=x0+132; return r;});
  const Yx=y+lrow.length*31+6;
  svg+=`<line class="grid" x1="0" x2="${W}" y1="${Yx}" y2="${Yx}"/>`;
  XS.forEach((e,i)=>{const x0=x(e.span[0]), done=/conducted|adopted|used|done/i.test(e.outcome||"");
    e.leads.forEach(id=>{const t=XI[id]; if(!t||!t.span)return; const x1=x(t.span[0]), r=Math.abs(x1-x0)/2, h=Math.min(r,70); maxArc=Math.max(maxArc,h); svg+=`<path class="arc" d="M${x0} ${Yx}A${r} ${h} 0 0 ${x1>x0?0:1} ${x1} ${Yx}"/>`;});
    svg+=`<line class="lnk" x1="${x0}" x2="${x0}" y1="${Yx-12-lr[i]*31}" y2="${Yx}"/>`;
    html+=`<button class="xn${done?"":" o"}" style="left:${x0}px;top:${Yx}px" data-x="${e.id}" aria-label="Experiment: ${esc(e.title)}"></button>`;
    html+=`<button class="xl" style="left:${x0+5}px;top:${Yx-29-lr[i]*31}px" data-x="${e.id}">${esc(e.title)}</button>`;});
  html+=`<span class="ann" style="left:0;top:${Yx-lrow.length*31-22}px"><b>what we tried</b> · an arc leads to what came next</span>`;
  const H=Yx+maxArc+24;
  svg=svg.replace("__HB__",HB);
  sk.style.height=H+"px";
  sk.innerHTML=`<svg class="ov" width="${W}" height="${H}" aria-hidden="true">${svg}</svg>${html}`;
  loupe(sk);
  mini(W,H,x);
  matrix();
}
function fmxGroups(){
  const all=fwAll(), mk=d=>d.slice(0,7), mlab=k=>MO[+k.slice(5)-1].toLowerCase()+" "+k.slice(0,4);
  const G=PH.map(ph=>{const cells=[]; let gap=null;
    for(let t=new Date(ph.a.slice(0,7)+"-01T00:00:00Z"); t.toISOString().slice(0,10)<=ph.b; t=new Date(Date.UTC(t.getUTCFullYear(),t.getUTCMonth()+1,1))){
      const k=t.toISOString().slice(0,7), its=all.filter(x=>x.d&&mk(x.d)===k&&inPh(x.d,ph));
      if(its.length){ if(gap){cells.push(gap); gap=null;} cells.push({label:mlab(k),its}); }
      else if(gap) gap.label=gap.a+" – "+mlab(k); else gap={a:mlab(k),label:mlab(k),empty:1};}
    if(gap)cells.push(gap);
    while(cells.length&&cells[0].empty&&!/–/.test(cells[0].label))cells.shift();
    while(cells.length&&cells[cells.length-1].empty&&!/–/.test(cells[cells.length-1].label))cells.pop();
    cells.forEach(c=>{if(c.empty)c.label=c.label.replace(/^(\w+) (\d{4}) – (\w+) \2$/,(m,a,y,b)=>`${a} – ${b} ${y}`);});
    return {id:ph.id,place:ph.place,span:`${MO[+ph.a.slice(5,7)-1].toLowerCase()}${ph.a.slice(0,4)===ph.b.slice(0,4)?"":" "+ph.a.slice(0,4)} – ${MO[+ph.b.slice(5,7)-1].toLowerCase()} ${ph.b.slice(0,4)}`,cells};});
  const und=all.filter(x=>!x.d);
  if(und.length)G.push({id:"und",place:"Undated",span:"no date on record",cells:[{label:"by hand",its:und.filter(x=>x.by==="hand")},{label:"by the tool",its:und.filter(x=>x.by!=="hand")}].filter(c=>c.its.length)});
  return G;
}
function matrix(){
  const box=$("#fmx"); if(!box)return;
  const groups=fmxGroups(), W=box.clientWidth, cap=x=>`${x.t} · ${x.d?dshort(x.d):x.by==="tool"?"undated (the tool, spring 2026)":"undated"} · ${x.how}`;
  groups.forEach(g=>g.cells.forEach(c=>(c.its||[]).forEach(x=>{x.ix=skyReg({k:"mp",g:"fw",d:x.d,full:x.full,m:x.src,th:T(x.src),cap:cap(x),qid:x.qid});})));
  const cell=x=>`<button class="th fm${x.by!=="hand"?" sw":""}" data-s="${x.ix}" ${x.d?`data-d="${x.d}"`:""} aria-label="Framework: ${esc(x.t)}, ${x.d?dshort(x.d):"undated"}, ${x.by==="hand"?"by hand":"drawn with the framework tool"}"><img src="${T(x.src)}" alt="" loading="lazy"></button>`;
  const ghead=g=>`<header class="fg-h"><b>${g.place}</b><span>${g.span}</span></header>`;
  if(W<980){ box.classList.add("st"); box.style.removeProperty("--w");
    box.innerHTML=groups.map(g=>`<section class="fg" aria-label="${g.place}">${ghead(g)}${g.cells.map(c=>c.empty?`<p class="fm-n"><span>${c.label}</span>no dated map</p>`:`<p class="fm-h">${c.label}</p><div class="fm-g">${c.its.map(cell).join("")}</div>`).join("")}</section>`).join("");
    return; }
  box.classList.remove("st");
  const gp=8, GG2=30, hh=24, nh=44;
  const flow=(g,H,h)=>{const cols=[[]]; let used=0; const brk=()=>{cols.push([]); used=0;};
    g.cells.forEach(c=>{ if(c.empty){ if(used+nh>H&&cols[cols.length-1].length)brk(); cols[cols.length-1].push({n:c}); used+=nh; return; }
      if(used+hh+h>H&&cols[cols.length-1].length)brk(); cols[cols.length-1].push({h:c}); used+=hh;
      c.its.forEach(x=>{ if(used+h>H&&cols[cols.length-1].length)brk(); cols[cols.length-1].push({x}); used+=h+gp; }); });
    return cols;};
  let best=null;
  for(let w=150;w>=72&&!best;w-=2){const h=Math.round(w*.72);
    for(let H=h*4;H<=880;H+=10){const C=groups.map(g=>flow(g,H,h)), tot=C.reduce((s,c)=>s+c.length*w+(c.length-1)*gp,0)+GG2*(groups.length-1);
      if(tot<=W){best={w,h,H,C}; break;}}}
  if(!best){const w=72,h=52; best={w,h,H:880,C:groups.map(g=>flow(g,880,h))};}
  const {w,h,C}=best; box.style.setProperty("--w",w+"px"); box.style.setProperty("--h",h+"px");
  box.innerHTML=groups.map((g,i)=>`<section class="fg" aria-label="${g.place}" style="width:${C[i].length*w+(C[i].length-1)*gp}px">${ghead(g)}<div class="fg-c">${C[i].map(col=>`<div class="fc">${col.map(e=>e.n?`<p class="fm-n"><span>${e.n.label}</span>no dated map</p>`:e.h?`<p class="fm-h">${e.h.label}</p>`:cell(e.x)).join("")}</div>`).join("")}</div></section>`).join("");
}
function loupe(sk){
  if(sk.__lp)return; sk.__lp=1;
  let lp=$(".lp"); if(!lp){lp=document.createElement("div"); lp.className="lp"; lp.setAttribute("aria-hidden","true"); ROOT.append(lp);}
  let cur=null, hideT=null;
  const grpOf=ix=>GRP[SKY[ix].g]||[ix];
  const place=()=>{ if(!cur)return; // in page px: desktop is drawn at 80% with CSS zoom (base.njk siteZoom)
    const z=window.siteZoom?siteZoom():1, b=cur.el.getBoundingClientRect(), r={left:b.left/z,right:b.right/z,top:b.top/z,bottom:b.bottom/z,width:b.width/z,height:b.height/z}, vw=innerWidth/z, vh=innerHeight/z, w=lp.offsetWidth, h=lp.offsetHeight, gap=16;
    let L=r.right+gap, T=r.top+r.height/2-h/2;
    if(L+w>vw-8) L=r.left-gap-w;
    if(L<8){ L=Math.max(8,Math.min(vw-w-8,r.left+r.width/2-w/2)); T=r.top-h-gap; if(T<8)T=r.bottom+gap; }
    T=Math.max(8,Math.min(vh-h-8,T)); lp.style.transform=`translate(${Math.round(L)}px,${Math.round(T)}px)`; };
  const render=()=>{ const it=SKY[cur.ix], grp=grpOf(cur.ix), wh=WH&&it.k==="ph", q=it.qid&&QI[it.qid], i=grp.indexOf(cur.ix);
    lp.className="lp on k-"+it.k;
    lp.innerHTML=`<div class="im" style="background-image:url('${it.th}')">${wh?"":`<img src="${it.m}" alt="">`}</div>
      <p class="c">${esc(it.cap)}</p>${q&&it.k!=="mp"?`<p class="q">${qg(q)}${esc(q.t)}</p>`:""}${wh?`<p class="mono">withheld until the people in it have agreed</p>`:""}
      ${grp.length>1?`<div class="rel">${grp.slice(Math.max(0,Math.min(i-5,grp.length-11)),Math.max(0,Math.min(i-5,grp.length-11))+11).map(j=>`<i class="${j===cur.ix?"on":""}" style="background-image:url('${SKY[j].th}')"></i>`).join("")}</div>
      <p class="mono">${i+1} of ${grp.length}${it.k==="ph"?(it.g==="dots1"?" · the first house":" · the same day"):it.k==="po"?" · the same day":""} · ← →</p>`:""}`;
    const im=$("img",lp); if(im){ if(im.complete)place(); else im.addEventListener("load",place,{once:true}); } place(); };
  const show=el=>{ clearTimeout(hideT); const ix=+el.dataset.s; if(!SKY[ix])return; if(cur&&cur.el===el)return; cur={el,ix}; render(); };
  const hide=()=>{ hideT=setTimeout(()=>{cur=null; lp.classList.remove("on");},80); };
  sk.addEventListener("pointerover",e=>{ if(e.pointerType==="touch")return; const el=e.target.closest(".th[data-s]"); if(el)show(el); });
  sk.addEventListener("pointerout",e=>{ const el=e.target.closest(".th[data-s]"); if(el&&!el.contains(e.relatedTarget))hide(); });
  sk.addEventListener("focusin",e=>{ const el=e.target.closest(".th[data-s]"); if(el)show(el); });
  sk.addEventListener("focusout",()=>hide());
  addEventListener("scroll",()=>{ if(cur)place(); },{passive:true}); $("#p3 .sky-sc").addEventListener("scroll",()=>{ if(cur){cur=null; lp.classList.remove("on");} },{passive:true});
  document.addEventListener("keydown",e=>{ if(!cur||!lp.classList.contains("on")||$(".lb.on"))return; if(e.key!=="ArrowRight"&&e.key!=="ArrowLeft")return;
    const grp=grpOf(cur.ix); if(grp.length<2)return; e.preventDefault(); const i=grp.indexOf(cur.ix); cur.ix=grp[(i+(e.key==="ArrowRight"?1:-1)+grp.length)%grp.length]; render(); });
  sk.addEventListener("click",e=>{ const el=e.target.closest(".th[data-s]"); if(!el)return; const ix=cur&&cur.el===el?cur.ix:+el.dataset.s, it=SKY[ix];
    if(it.vid&&!WH){ openVideo(it.vid,el); return; }
    if(WH&&it.k==="ph")return;
    const grp=grpOf(ix).filter(j=>!SKY[j].vid); clearTimeout(hideT); cur=null; lp.classList.remove("on");
    lbSeq(grp.map(j=>({src:SKY[j].full,th:SKY[j].m,cap:SKY[j].cap,qid:SKY[j].qid})),grp.indexOf(ix),el); });
}
function mini(W,H,x){
  const m=$("#p3 .mini"), sc=$("#p3 .sky-sc"); if(!m||innerWidth>=1060){if(m)m.innerHTML="";return}
  const mw=m.clientWidth, k=mw/W; const cnt={}; skyItems().forEach(p=>{const b=Math.floor(x(p.d||p.dx)*k/4); cnt[b]=(cnt[b]||0)+1;});
  const pc={}; ALLPOST.forEach(r=>{const b=Math.floor(x(r.date)*k/4); pc[b]=(pc[b]||0)+1;}); const dc={}; DP.ev.forEach(e=>{const b=Math.floor(x(e.d)*k/4); dc[b]=(dc[b]||0)+1;});
  let s=""; for(const [b,n] of Object.entries(cnt)) s+=`<rect x="${b*4}" y="${22-Math.min(20,n*2)}" width="3" height="${Math.min(20,n*2)}" fill="#1C1B18" fill-opacity=".55"/>`;
  for(const [b,n] of Object.entries(pc)) s+=`<rect x="${b*4}" y="24" width="3" height="${Math.min(18,n*2)}" fill="#E58CB4"/>`;
  for(const [b,n] of Object.entries(dc)) s+=`<rect x="${b*4}" y="24" width="3" height="${Math.min(18,n)}" fill="#C4166F"/>`;
  PH.forEach(ph=>{s+=`<text x="${x(ph.a)*k+2}" y="9" font-family="IBM Plex Mono" font-size="8" fill="#6E6C63">${ph.place.toLowerCase()}</text>`;});
  m.innerHTML=`<svg viewBox="0 0 ${mw} 46" preserveAspectRatio="none"><line x1="0" x2="${mw}" y1="23" y2="23" stroke="#1C1B18" stroke-width=".6"/>${s}</svg><div class="vp"></div>`;
  const vp=$(".vp",m), upd=()=>{vp.style.left=sc.scrollLeft*k+"px"; vp.style.width=Math.min(mw,sc.clientWidth*k)+"px";};
  sc.onscroll=upd; upd(); m.onclick=e=>{const r=m.getBoundingClientRect(); sc.scrollTo({left:(e.clientX-r.left)/k-sc.clientWidth/2,behavior:"smooth"});};
}

const LEARN=[
 ["Pinches > crunches","Vulnerability only comes when we share ours with others.","Every evening began with the person who brought the question saying why it mattered to them. They went first."],
 ["1×1, then 3, then 5","Grouping of one to one, three and five lets people find a safer space of interaction.","On the maps, a story was told in pairs, then in threes, then to the whole room."],
 ["I feel > I think","Don't assume with thinking. Share what's obvious for you: how you feel.","From June 2025 a ground rule: stories over opinions and advice."],
 ["Simple, yet reflective","The question needs to be super simple yet super reflective, so one can go deeper in their mind.","Every evening had one question, and a map drawn for that question alone."],
 ["Presence > content","Be in the here and now, not there and then. Emotional connection is where safe space is.","A few minutes of grounding before anyone spoke; phones away."],
 ["Shared threads","Shared threads form stronger connections. Find resonance in people across their experiences in life.","Each evening closed on ripples: what each person carried away from the others' stories."]];
function learnings(){
  let s=$("#learn"); if(!s){s=document.createElement("section"); s.id="learn"; s.className="pl"; s.setAttribute("aria-labelledby","h-L"); const c=$("#credit"); c?c.before(s):$("main",ROOT).append(s);}
  s.innerHTML=`<div class="w">${head("(closing)","h-L","What I learned","Notes from a T-group, and where the circles had already shown them.")}
    <ol class="lrn">${LEARN.map(([k,q,p])=>`<li><p class="lk">${esc(k)}</p><blockquote>${esc(q)}</blockquote><p class="lp2"><span>in Perspectives</span>${esc(p)}</p></li>`).join("")}</ol>
    <p class="src">(sources) my notes after a T-group weekend, 2026, in my words · the framework pages and session plans, 2025–26 · the circles came first; the T-group gave them words.</p></div>`;
}
function credit(){
  $("#credit").innerHTML=`<div class="w cr"><p>I co-founded Perspectives with Himanshu Gupta. My work involved designing conversation formats and frameworks, facilitating conversations, developing the product and experimenting with different ways of bringing people together.</p>
  <p class="cr-t">Perspectives was made by the Perspectives team.</p>
  <details class="more"><summary>(about this page)</summary><ul class="note">
    <li>Made from the project archive: posters, framework pages, photographs, the team's notes, and the repositories of the Dots app and the framework tool. No financial figures, and no words from participants.</li>
    <li>The questions are grouped by the similarity of their wording (sentence embeddings run locally). Each group is named by the words that recur in it; many questions sit between two groups, and are marked so. The lines join questions worded alike: nearness in wording only, not evidence that two conversations or the people in them were connected. Dashed lines join questions held on the same day, from the dated records.</li>
    <li>The Dots programme comes from the app's event records. Who came to each session is not recorded here.</li>
    <li>The framework tool is shown through its stored maps, whole in the enlargement. The sketch you can make in plate II follows the tool's own order and words; it runs in the page, with no model and no network, and keeps nothing.</li>
    <li>Camera dates are corrected (the clock ran about 25 days fast); phone dates match the posters. Dots photographs from November are dated approximately.</li>
    <li>Illustrations are made with our poster generator. They are marked, kept apart, and never placed among dated material.</li>
    <li>Grouping maps by shape is our reading, made afterwards. Venue addresses are removed from posters and host names from framework pages shown large.</li>
    ${WH?`<li>Photographs of people are veiled until the people in them have agreed to their release. Posters and maps are shown in full.</li>`:`<li>Photographs are our own documentation of the gatherings. None is shown beside a question on a personal subject, and nothing said in a conversation is recorded here.</li>`}</ul></details>
  <footer class="ft"><span>Perspectives · 2025–26</span><a href="https://raghavkohli.xyz/#work">(selected work)</a></footer></div>`;
}

let D;
function drawer(){
  D=document.createElement("aside");D.className="dr";D.id="dr";D.setAttribute("aria-label","Details");D.setAttribute("aria-hidden","true");D.tabIndex=-1;
  const sc=document.createElement("div");sc.className="scrim"; ROOT.append(sc,D);
  const close=()=>{D.classList.remove("on");sc.classList.remove("on");D.setAttribute("aria-hidden","true");if(history.replaceState&&/^#q=/.test(location.hash))history.replaceState(null,"",location.pathname+location.search);if(window.__ret)window.__ret.focus()};
  sc.onclick=close; document.addEventListener("keydown",e=>{if(e.key==="Escape"&&D.classList.contains("on")&&!$(".lb.on"))close()});
  D.addEventListener("click",e=>{ if(e.target.closest(".x")){close();return}
    const g=e.target.closest("[data-go]"); if(g){openQ(g.dataset.go);return}
    const xx=e.target.closest("[data-x]"); if(xx){openX(xx.dataset.x);return}
    const dd=e.target.closest("[data-day]"); if(dd&&dd.dataset.day){openProg(dd.dataset.day);return}});
  document.addEventListener("click",e=>{const b=e.target.closest("[data-q]");if(b&&!D.contains(b)&&!b.closest(".lb"))openQ(b.dataset.q,b)});
}
function show(html,ret,wide){ if(ret)window.__ret=ret; D.innerHTML=`<button class="x" aria-label="Close">(close) ×</button>`+html; D.classList.toggle("wide",!!wide);
  D.classList.add("on");$(".scrim").classList.add("on");D.setAttribute("aria-hidden","false");D.scrollTop=0;D.focus({preventScroll:true});
  $$("video",D).forEach(v=>v.play().catch(()=>{}));}
const NOSHOW=new Set(["pm-007458"]);
const row=(lab,body)=>`<div class="lk"><p class="ey">${lab}</p><div>${body}</div></div>`;
const SAMEPAGE={38:27};
const STUDY={
  "CONV-044":{parts:"Two circles, work and life. Four prompts hang from each, and each asks for a small habit of your own.",stand:"against each other",eve:"The script beside the drawing does not name its parts."},
  "CONV-049":{parts:"One stimulus and two routes out of it: react at once, or pause and respond.",stand:"as a fork: one start, two ends",eve:"Each breakout takes one part: stimulus and action in pairs, then management in threes."},
  "CONV-041":{parts:"Four circles: opening the book, experience, elements, ripples.",stand:"one after another",eve:"The drawing is the script. Its circles are the phases, and two of them are the breakouts."}};
const studyRow=id=>{const s=STUDY[id]; return s?row("(a closer reading)",`<dl class="xd st"><div><dt>parts</dt><dd>${s.parts}</dd></div><div><dt>they stand</dt><dd>${s.stand}</dd></div><div><dt>the evening</dt><dd>${s.eve}</dd></div></dl><p class="mono">our reading of the page, made afterwards</p>`):""};
const qli=(t,note)=>`<li>${qg(t)}<button data-go="${t.id}">${esc(t.t)}</button>${note?`<span class="mono">${note}</span>`:""}</li>`;
window.openQ=(id,ret)=>{
  const q=QI[id]; if(!q)return; const pid=prim(id), N=NODE[pid];
  const i=byDate.indexOf(q), prev=byDate[i-1], next=byDate[i+1], x=q.x&&XI[q.x], pos=qPosters(q);
  const m=q.t.match(/^(.{6,}?)\s*[:–—]\s+(.+)$/);
  const maps=(q.pages.length||(q.fwn||[]).length)?`<div class="thumbs fw">${q.pages.filter(n=>!(SAMEPAGE[n]&&q.pages.includes(SAMEPAGE[n]))).map(n=>{const tw=q.pages.filter(m=>SAMEPAGE[m]===n); return `<img src="${fwSrc(n)}" alt="Framework page: ${esc(PG[n].title)}" class="zoom" data-cap="p.${n}${tw.length?" and p."+tw.join(", p."):""} · ${esc(PG[n].title)}${tw.length?" · the same page is in the book twice":""}" loading="lazy">`}).join("")}${(q.fwn||[]).map(id=>`<img src="${fnSrc(id)}" alt="Framework page: ${esc(q.t)}" class="zoom" data-cap="${esc(q.t)} · by hand · the initiator's name is removed" loading="lazy">`).join("")}</div>`:"";
  const posters=pos.length?`<div class="thumbs">${pos.map(p=>`<img src="${T(p.src)}" data-full="${p.src}" alt="Poster for ${esc(q.t)}" class="zoom" data-cap="Poster · ${esc(q.t)}" loading="lazy">`).join("")}</div>`:"";
  const room=(!WH&&!q.sens&&q.photos.length)?`<div class="thumbs">${q.photos.slice(0,6).map(p=>`<img src="${M(roomSrc(p))}" data-full="${roomSrc(p)}" alt="Photograph, ${dshort(q.d)}" class="zoom" data-cap="${dshort(q.d)}${q.shared?" · more than one gathering that day":""}" loading="lazy">`).join("")}</div>`:"";
  const also=N?N.qs.filter(o=>o.id!==id):[];
  const alike=N?[...(NB[pid]||new Map()).entries()].sort((a,b)=>b[1]-a[1]).map(([j])=>NODE[j]&&NODE[j].qs[0]).filter(Boolean):[];
  const same=N?[...(SAMEDAY[pid]||[])].map(j=>NODE[j]&&NODE[j].qs.find(o=>o.d===q.d)).filter(Boolean):[];
  const terr=N?G.terr[N.ti].w.join(" · "):"";
  const app=q.src==="app"?row("(at Dots)",`<p class="mono">on the programme at Dots${q.times>1?`, ${q.times===2?"twice":"several times"}`:""} · ${q.d?dshort(q.d).toLowerCase():""}</p><button class="l" data-day="${q.d}">the programme that day →</button>`):"";
  const t2=G.t2&&G.t2[pid]!=null?G.terr[G.t2[pid]].w.join(" · "):"";
  const T0=window.__trail||[], ti=T0.indexOf(pid), TR=window.__trail=(ti>=0?T0.slice(0,ti+1):T0.concat(pid)).slice(-6);
  show(`${TR.length>1?`<nav class="crumb" aria-label="Your path through the questions">${TR.slice(0,-1).map(i=>NODE[i]?`<button data-go="${i}">${esc(shortT(NODE[i].qs[0].t))}</button>`:"").join("<span>→</span>")}<span>→</span><b>${esc(shortT(q.t))}</b></nav>`:""}<p class="ey">${terr?`(${esc(terr)})`:"(a question)"}</p><h3>${esc(m?m[1]:q.t)}</h3>${m?`<p class="sub">${esc(m[2])}</p>`:""}
    <div class="meta"><span class="gm">${qg(q)}${esc(q.fmt.toLowerCase())}</span><span>${q.d?dshort(q.d):"undated"}</span>${q.city?`<span>${esc(q.city.toLowerCase())}</span>`:""}${stat(q)?`<span>${stat(q)}</span>`:""}</div>
    <div class="chain">${posters?row("(poster)",posters):""}${maps?row("(map)",maps):""}${studyRow(id)}${room?row("(the day)",room):""}${app}
    ${!WH&&q.recaps&&q.recaps.length&&q.recaps.flatMap(r=>r.cards).some(c=>!NOSHOW.has(c.id))?row("(as we posted it)",`<div class="thumbs">${q.recaps.flatMap(r=>r.cards.filter(c=>!NOSHOW.has(c.id)).slice(0,4)).map(c=>`<img src="${A}phone/recaps/${c.id}.jpg" alt="Recap post" class="zoom" data-cap="Recap post · ${esc(q.t)}" loading="lazy">`).join("")}</div>`):""}
    ${also.length?row("(the same question, again)",`<ol class="tr">${also.map(o=>qli(o,`${o.d?dshort(o.d).toLowerCase():"undated"}${stat(o)?" · "+stat(o):""}`)).join("")}</ol>`):""}
    ${alike.length?row("(worded alike)",`<ol class="tr">${alike.map(t=>qli(t)).join("")}</ol>`):""}
    ${same.length?row("(on the same day)",`<ol class="tr">${same.slice(0,10).map(t=>qli(t,stat(t))).join("")}</ol>`):""}
    ${t2?row("(also near)",`<p class="mono">${esc(t2)}: the wording sits between two groups</p>`):""}
    ${x?row("(part of)",`<button class="l" data-x="${x.id}">${esc(x.title)} →</button>`):""}
    ${GD&&GD.q&&GD.q[pid]?gdRow(pid):""}</div>
    <div class="nav">${prev?`<button data-go="${prev.id}">← earlier</button>`:"<span></span>"}${next?`<button data-go="${next.id}">later →</button>`:""}</div>`,ret);
  if(history.replaceState)history.replaceState(null,"","#q="+id);
};
window.openX=(id,ret)=>{
  const n=XI[id]; if(!n)return; const t=XN[id]||{}, a=t.a||{t:"none"};
  let art=""; if(a.t==="po")art=`<img src="${plSrc(a.id)}" alt="" class="xa">`; else if(a.t==="fw")art=`<img src="${isoSrc(a.n)}" alt="" class="xa iso">`; else if(a.t==="af")art=`<img src="${afcSrc(a.k)}" alt="" class="xa iso">`;
  else if(a.t==="ph"&&!WH){const p=P.photos.find(p=>a.re.test(p.label)); if(p)art=`<img src="${phSrc(p.id)}" alt="" class="xa">`} else if(a.t==="img")art=`<img src="${A}${a.src}" alt="" class="xa">`;
  const leads=(n.leads||[]).filter(i=>XI[i]&&XI[i].span), from=XP.filter(e=>(e.leads||[]).includes(id)&&e.span);
  show(`<p class="ey">(what we tried) · ${esc(n.when.toLowerCase())}</p><h3>${esc(n.title)}</h3>${art}
    <dl class="xd">${t.why?`<div><dt>why</dt><dd>${esc(t.why)}</dd></div>`:""}${t.saw?`<div><dt>saw</dt><dd>${esc(t.saw)}</dd></div>`:""}${t.then?`<div><dt>then</dt><dd>${esc(t.then)}</dd></div>`:""}</dl>
    ${from.length?row("(came from)",from.map(e=>`<button class="l" data-x="${e.id}">← ${esc(e.title)}</button>`).join("<br>")):""}
    ${leads.length?row("(led to)",leads.map(e=>`<button class="l" data-x="${e.id}">${esc(e.title)} →</button>`).join("<br>")):""}`,ret);
};
function openPhotos(ret){
  const w=Math.min(780,innerWidth)-56;
  show(`<p class="ey">(photographs)</p><h3>In the rooms</h3>${PH.map(ph=>{const s=skyItems().filter(p=>!p.vid&&inPh(p.d||p.dx,ph)); return s.length?`<p class="ey" style="margin:18px 0 6px">${ph.place.toLowerCase()}</p>${justify(s.map(p=>({ar:p.ar||4/3,html:`<img src="${M(p.src)}" data-full="${p.src}" alt="${p.call?"Screenshot of a call":"Photograph"}, ${esc(p.cap)}" class="zoom" data-cap="${esc(p.cap)}" loading="lazy">`})),w,110,4)}`:""}).join("")}`,ret,true);
}
function openVideo(id,ret){const v=PM.video.find(v=>v.id===id); show(`<p class="ey">(a few seconds, without sound) · ${dshort(v.date)}</p><video muted playsinline loop autoplay poster="${vpSrc(id)}" style="width:100%;margin-top:14px"><source src="${vdSrc(id)}" type="video/mp4"></video>`,ret);}
function openIll(ret){
  show(`<p class="ey">(illustrations)</p><h3>Sessions of the kind we ran at Dots</h3><p class="mono">made with our poster generator; not original posters, no dates. The programme itself is in the app's records.</p>
    <div class="illg">${[...DR.map(r=>`<figure><img src="${diSrc(r.id)}" alt="Reconstruction: ${esc(r.title)}" class="zoom" data-cap="Reconstruction · ${esc(r.title)} · ${esc(r.note)}" loading="lazy"><figcaption>reconstruction · ${esc(r.note)}</figcaption></figure>`),
      ...DI.map(d=>`<figure><img src="${diSrc(d.id)}" alt="Illustration, not an original poster: ${esc(d.title)} (${d.fmt})" class="zoom" data-cap="Illustration · ${esc(d.title)} · not an original poster; no date." loading="lazy"></figure>`)].join("")}</div>`,ret,true);
}
window.openProg=(day,ret)=>{
  const ev=DP.ev; if(!ev.length)return;
  const wkOf=d=>{const t=new Date(d+"T12:00:00Z"), k=(t.getUTCDay()+6)%7; t.setUTCDate(t.getUTCDate()-k); return t.toISOString().slice(0,10);};
  const weeks={}; ev.forEach(e=>(weeks[wkOf(e.d)]=weeks[wkOf(e.d)]||[]).push(e));
  const keys=Object.keys(weeks).sort(), w0=day?wkOf(day):null;
  const list=(ks)=>ks.map(k=>`<p class="ey" style="margin:18px 0 6px">week of ${dshort(k).toLowerCase()}</p><ul class="evl">${weeks[k].sort((a,b)=>(a.d+a.t)<(b.d+b.t)?-1:1).map(e=>`<li${day&&e.d===day?' style="color:var(--p)"':""}>${glyph(SHAPE[e.f[0].toUpperCase()+e.f.slice(1)]||"circle")} ${esc(e.ti)}<span class="mono">${dshort(e.d).replace(/ 20\d\d$/,"").toLowerCase()} · ${e.t} · ${e.f}</span></li>`).join("")}</ul>`).join("");
  const i=w0?keys.indexOf(w0):-1;
  show(`<p class="ey">(the programme at Dots · from the app's event records)</p><h3>${day?dshort(day):"January – March 2026"}</h3>
    <p class="mono">who came to each session is not recorded here.</p>
    ${day?list(keys.slice(Math.max(0,i),i+1)):list(keys)}
    ${day?`<div class="nav">${i>0?`<button data-day="${keys[i-1]}">← week before</button>`:"<span></span>"}${i<keys.length-1?`<button data-day="${keys[i+1]}">week after →</button>`:""}</div>`:""}`,ret,!day);
};
function openApp(ret){
  const F=[["circle","Circle","in person, peer to peer, through stories"],["square","Square","an activity: art, games, yoga, a workshop"],["triangle","Triangle","led by an expert, with the room's questions"],
    ["sphere","Sphere","a Circle, online"],["arc","Arc","one prompt, a small slice of a Circle"],["dash","Dash","a short check-in"],["dots","Dot","an open event at the house"],["floater","Floater","a topic floated to see who is interested"]];
  show(`<p class="ey">(the Dots app)</p><h3>A programme, a booking, a topic waiting for company</h3>
    ${DP.app?row("(what the code does)",`<ul class="fm">${DP.app.map(([k,v])=>`<li><b>${esc(k)}</b><span>${esc(v)}</span></li>`).join("")}</ul>`):""}
    ${row("(formats, as the app named them)",`<ul class="fm">${F.map(([sh,n,l])=>`<li>${glyph(sh)}<b>${n}</b><span>${esc(l)}</span></li>`).join("")}</ul>`)}
    ${row("(a map it drew)",`<img src="${afSrc(PAIR.soft)}" alt="A map drawn by the framework tool in the app" class="xa iso zoom" data-cap="Drawn by software in the Dots app">`)}
    <button class="l" data-prog="1">the programme, January – March 2026 →</button>`,ret,true);
  const b=$("[data-prog]",D); if(b) b.onclick=e=>{e.stopPropagation();openProg(null)};
}

const LB={items:[],i:0};
function lbEl(){ let lb=$(".lb"); if(lb)return lb;
  lb=document.createElement("div");lb.className="lb";lb.setAttribute("role","dialog");lb.setAttribute("aria-modal","true");lb.setAttribute("aria-label","Enlarged image");
  lb.innerHTML=`<button class="lb-x" aria-label="Close">(close) ×</button><button class="lb-p" aria-label="Previous">←</button><figure><img alt=""></figure><button class="lb-n" aria-label="Next">→</button><p></p>`;ROOT.append(lb);
  lb.addEventListener("click",e=>{const b=e.target.closest("[data-q]"); if(b){lb.classList.remove("on");openQ(b.dataset.q);return}
    if(e.target.closest(".lb-p")){lbGo(-1);return} if(e.target.closest(".lb-n")){lbGo(1);return} if(e.target.tagName!=="IMG")lbClose();});
  document.addEventListener("keydown",e=>{if(!lb.classList.contains("on"))return; if(e.key==="Escape")lbClose(); else if(e.key==="ArrowRight")lbGo(1); else if(e.key==="ArrowLeft")lbGo(-1);});
  let sx=null; lb.addEventListener("touchstart",e=>{sx=e.touches[0].clientX},{passive:true}); lb.addEventListener("touchend",e=>{if(sx==null)return; const dx=e.changedTouches[0].clientX-sx; if(Math.abs(dx)>50)lbGo(dx<0?1:-1); sx=null;});
  return lb;}
function lbClose(){const lb=$(".lb"); if(lb)lb.classList.remove("on"); if(LB.ret&&LB.ret.focus)LB.ret.focus({preventScroll:true});}
function lbGo(d){ if(LB.items.length<2)return; LB.i=(LB.i+d+LB.items.length)%LB.items.length; lbShow(); }
function lbShow(){ const lb=lbEl(), it=LB.items[LB.i], im=$("img",lb), n=LB.items.length;
  im.style.backgroundImage=it.th?`url("${it.th}")`:""; im.src=it.src; im.alt=it.cap;
  $("p",lb).innerHTML=esc(it.cap)+(n>1?` <span class="mono lb-c">${LB.i+1} / ${n}</span>`:"")+(it.qid&&QI[it.qid]?` · <button data-q="${it.qid}">open the question</button>`:"");
  lb.classList.toggle("seq",n>1);
  if(n>1){const nx=LB.items[(LB.i+1)%n]; const pre=new Image(); pre.src=nx.src;}   // only the next one, on demand
  if(!lb.classList.contains("on")){lb.classList.add("on"); $(".lb-x",lb).focus();} }
function lbSeq(items,i,ret){ if(!items.length)return; LB.items=items; LB.i=Math.max(0,i); LB.ret=ret||document.activeElement; lbShow(); }
function lightbox(src,cap,qid){ lbSeq([{src,cap,qid}],0); }
window.__lightbox=lightbox;
window.__pz={sky:()=>SKY,fld:()=>FLD,art:()=>Object.values(NODE).flatMap(n=>nodeArt(n).map(a=>a.src))};
document.addEventListener("click",e=>{const z=e.target.closest("img.zoom");if(z){e.stopPropagation();e.preventDefault();const k=z.dataset.qq||(z.closest("[data-q]")||{}).dataset?.q;
  const row=z.closest(".thumbs,.jr,.illg")?[...z.closest(".dr,.thumbs").querySelectorAll("img.zoom")]:[z];
  lbSeq(row.map(im=>({src:im.dataset.full||im.currentSrc||im.src,th:im.currentSrc||im.src,cap:im.dataset.cap||im.alt,qid:k&&QI[k]?k:null})),row.indexOf(z),z);}},true);

async function boot(){
  try{await Promise.all(["400 12px 'Inter Tight'","500 100px 'Inter Tight'","500 12px 'Inter Tight'","400 11px 'IBM Plex Mono'"].map(f=>document.fonts.load(f)));await document.fonts.ready}catch(e){}
  {const x14=XP.find(e=>e.id==="X14"); if(x14&&AF.fw.length) x14.span=[AF.fw[0].d,"2026-04-30"];}
  header(); opening(); drawer(); plate2(); plate3(); epilogue(); learnings(); credit();
  kgDraw();
  const fromHash=()=>{const h=location.hash.match(/^#q=(.+)$/); if(h&&QI[decodeURIComponent(h[1])]) openQ(decodeURIComponent(h[1]));};
  fromHash(); addEventListener("hashchange",fromHash);
  let rw=innerWidth,rt; addEventListener("resize",()=>{ clearTimeout(rt); rt=setTimeout(()=>{ kgDraw(); fbDraw(); if(Math.abs(innerWidth-rw)<40)return; rw=innerWidth; fields(); sky();},200); });
  addEventListener("load",()=>{kgDraw();});
}
boot();
})();

