// Reproduces every modelled number in the paper from index.html. Run: node paper/experiments.mjs [seeds]
import fs from 'node:fs';import vm from 'node:vm';
const dir=new URL('.',import.meta.url),html=fs.readFileSync(new URL('../index.html',dir),'utf8');
const code=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].pop()[1];
const val={};for(const m of html.matchAll(/<input[^>]*id="([^"]+)"[^>]*?(?:value="([^"]*)")?[^>]*>/g)){const v=m[0].match(/value="([^"]*)"/);val[m[1]]=v?v[1]:''}
for(const m of html.matchAll(/<select[^>]*id="([^"]+)"[\s\S]*?<option value="([^"]*)"/g))val[m[1]]=m[2];
const el={};const mk=id=>el[id]??=new Proxy({value:val[id]??'',checked:true,style:{},dataset:{},classList:{add(){},remove(){},toggle(){}}},{get:(t,k)=>k in t?t[k]:()=>{},set:(t,k,v)=>(t[k]=v,true)});
const any=()=>new Proxy(function(){},{get:(t,k)=>k===Symbol.toPrimitive?()=>'':any(),apply:()=>any(),construct:()=>any()});
const ctx=vm.createContext({document:{getElementById:mk,querySelector:()=>null,querySelectorAll:()=>[],createElement:()=>any()},maplibregl:any(),MutationObserver:class{observe(){}},ResizeObserver:class{observe(){}},window:any(),localStorage:any(),setTimeout(){},requestAnimationFrame(){},console:{warn(){},log(){}},location:{hash:'',href:''},URLSearchParams,performance});
vm.runInContext(code+`;globalThis.M={HUB,makeDemoStops,optimiseTrips,splitStops,nearestOrder,estRoadKm,havKm,tripPoints,evalScenario,allocateScenario,readRules,applyBoundary,getGlecInputs}`,ctx);
const M=ctx.M,S=+(process.argv[2]||100),EF_D=3.48;
const set=o=>{for(const k in o)mk(k).value=String(o[k]);M.readRules()};
const q=(a,p)=>{const s=[...a].sort((x,y)=>x-y),i=(s.length-1)*p,f=Math.floor(i);return s[f]+(s[Math.min(f+1,s.length-1)]-s[f])*(i-f)};
const mean=a=>a.reduce((x,y)=>x+y,0)/a.length,band=a=>({mean:mean(a),lo:q(a,.05),hi:q(a,.95)});
const cache={};const run=(n,ppd=1,opt,key='')=>{const k=[n,ppd,key].join();cache[k]??=Array.from({length:S},(_,i)=>M.allocateScenario(n,ppd,1000+i));return cache[k].map(a=>M.evalScenario(a,opt))};
const summary=r=>({redSd:Math.sqrt(mean(r.map(x=>x.reductionPct**2))-mean(r.map(x=>x.reductionPct))**2),smc:band(r.map(x=>x.elecGPerParcel)),diesel:band(r.map(x=>x.baseGPerParcel)),red:band(r.map(x=>x.reductionPct)),maxH:band(r.map(x=>x.maxHours)),feasible:mean(r.map(x=>+x.timeFeasible))*100,win:mean(r.map(x=>+(x.elecKg<x.baseKg)))*100,reloads:mean(r.map(x=>x.reloads)),bikeKm:mean(r.map(x=>x.bikeKm)),vanKm:mean(r.map(x=>x.vanKm)),baseKm:mean(r.map(x=>x.baseKm)),savedKg:mean(r.map(x=>x.baseKg-x.elecKg))});
const N=[3,4,5,6,8,10,12,15,20,25,30,40,50,60,70,80,90,100,108,110,115,120,130,140,150,160],out={seeds:S};
M.readRules();
const calib=process.env.ROAD?+process.env.ROAD:2.0,O=x=>({roadFactor:calib,...x});out.roadFactor=calib;
out.volume=N.map(n=>({n,...summary(run(n,1,O()))}));
const cross=opt=>{let prev=null;for(const n of N){const r=run(n,1,O(opt)),d=mean(r.map(x=>x.elecKg-x.baseKg));if(prev&&prev.d>0&&d<=0)return prev.n+(n-prev.n)*prev.d/(prev.d-d);if(!prev&&d<=0)return '<'+n;prev={n,d}}return null};
const I=x=>({inputs:x});
out.breakEven={};for(const [g,ef] of [['DE 2025',.406],['plan',.44],['future',.2],['green',.04]])for(const hub of [4,14,28,56])out.breakEven[`${g}|hub ${hub}`]=cross(I({electricityEf:ef,hubKwh:hub}));
out.grid=[['UBA 2025',.406],['Plan',.44],['Illustrative 0.200',.2],['Green 0.040',.04]].map(([g,ef])=>({g,ef,...summary(run(108,1,O(I({electricityEf:ef}))))}));
const alt={evanKwhKm:.30,ebikeKwhKm:.03};
out.special={munichEnergy:{be:cross(I(alt)),at108:summary(run(108,1,O(I(alt))))},adverse:{be:cross(I({...alt,hubKwh:56,electricityEf:.44,dieselL100:8})),at108:summary(run(108,1,O(I({...alt,hubKwh:56,electricityEf:.44,dieselL100:8}))))}};
// modelling choices, added one at a time (108 deliveries)
const nnKm=(items,cap)=>{let k=0,o=M.nearestOrder(items);for(let i=0;i<o.length;i+=cap){const p=[M.HUB,...o.slice(i,i+cap),M.HUB];for(let j=0;j<p.length-1;j++)k+=M.havKm(p[j],p[j+1])*calib}return k};
{const res={A:[],B:[],C:[],D:[]},gi=M.getGlecInputs();
 set({'bike-capacity':9999,'van-capacity':9999});const single=Array.from({length:S},(_,i)=>M.allocateScenario(108,1,1000+i));set({'bike-capacity':12,'van-capacity':45});const multi=(run(108),cache['108,1,']);
 for(let i=0;i<S;i++){const nn=nnKm(single[i].arr,45)*gi.dieselL100/100*EF_D;const el=(a,h)=>M.evalScenario(Object.assign({},a,{baseCap:undefined}),O(I({hubKwh:h})));
  const a=el(single[i],4),b=el(multi[i],4),d=el(multi[i],28);res.A.push(100*(1-a.elecKg/nn));res.B.push(100*(1-b.elecKg/nn));res.C.push(b.reductionPct);res.D.push(d.reductionPct)}
 out.choices=Object.fromEntries(Object.entries(res).map(([k,v])=>[k,band(v)]))}
{const gi=M.getGlecInputs(),base=summary(run(108,1,O())),P={hubKwh:f=>I({hubKwh:gi.hubKwh*f}),gridEf:f=>I({electricityEf:gi.electricityEf*f}),dieselL100:f=>I({dieselL100:gi.dieselL100*f}),evanKwhKm:f=>I({evanKwhKm:gi.evanKwhKm*f}),ebikeKwhKm:f=>I({ebikeKwhKm:gi.ebikeKwhKm*f}),roadFactor:f=>({roadFactor:calib*f}),serviceMin:f=>({serviceMin:7.5*f}),reloadMin:f=>({reloadMin:10*f}),bikeKmh:f=>({bikeKmh:15*f}),vanKmh:f=>({vanKmh:28*f})};
 out.sens={base:{red:base.red.mean,maxH:base.maxH.mean,feasible:base.feasible},rows:Object.entries(P).map(([k,f])=>{const l=summary(run(108,1,{...O(),...f(.8)})),h=summary(run(108,1,{...O(),...f(1.2)}));return {k,redLo:l.red.mean,redHi:h.red.mean,hLo:l.maxH.mean,hHi:h.maxH.mean,feLo:l.feasible,feHi:h.feasible}})};
 // diesel van capacity needs new baseline trips
 out.vanCap=[20,45,90].map(c=>{const r=Array.from({length:S},(_,i)=>{const a=cache['108,1,'][i];return M.evalScenario({...a,baseCap:undefined},O(I({baselineCap:c})))});return {c,...summary(r)}})}
