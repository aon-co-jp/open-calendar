const {chromium}=require('playwright-core');
const assert=require('node:assert/strict');
(async()=>{
  const browser=await chromium.launch({channel:'msedge',headless:true});
  try {
    const page=await browser.newPage();
    page.on('pageerror',e=>{throw e});
    await page.clock.install({time:new Date(2027,11,31,23,59,45)});
    await page.goto(require('node:url').pathToFileURL('web/index.html').href);
    assert.equal(await page.locator('section').count(),3);
    assert.equal(await page.title(),'壁カレ（オープン・ソース版）');
    assert.equal(await page.locator('#brand').textContent(),await page.title());
    await page.focus('[id="2028-01-31"]');
    await page.keyboard.press('ArrowRight');
    assert.equal(await page.evaluate(()=>document.activeElement.id),'2028-02-01');
    await page.keyboard.press('ArrowUp');
    assert.equal(await page.evaluate(()=>document.activeElement.id),'2028-01-25');
    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('ArrowLeft');
    assert.equal(await page.evaluate(()=>document.activeElement.id),'2028-01-31');
    assert.equal(await page.locator('[aria-pressed=true]').count(),0);
    await page.click('[id="2027-12-15"]');
    await page.focus('[id="2028-01-31"]');
    await page.keyboard.down('Shift');
    await page.keyboard.press('ArrowRight');
    assert.equal(await page.evaluate(()=>document.activeElement.id),'2028-02-01');
    assert.equal(await page.locator('[aria-pressed=true]').count(),3);
    await page.keyboard.press('ArrowLeft');
    assert.equal(await page.locator('[aria-pressed=true]').count(),2);
    assert.equal(await page.locator('[id="2027-12-15"]').getAttribute('aria-pressed'),'true');
    await page.keyboard.up('Shift');
    await page.click('#clear');
    assert.equal(await page.locator('[aria-pressed=true]').count(),0);
    await page.click('#today');
    await page.click('[id="2027-12-30"]');
    await page.click('[id="2028-01-02"]',{modifiers:['Shift']});
    assert.equal(await page.locator('[aria-pressed=true]').count(),4);
    await page.clock.fastForward(35000);
    assert.equal(await page.locator('[aria-current]').getAttribute('id'),'2028-01-01');
    const csv=require('node:fs').readFileSync('data/holidays.rjson','utf8');
    const records=[...csv.matchAll(/"(\d{4})-(\d\d)-(\d\d)": "([^"]+)"/g)];
    assert.ok(records.length>=1067);
    const raw='国民の祝日,名称\n'+records.map(([,y,m,d,n])=>[y,m,d].join('/')+','+n).join('\n');
    await page.evaluate(text=>{const data=parseCalendar(text,holidays);if(!data['2027-03-22'])throw Error('missing holiday')},raw);
    if (process.env.HOLIDAY_CSV) {
      const encoded=require('node:fs').readFileSync(process.env.HOLIDAY_CSV).toString('base64');
      await page.evaluate(value=>acceptEncodedCSV(value),encoded);
      assert.ok(await page.evaluate(()=>localStorage.getItem('jpCSV').includes('元日')));
    }
    await page.click('#language');
    await page.setViewportSize({width:360,height:740});
    assert.equal(await page.evaluate(()=>document.body.scrollWidth<=innerWidth),true);
    assert.match(await page.locator('footer').innerText(),/2029-12-31/);
    console.log('Edge rollover and mobile layout passed');
  } finally {await browser.close()}
})();
