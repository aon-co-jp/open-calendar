const test=require('node:test');
const assert=require('node:assert/strict');
const {monthDates,key,select}=require('../web/dates');
const {deadline,through,parseCalendar}=require('../web/update');
const holidays=require('../web/holidays');
test('all days through the end of next year',()=>{
  const year=new Date().getFullYear()+1;
  for(let y=2027;y<=Math.max(2028,year);y++){
    const days=Array.from({length:12},(_,m)=>monthDates(y,m)).flat().map(key);
    assert.equal(days.length,(Date.UTC(y+1,0)-Date.UTC(y,0))/86400000);
    assert.equal(new Set(days).size,days.length);
    assert.equal(days.at(-1),deadline(new Date(y-1,0,1)));
    assert.equal(key(monthDates(y,12)[0]),(y+1)+'-01-01');
  }
});
test('Japanese holidays and year rollover',()=>{
  assert.equal(holidays['2026-09-22'],'休日');
  assert.equal(holidays['2027-03-22'],'休日');
  assert.ok(through(holidays)>='2027-12-31');
  assert.equal(deadline(new Date(2026,11,31)),'2027-12-31');
  assert.equal(deadline(new Date(2027,0,1)),'2028-12-31');
});
test('reject rollback, malformed and truncated data, accept complete new year',()=>{
  const base={'2027-01-01':'元日'};
  const csv='国民の祝日,名称\n2027/1/1,元日\n';
  for(const bad of ['2028/1/1,元日','2027/2/30,休日','2027/1/1,休日','broken'])
    assert.throws(()=>parseCalendar(csv+bad,base));
  assert.throws(()=>parseCalendar(csv,holidays));
  const fixture=Array.from({length:15},(_,i)=>'2028/1/'+(i+1)+',試験').join('\n');
  assert.equal(through(parseCalendar(csv+fixture+'\n2028/11/23,試験',base)),'2028-12-31');
});
test('ten-year limit clamps leap day and rejects overlong ranges atomically',()=>{
  const start=new Date(2028,1,29,12);
  const end=new Date(2038,2,1,12);
  const days=new Set(['2026-01-01']);
  assert.throws(()=>select(days,start,end,true),RangeError);
  assert.throws(()=>select(days,end,start,true),RangeError);
  assert.deepEqual([...days],['2026-01-01']);
  select(days,start,new Date(2038,1,28,12),true);
  assert.ok(days.has('2038-02-28'));
  select(days,new Date(9998,11,31,12),new Date(9999,0,1,12),true);
  assert.ok(days.has('9999-01-01'));
});
test('reverse Shift range and disjoint selections',()=>{
  const days=new Set();
  const anchor=select(days,null,new Date(2028,0,1,12),false);
  select(days,anchor,new Date(2027,11,30,12),true);
  select(days,anchor,new Date(2028,1,29,12),false);
  assert.equal(days.size,4);
  assert.ok(days.has('2027-12-31'));
});

test('range includes both local dates regardless of time and direction',()=>{
  const late = new Date(2026,2,7,23,59);
  const early = new Date(2026,2,9,0,1);
  for(const [a,b] of [[late,early],[early,late]]) {
    const days=new Set();
    assert.equal(select(days,a,b,true),a);
    assert.deepEqual([...days],['2026-03-07','2026-03-08','2026-03-09']);
    assert.throws(()=>select(days,a,new Date(NaN),true),RangeError);
    assert.equal(days.size,3);
  }
  assert.equal(late.getHours(),23);
  assert.equal(early.getHours(),0);
});
