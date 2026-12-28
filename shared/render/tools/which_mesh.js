// Names the mesh behind every part of a view: hides one at a time and sees which pixels change. Run it in the page (window.__app = { scene, camera, renderer, draw() }).
// What no mesh owns is in the ground's own maps.
(async()=>{const app=window.__app,W=300,H=200,cv=document.createElement('canvas');cv.width=W;cv.height=H;const x=cv.getContext('2d',{willReadFrequently:true});
const grab=()=>{app.post&&app.post.cut();app.draw();x.drawImage(app.renderer.domElement,0,0,W,H);return x.getImageData(0,0,W,H).data.slice()};
grab();grab();const base=grab(),again=grab();let nz=0;for(let i=0;i<base.length;i+=4)nz+=Math.abs(base[i]-again[i])>6;
const out=['noise '+nz];const list=[];app.scene.traverse(o=>{if((o.isMesh||o.isPoints||o.isLine||o.isSprite)&&o.visible){let p=o,v=true;while(p){v=v&&p.visible;p=p.parent}if(v)list.push(o)}});
const fr=new (await import('three')).Frustum(),T=await import('three');fr.setFromProjectionMatrix(new T.Matrix4().multiplyMatrices(app.camera.projectionMatrix,app.camera.matrixWorldInverse));
for(const o of list){if(o.frustumCulled&&!fr.intersectsObject(o))continue;o.visible=false;const d=grab();o.visible=true;let n=0,x0=W,x1=0,y0=H,y1=0;for(let i=0;i<d.length;i+=4)if(Math.abs(d[i]-base[i])+Math.abs(d[i+1]-base[i+1])>14){n++;const px=(i/4)%W,py=(i/4/W)|0;x0=Math.min(x0,px);x1=Math.max(x1,px);y0=Math.min(y0,py);y1=Math.max(y1,py)}
if(n>3)out.push(`${o.name||o.parent?.name||'?'} [${o.parent?.name||''}/${o.parent?.parent?.name||''}] mat ${[].concat(o.material)[0].name||[].concat(o.material)[0].type} n${n} px ${x0}-${x1},${y0}-${y1}`)}
return list.length+' meshes\n'+out.join('\n')})()
