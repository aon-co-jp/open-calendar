'use strict';
const deadline = date => (date.getFullYear()+1)+'-12-31';
function through(data) {
  return Object.keys(data).sort().at(-1).slice(0,4)+'-12-31';
}
function parseCalendar(csv,previous) {
  const [header,...rows]=csv.trim().split(/\r?\n/);
  if (!header.includes('国民の祝日') || rows.length>5000) throw Error('header');
  const data={};
  for (const row of rows) {
    const match=/^(\d{4})\/(\d{1,2})\/(\d{1,2}),([^,<>\x00-\x1f�]{1,80})$/u.exec(row);
    if (!match) throw Error('row');
    const [,y,m,d,name]=match;
    const id=[y,m.padStart(2,'0'),d.padStart(2,'0')].join('-');
    if(new Date(id+'T00:00:00Z').toISOString().slice(0,10)!==id || data[id]) throw Error('date');
    data[id]=name;
  }
  if(Object.keys(previous).some(id=>!data[id])) throw Error('incomplete calendar');
  for(let y=Number(through(previous).slice(0,4))+1;y<=Number(through(data).slice(0,4));y++){
    const year=Object.keys(data).filter(id=>id.startsWith(y+'-'));
    if(year.length<16 || !data[y+'-01-01'] || !data[y+'-11-23']) throw Error('partial year');
  }
  return data;
}
if(typeof module!=='undefined') module.exports={deadline,through,parseCalendar};
