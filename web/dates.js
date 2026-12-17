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
  // Normalize copies so an earlier time on the last day cannot exclude it.
  const times = [anchor,date].map(value => new Date(value).setHours(12,0,0,0));
  if (!times.every(Number.isFinite)) throw new RangeError();
  const d = new Date(Math.min(...times));
  const end = Math.max(...times);
  // Compare calendar dates so leap years and daylight saving cannot extend the limit.
  const limitYear=d.getFullYear()+10;
  const lastDay=new Date(limitYear,d.getMonth()+1,0).getDate();
  const limit=new Date(limitYear,d.getMonth(),Math.min(d.getDate(),lastDay),12);
  if (end > limit.getTime()) throw new RangeError();
  for (;d<=end;d.setDate(d.getDate()+1)) days.add(key(d));
  return anchor;
}
if (typeof module !== 'undefined') module.exports={key,monthDates,select};
