const {chromium}=require('playwright'),fs=require('fs'),{execSync}=require('child_process');
(async()=>{
 const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']}),p=await b.newPage();
 await p.goto('http://localhost:8123/index.html');await p.waitForFunction(()=>typeof V!=='undefined'&&V&&V.rides&&V.boat,null,{timeout:60000});
 const D=await p.evaluate(()=>{const o=x=>Object.values(x);return {STOPS:o(STOPS).map(s=>s[0]),FURN:o(FURN).map(s=>s[0]),FOOD:o(FOOD).map(s=>s[0]),RECIPE:o(RECIPE).map(s=>[s[0],s[1].map(k=>FOOD[k][0])]),SHOP:SHOP.map(s=>[s[1],s[3],s[4]]),SONGS:o(SONGS).map(s=>s[0]),TPL:TPL.map(s=>s[0]),CN,TOOLS:o(TOOLS),LABN:o(LABN),PARTS:[RP,CP].flatMap(q=>o(q).flatMap(o).map(x=>x?.[0])).filter(x=>typeof x==='string'),SLOTS:o(SLOTS).flatMap(s=>[s[0],...o(s[1]).map(x=>x[0])]),BUILDS:BUILDS.map(x=>x[0]),ISLES:ISLES.map(x=>x[0]),FISH:FISH.map(x=>x[0]),FR:o(FR).map(f=>[f.name,f.call]),NAMES,NK,NC,NS,NUMK,NUM:o(NUM),NJ:[...Array(13).keys()].map(i=>NJ(i)),foods:foods.map(x=>x[0]),hello:V.rides.map(r=>r.hello),labParts:[]}});
 const P=await p.evaluate(()=>{const r=[];for(const k of ['robot','car']){labKind=k;for(const t of Object.values(parts()))for(const v of Object.values(t))r.push(typeof v==='string'?v:v[0])}return r}).catch(e=>String(e));D.P2=P;
 fs.writeFileSync('data.json',JSON.stringify(D,null,0));await b.close()})()
