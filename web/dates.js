'use strict';
const key = d => [d.getFullYear(), d.getMonth()+1, d.getDate()]
  .map(n => String(n).padStart(2,'0')).join('-');
function monthDates(year, month) {
  const count = new Date(year,month+1,0).getDate();
  return Array.from({length:count},(_,i)=>new Date(year,month,i+1,12));
}
function select(days, anchor, date, shift) {
  if (!shift || !anchor) {
    if (days.has(key(date))) days.delete(key(date));
    else days.add(key(date));
    return date;
  }
  const d = new Date(Math.min(anchor,date));
  const end = Math.max(anchor,date);
  if (end-d > 3660*86400000) throw new RangeError();
  for (;d<=end;d.setDate(d.getDate()+1)) days.add(key(d));
  return anchor;
}
if (typeof module !== 'undefined') module.exports={key,monthDates,select};
