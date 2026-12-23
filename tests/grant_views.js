// Load a page in still mode, run a snippet in it, render one frame and screenshot.
// usage: node probe.js <url-path> <out.png> "<js to run>" [w h]
const { chromium } = require('playwright');
const fs = require('fs'), pathm = require('path');
const ROOT = require('path').resolve(__dirname, '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.css': 'text/css', '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml' };
async function serve(page) {
  await page.route('http://localhost:8123/**', (route) => {
    const u = new URL(route.request().url());
    let f = pathm.join(ROOT, decodeURIComponent(u.pathname));
    if (f.endsWith('/')) f += 'index.html';
    if (!fs.existsSync(f)) return route.fulfill({ status: 404, body: 'not found' });
    route.fulfill({ status: 200, body: fs.readFileSync(f), headers: { 'content-type': TYPES[pathm.extname(f)] || 'application/octet-stream' } });
  });
}
// Run with CHROMIUM=/path/to/chromium node tests/grant_views.js OUT [years] [widths] [views]
(async()=>{
 const [dir,ys='1911,1925,1950,1970,1987,2003,2026',ws='960,390',vs='air,seat,street']=process.argv.slice(2);
 fs.mkdirSync(dir,{recursive:true});
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--enable-unsafe-swiftshader']});
 try {
  for (const width of ws.split(',').map(Number)) {
   const height=width===390?760:600;
   const page=await browser.newPage({viewport:{width,height},isMobile:width===390,hasTouch:width===390});
   await serve(page);
   page.on('pageerror',e=>console.error(e));
   page.on('console',m=>{if(m.type()==='error') console.error(m.text().slice(0,400));});
   await page.goto('http://localhost:8123/gatech/?still=1&year=2026&skyvis=0');
   await page.waitForFunction(()=>window.__stillDone||window.__error,null,{timeout:300000});
   console.log(await page.evaluate(()=>{
    if(window.__error) throw Error(window.__error);
    const a=window.__app,t=a.terrain;
    a.renderer.setPixelRatio(1);
    a.renderer.setSize(innerWidth,innerHeight);
    return [[177,14],[252,20],[252,60],[145,-88],[145,-103],[115,-99],[178,140],[96,69],[107,-68]].map(([x,z])=>[x,z,t.heightAt(x,z)-t.heightAt(177,14)]);
   }));
   for(const year of ys.split(',').map(Number)) for(const view of vs.split(',')){
    const result=await page.evaluate(async({year,view,vsFirst})=>{
      const a=window.__app,c=a.camera,t=a.terrain,models=a.landmarks.models;
      const gy=t.heightAt(177.1,14.45);
      const modern=year>=2003,old=year<1947;
      const street=modern?[250.3,23]:year>=1947?[91,78]:year>=1925?[201,153]:[151,89];
      const [pos,aim]={
       air:[[303,179,-165],[176,5,14]],
       seat:modern?[[173,7.56,83],[137,10,-30]]:year===1911?[[137,3,55],[200,1,47]]:old?[[122,6.8,10],[212,4,40]]:[[130,7.4,13],[231,5,25]],
       street:[[street[0],t.heightAt(...street,0,year)-gy+1.7,street[1]],modern?[243,5,10]:year>=1947?[109,7,68]:year>=1925?[175,5,135]:[136,2,60]],
       field:[[177,1.7,14],[131,9,10]],
       north:[[135,2,-106],[147,11,-77]],
       gate:[[256,5,58],[243,7,52]],
       south:[[171,6,-51],[177,13,91]]
      }[view];
      c.position.set(pos[0],gy+pos[1],pos[2]);
      a.controls.target.set(aim[0],gy+aim[1],aim[2]);
      c.lookAt(a.controls.target); c.clearViewOffset(); c.fov=view==='air'?57:68;
      c.aspect=innerWidth/innerHeight; c.updateProjectionMatrix(); c.updateMatrixWorld();
      a.syncYear(year); a.landmarks.update(year);
      while(models.list.some(m=>m.state==='loading')) await new Promise(r=>setTimeout(r,60));
      if(models.list.some(m=>m.state==='failed')) throw Error('model failed');
      a.renderer.shadowMap.needsUpdate=view===vsFirst || view==='air';
      a.draw(c);
      let n=0;
      a.landmarks.group.traverseVisible(o=>{if(o.isMesh) n+=(o.geometry.index||o.geometry.attributes.position).count/3*(o.isInstancedMesh?o.count:1);});
      return [a.renderer.domElement.toDataURL('image/jpeg',.93),n,models.list.filter(m=>m.obj?.visible).map(m=>m.file)];
    },{year,view,vsFirst:vs.split(',')[0]});
    const name=year+'-'+view+'-'+width;
    fs.writeFileSync(pathm.join(dir,name+'.jpg'),Buffer.from(result[0].split(',')[1],'base64'));
    console.log(name,result[1],result[2].join(' '));
   }
   await page.close();
  }
 } finally {await browser.close();}
})();
