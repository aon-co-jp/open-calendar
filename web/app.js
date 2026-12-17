'use strict';
const get = id => document.getElementById(id);
const main = document.querySelector('main');
const footer = document.querySelector('footer');
let calendar=holidays;
try {
  const csv=localStorage.getItem('jpCSV');
  if(csv) calendar=parseCalendar(csv,holidays);
} catch { /* Keep bundled data. */ }
function acceptEncodedCSV(encoded) {
  const bytes=Uint8Array.from(atob(encoded),c=>c.charCodeAt(0));
  const csv=new TextDecoder('shift_jis',{fatal:true}).decode(bytes);
  const next=parseCalendar(csv,calendar);
  localStorage.setItem('jpCSV',csv);
  calendar=next;
  render();
}
let en = localStorage.getItem('lang')==='en';
let now = new Date(), center = now, anchor, follow=true;
const days = new Set();
const events = new Map();
let keyboardRange;
document.addEventListener('keyup', e => {
  if (e.key === 'Shift') keyboardRange = null;
});
window.addEventListener('blur', () => { keyboardRange = null; });
const t = (ja,english) => en ? english : ja;
function render() {
  document.documentElement.lang=t('ja','en');
  get('language').textContent=t('English','日本語');
  get('brand').textContent=t('壁カレ（オープン・ソース版）','Kabe-Kare (Open Source Edition)');
  get('today').textContent=t('今日','Today');
  get('clear').textContent=t('解除','Clear');
  get('prev').ariaLabel=t('前月','Previous month');
  get('next').ariaLabel=t('翌月','Next month');
  get('year').value=center.getFullYear();
  main.replaceChildren();
  const notes=[];
  const limit=through(calendar); let missing=deadline(now)>limit;
  for (const offset of [-1,0,1]) {
    const dates=monthDates(center.getFullYear(),center.getMonth()+offset);
    const section=document.createElement('section');
    const title=document.createElement('h2');
    title.textContent=dates[0].toLocaleDateString(t('ja-JP','en-US'),{year:'numeric',month:'long'});
    section.append(title);
    t([... '日月火水木金土'],'Sun Mon Tue Wed Thu Fri Sat'.split(' ')).forEach((name,i)=>{
      const label=document.createElement('span');
      label.className='d'+i;
      label.textContent=name;
      section.append(label);
    });
    for (const date of dates) {
      const id=key(date), button=document.createElement('button');
      button.textContent=date.getDate();
      button.id=id;
      button.className='d'+date.getDay();
      const cell=layout.grid_cell(dates[0].getDay(),date.getDate()-1,7);
      button.style.gridColumnStart=cell%7+1;
      button.style.gridRowStart=Math.floor(cell/7)+3;
      if (id===key(now)) button.setAttribute('aria-current','date');
      button.setAttribute('aria-pressed',days.has(id));
      missing ||= date.getFullYear()<1955 || id>limit;
      const holiday=calendar[id];
      button.title=id;
      if (holiday) {
        button.classList.add('holiday');
        button.title+=' '+t(holiday,'Public holiday');
        notes.push(button.title);
      }
      if(events.has(id)){
        button.classList.add('has-event');
        button.title+=' · '+events.get(id);
        notes.push(id+' · '+events.get(id));
      }
      button.setAttribute('aria-label',button.title);
      button.onkeydown=e=>{
        if(e.altKey || e.ctrlKey || e.metaKey) return;
        const step={ArrowLeft:-1,ArrowRight:1,ArrowUp:-7,ArrowDown:7}[e.key];
        if(!step) return;
        e.preventDefault();
        const target=new Date(date);
        target.setDate(target.getDate()+step);
        const targetId=key(target);
        if(!get(targetId)) {
          const next=new Date(center.getFullYear(),center.getMonth()+Math.sign(step),1);
          if(next.getFullYear()<1900 || next.getFullYear()>9998) return;
          move(Math.sign(step));
        }
        if(e.shiftKey) {
          if(keyboardRange?.last!==id) keyboardRange={start:date,base:new Set(days)};
          const result=new Set(keyboardRange.base);
          try { select(result,keyboardRange.start,target,true); }
          catch {
            get(id)?.focus();
            footer.textContent=t('範囲は10年以内で指定してください','Select at most ten years');
            return;
          }
          days.clear();
          for(const day of result) days.add(day);
          keyboardRange.last=targetId;
          anchor=keyboardRange.start;
          render();
        } else keyboardRange=null;
        get(targetId)?.focus();
      };
      button.onclick=e=>{
        keyboardRange=null;
        try { anchor=select(days,anchor,date,e.shiftKey); }
        catch { footer.textContent=t('範囲は10年以内で指定してください','Select at most ten years'); return; }
        render();
        get(id).focus({preventScroll:true});
      };
      section.append(button);
    }
    main.append(section);
  }
  footer.textContent=t('選択日数 ','Selected days ')+days.size+'  '+[...days].sort().slice(0,7).join(' ')+(days.size>7?' …':'')+
    '\n'+t('日本の祝日・休日（出典 内閣府）','Japanese holidays (Cabinet Office)')+
    ' · '+t('表示対象 ','Horizon ')+deadline(now)+' · '+t('祝日収録 ','Confirmed ')+ '1955-01-01 – '+limit+
    (missing?t('（範囲外の祝日未確定）',' (holidays outside coverage unconfirmed)'):'')+'\n'+notes.join('  ·  ');
}
function move(months,year=center.getFullYear()) {
  const next=new Date(year,center.getMonth()+months,1);
  if(next.getFullYear()>=1900 && next.getFullYear()<=9998) {
    center=next;
    follow=false;
  }
  render();
}
get('year').onchange=e=>move(0,e.target.checkValidity() && e.target.value ? +e.target.value : center.getFullYear());
get('prev').onclick=()=>move(-1);
get('next').onclick=()=>move(1);
get('today').onclick=()=>{center=now=new Date();follow=true;render()};
get('clear').onclick=()=>{days.clear();keyboardRange=null;anchor=null;render()};
get('language').onclick=()=>{en=!en;localStorage.setItem('lang',t('ja','en'));render()};
let last=0;
for(const target of [main,get('year')]) target.onwheel=e=>{
  if(e.ctrlKey || !e.deltaY || (target===main && innerWidth<=960)) return;
  e.preventDefault();
  if(Date.now()-last<180) return;
  last=Date.now();
  move(Math.sign(e.deltaY)*(target===main?1:12));
};
setInterval(()=>{
  const next=new Date();
  if(key(next)!==key(now)){now=next;if(follow)center=now;render()}
},30000);
render();