out.fleet=[[4,0],[3,1],[2,2],[1,3],[0,3]].map(([b,v])=>{set({'fleet-bikes':b,'fleet-vans':v});return {b,v,...summary(run(108,1,O(),`f${b}${v}`))}});set({'fleet-bikes':3,'fleet-vans':1});
out.objective=['balanced','time','co2'].map(o=>{set({'rule-objective':o});return {o,...summary(run(108,1,O(),o))}});set({'rule-objective':'balanced'});
out.ppd=[1,2,3].map(p=>({p,...summary(run(108,p,O()))}));
fs.writeFileSync(new URL(process.env.OUT||'results.json',dir),JSON.stringify(out,null,1));
const f=x=>typeof x==='number'?+x.toFixed(1):x;
console.log('n smc[lo,hi] diesel[lo,hi] red[lo,hi] maxH[hi] feas win reloads bike van base saved');out.volume.forEach(v=>console.log(v.n,[v.smc.mean,v.smc.lo,v.smc.hi].map(f)+'',[v.diesel.mean,v.diesel.lo,v.diesel.hi].map(f)+'',[v.red.mean,v.red.lo,v.red.hi].map(f)+'',[v.maxH.mean,v.maxH.hi].map(x=>x.toFixed(2))+'',f(v.feasible),f(v.win),f(v.reloads),f(v.bikeKm),f(v.vanKm),f(v.baseKm),f(v.savedKg)));
console.log(out.breakEven);const br=v=>[v.red.mean,v.red.lo,v.red.hi,v.smc.mean,v.diesel.mean,v.maxH.mean,v.feasible,v.baseKm].map(f)+'';
for(const [k,v] of Object.entries(out.special))console.log(k,v.be,br(v.at108));console.log('SE red108',out.volume.find(v=>v.n===108).redSd/Math.sqrt(S));
for(const k of ['grid','vanCap','fleet','objective','ppd'])out[k].forEach(v=>console.log(k,v.g??v.c??v.o??v.p??v.b+'+'+v.v,br(v)));console.log('choices',Object.entries(out.choices).map(([k,v])=>k+' '+[v.mean,v.lo,v.hi].map(f)));console.log(out.sens.base);out.sens.rows.forEach(r=>console.log(r.k,Object.values(r).slice(1).map(x=>x.toFixed(2))+''));
