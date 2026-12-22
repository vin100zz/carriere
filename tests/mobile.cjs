// Vérifie les deux thèmes et la navigation sans modifier une vraie sauvegarde.
// node tests/mobile.cjs [dossier de captures]
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const path=require('node:path');
const shots=process.argv[2];

async function run(browser){
 const E=await import('../js/engine.js');
 E.load(require('../data/world.json'));
 const season=E.create({prenom:'Noé',nom:'Martin',nation:'FR',pos:'BU',seed:7});
 E.signAcademy(season,1);
 Object.assign(season,{club:866,an:2029,travail:[0,2]});
 const penalty=structuredClone(season);
 E.open(penalty,'penalty',{ami:'Amine',adversaire:865});
 const market={...season,step:'mercato',offres:[
  {id:858,salaire:85000,part:.8,fin:2033},
  {id:826,salaire:120000,part:.25,fin:2032}
 ],reste:{id:866,salaire:68000,part:.5,fin:2031}};
 const page=await browser.newPage({isMobile:true,hasTouch:true,serviceWorkers:'block',reducedMotion:'reduce'});
 const errors=[];
 page.on('pageerror',err=>errors.push(err.message));
 await page.route('http://localhost/**',route=>{
  const file=new URL(route.request().url()).pathname.slice(1)||'index.html';
  return route.fulfill({path:path.join(__dirname,'..',file)});
 });
 await page.goto('http://localhost/');
 await page.waitForSelector('.swatches');
 await page.fill('#nom','Dupont');
 await page.tap('[data-do=theme]');
 assert.equal(await page.inputValue('#nom'),'Dupont');
 await page.reload();
 assert.ok(await page.locator('html.light').count());
 for(const state of [season,penalty,market]){
  await page.evaluate(s=>localStorage.setItem('carriere:partie',JSON.stringify(s)),state);
  await page.reload();
  await page.waitForSelector('.tabs');
  await page.evaluate(()=>document.fonts.ready);
  for(const [width,height] of [[320,568],[360,740],[390,844],[448,865]]){
   await page.setViewportSize({width,height});
   for(const theme of ['jour','nuit']){
    assert.equal(await page.locator('html.light').count(),Number(theme==='jour'));
    const issues=await page.evaluate(()=>{
     const bad=[];
     for(const el of document.querySelectorAll('.view,.body,.work,.facts,.relations,.tabs,.comp,button')){
      if(!el.offsetWidth)continue;
      if(el.matches(".comp")&&getComputedStyle(el).color===getComputedStyle(el).backgroundColor)bad.push("badge illisible");
      if(el.scrollWidth>el.clientWidth+1)bad.push(el.className+' déborde');
      if(el.matches('button')&&(el.offsetWidth<48||el.offsetHeight<48))bad.push(el.innerText+' trop petit');
     }
     if(document.querySelector('.tabs').getBoundingClientRect().bottom>innerHeight+1)bad.push('navigation masquée');
     return bad;
    });
    assert.deepEqual(issues,[],state.step+' '+width+' '+theme+' '+issues.join(', '));
    if(shots&&width===390){
     await page.waitForFunction(()=>[...document.images].every(img=>img.complete&&img.naturalWidth>1));
     await page.screenshot({path:path.join(shots,theme+'-'+state.step+'.png')});
    }
    await page.tap('[data-do=theme]');
   }
  }
  for(const action of ['career','collection']){
   await page.tap('.tabs [data-do='+action+']');
   await page.tap('#sheet [data-do=close]');
  }
  assert.deepEqual(await page.evaluate(()=>JSON.parse(localStorage.getItem('carriere:partie'))),JSON.parse(JSON.stringify(state)));
  if(state===penalty){
   await page.tap('[data-do=answer][data-v="1"]');
   assert.equal(await page.innerText('.match strong'),'2 – 1');
  }
 }
 assert.deepEqual(errors,[]);
 console.log('3 écrans × 4 tailles × 2 thèmes, navigation et sauvegarde vérifiées.');
}
(async()=>{const browser=await chromium.launch();try{await run(browser)}finally{await browser.close()}})().catch(e=>{console.error(e);process.exitCode=1});
