// node vis.js year [inside|round|both]: which buildings, trees and ground can be seen from the seats, the field and the streets round it
const {chromium}=require('playwright');const http=require('http'),fs=require('fs'),path=require('path');
const T={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.png':'image/png','.jpg':'image/jpeg','.woff2':'font/woff2'};const R=process.env.ROOT||'/home/user/the-flats';const year=+process.argv[2];
const s=http.createServer((a,b)=>{let f=path.join(R,decodeURI(a.url.split('?')[0]));if(f.endsWith('/'))f+='index.html';fs.readFile(f,(e,d)=>{b.writeHead(e?404:200,{'content-type':T[path.extname(f)]||'application/octet-stream'});b.end(d)})}).listen(0,async()=>{
const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});const c=await b.newContext({viewport:{width:300,height:300},deviceScaleFactor:1,hasTouch:true,isMobile:true});const p=await c.newPage();p.on('pageerror',e=>console.log('ERR',e.message));
await p.goto(`http://localhost:${s.address().port}/gatech/?auto=0`);await p.waitForFunction('window.__ready',null,{timeout:100000});
const r=await p.evaluate(async(year)=>{const a=window.__app;a.renderer.setAnimationLoop(null);const T3=await import(performance.getEntriesByType('resource').map(e=>e.name).find(n=>/three\.module/.test(n)));
const D=a.draw;a.draw=()=>{};const E=a.explore;E.hold();a.clock.set(year);E.setCrowd(false);await E.go('outside',null,true);for(let i=0;i<8;i++){a.step();await new Promise(r=>setTimeout(r,10))}
const H=(x,z)=>a.terrain.heightAt(x,z),F=[a.terrain.field.cx,a.terrain.field.cz],gy=H(...F);
// eyes
const all=[];for(const m of E.shownStands()){const l=E.seatsIn(m);for(let i=0;i<l.length;i+=3)all.push([l[i],l[i+1]+1.2,l[i+2]])}
const eyes=[];for(let k=0;k<16;k++){let hi=null,lo=null;for(const q of all){const g=Math.atan2(q[2]-F[1],q[0]-F[0]);if(Math.floor((g+Math.PI)/(2*Math.PI)*16)%16!==k)continue;if(!hi||q[1]>hi[1])hi=q;if(!lo||Math.abs(q[1]-gy-9)<Math.abs(lo[1]-gy-9))lo=q}if(hi){eyes.push(['seat',...hi]);if(k%4===0)eyes.push(['seat',...lo])}}
eyes.push(['field',F[0],gy+1.7,F[1]],['field',F[0],gy+1.7,F[1]-45],['field',F[0],gy+1.7,F[1]+45]);
for(const [x,z] of [[88,-147],[176,-147],[264,-147],[264,0],[264,60],[264,154],[176,154],[88,154],[88,60],[88,0]])eyes.push(['street',x,H(x,z)+1.7,z]);
const N=384,rt=new T3.WebGLRenderTarget(N,N,{depthTexture:new T3.DepthTexture(N,N,T3.UnsignedIntType)}),out=new T3.WebGLRenderTarget(N,N,{type:T3.FloatType,format:T3.RGBAFormat});
const cam=new T3.PerspectiveCamera(90,1,0.3,14000);const q=new T3.Mesh(new T3.PlaneGeometry(2,2),new T3.ShaderMaterial({uniforms:{d:{value:rt.depthTexture}},vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:`varying vec2 v;uniform sampler2D d;void main(){float z=texture2D(d,v).x;gl_FragColor=vec4(z>=1.0?1e6:(14000.0*0.3)/(14000.0-z*(14000.0-0.3)));}`,depthTest:false,depthWrite:false}));q.frustumCulled=false;const qs=new T3.Scene();qs.add(q);
for(const o of [a.trees,a.people,a.traffic,a.cars,a.lampPosts,a.grass?.mesh,a.crowd?.group,a.clouds?.mesh,a.stars,a.humans?.group,a.floodGlow?.mesh])if(o){o.visible=false;o.traverse?.(m=>m.layers.set(5))}
a.renderer.shadowMap.autoUpdate=false;a.renderer.shadowMap.needsUpdate=false;
const P=[];a.records.forEach((r,i)=>{if(!(r.built<=year&&r.gone>year)&&!(r.undated&&year>=2026))return;const o=r.polys[0][0],st=Math.max(1,Math.floor(o.length/8));const top=r.base+r.h;for(let k=0;k<o.length;k+=st){P.push([0,i,o[k][0],top-0.3,o[k][1]]);P.push([0,i,o[k][0],r.base+r.h*0.6,o[k][1]])}P.push([0,i,r.cx,top+(r.rise||0),r.cz])});
let tn=0;a.trees.traverse(o=>{if(o.name==='trees-far'){const b=o.geometry.attributes.aBase.array,d=o.geometry.attributes.aDim.array;for(let i=0;i<b.length/3;i++){P.push([1,Math.round(b[i*3])+','+Math.round(b[i*3+2]),b[i*3],b[i*3+1]+d[i*4+1]*0.85,b[i*3+2]]);tn++}}});
for(let x=-2000;x<=2400;x+=50)for(let z=-2400;z<=2600;z+=50)P.push([2,x+','+z,x,H(x,z)+0.5,z]);
const seen={};const buf=new Float32Array(N*N*4),v=new T3.Vector3();let views=0;
for(const [kind,ex,ey,ez] of eyes)for(let h=0;h<4;h++){cam.position.set(ex,ey,ez);cam.rotation.set(0,h*Math.PI/2,0);cam.updateMatrixWorld();cam.updateProjectionMatrix();a.renderer.setRenderTarget(rt);a.renderer.clear();a.renderer.render(a.scene,cam);a.renderer.setRenderTarget(out);a.renderer.render(qs,cam);a.renderer.readRenderTargetPixels(out,0,0,N,N,buf);views++;
for(const [t,id,x,y,z] of P){v.set(x,y,z).applyMatrix4(cam.matrixWorldInverse);const d=-v.z;if(d<1)continue;const u=v.x/d,w=v.y/d;if(Math.abs(u)>=.99||Math.abs(w)>=.99)continue;const i=Math.floor((u*.5+.5)*N),j=Math.floor((w*.5+.5)*N);let m=0;for(let A=-1;A<2;A++)for(let B=0;B<2;B++){const I=Math.min(N-1,Math.max(0,i+A)),J=Math.min(N-1,j+B);m=Math.max(m,buf[(J*N+I)*4])}if(d<m*1.01+2){const k=t+'|'+id;(seen[k]??={})[kind]=(seen[k][kind]||0)+1}}
await new Promise(r=>setTimeout(r,0))}
a.renderer.setRenderTarget(null);
const rec=a.records.map((r,i)=>({i,id:r.id,part:r.partOf,sky:!!r.sky,x:Math.round(r.cx),z:Math.round(r.cz),h:Math.round(r.h+(r.rise||0)),n:r.name,s:seen['0|'+i]})).filter(r=>r.s);
return {views,eyes:eyes.length,standing:new Set(P.filter(p=>!p[0]).map(p=>p[1])).size,rec,trees:Object.entries(seen).filter(([k])=>k[0]==='1').map(([k,v])=>[k.slice(2),v]),tn,ground:Object.entries(seen).filter(([k])=>k[0]==='2').map(([k,v])=>[k.slice(2),v])}},year);
fs.writeFileSync(`vis/${year}.json`,JSON.stringify(r));console.log(year,r.views,'eyes',r.eyes,'standing',r.standing,'seen',r.rec.length,'trees',r.trees.length,'of',r.tn);await b.close();s.close();process.exit()});
