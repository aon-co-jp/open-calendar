const {chromium}=require('playwright-core');
const assert=require('node:assert/strict');
(async()=>{
const browser=await chromium.launch({channel:'msedge',headless:true});
const url='https://easy-web.tokyo/open-calendar/';
let errors=[];
try{
const open=async()=>{
 const page=await browser.newPage({viewport:{width:375,height:810}});
 page.on('pageerror',e=>errors.push(e.name));
 page.on('response',r=>{if(r.status()>=400)console.log(r.status(),new URL(r.url()).pathname)});
 await page.goto(url);await page.click('summary',{timeout:6000});
 return page;
};
async function act(p,button,pattern){
 await p.click('#'+button,{timeout:5000});
 await p.waitForFunction(()=>!document.getElementById('controls').disabled,null,{timeout:18000});
 const s=await p.innerText('#syncStatus');console.log(button,s);
 assert.match(s,pattern);
}
const a=await open(),b=await open();
await a.click('#newCode');const secret=await a.inputValue('#syncCode');
assert.equal(secret.length,44);
await a.fill('#eventTitle','Synthetic event');await a.click('#applyEvent');
await a.click('[aria-current=date]');
await act(a,'syncSave',/保存しました|Encrypted/);
await b.fill('#syncCode',secret);
await act(b,'syncRead',/読み込みました|Loaded/);
assert.equal(await b.inputValue('#eventTitle'),'Synthetic event');
assert.equal(await b.locator('[aria-pressed=true]').count(),1);
await b.fill('#eventTitle','Synthetic change');await b.click('#applyEvent');
await act(b,'syncSave',/保存しました|Encrypted/);
await act(a,'syncSave',/別の端末|Another device/);
b.once('dialog',dialog=>dialog.accept());
await act(b,'syncRemove',/削除しました|Deleted/);
await act(a,'syncRead',/ありません|No saved/);
assert.equal(await b.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
assert.deepEqual(errors,[]);
console.log('Two isolated browsers, conflict and deletion verified');
}finally{await browser.close()}
})().catch(e=>{console.error(e.message.slice(0,220));process.exitCode=1});
