'use strict';
(() => {
  const code=get('syncCode'), status=get('syncStatus'), field=get('eventTitle');
  let revision='', loadedCode='', busy=false;
  const enc=new TextEncoder(), dec=new TextDecoder('utf-8',{fatal:true});
  const b64=bytes=>btoa(Array.from(bytes,b=>String.fromCharCode(b)).join(''));
  const bytes=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
  const valid=d=>typeof d==='string' && /^\d{4}-\d\d-\d\d$/.test(d) &&
    key(new Date(d+'T12:00:00'))===d;
  const message=s=>{status.textContent=s};
  const state=()=>JSON.stringify({days:[...days],events:[...events]});
  const date=get('eventDate');
  date.value=key(now);
  function show(){field.value=events.get(date.value)||''}
  date.onchange=show;
  main.addEventListener('click',e=>{
    if(valid(e.target.id)){ date.value=e.target.id; show() }
  },true);
  get('applyEvent').onclick=()=>{
    if(!valid(date.value)||!date.checkValidity())return date.reportValidity();
    const title=field.value.trim();
    if(title)events.set(date.value,title);
    else events.delete(date.value);
    render();
    message(t('この画面に反映しました。同期するには「保存」を押してください。','Changed on this page. Press Save to sync.'));
  };
  get('newCode').onclick=()=>{
    if(code.value&&!confirm(t('現在の同期コードを控えましたか？','Have you kept the current code?')))return;
    code.value=b64(crypto.getRandomValues(new Uint8Array(32)));
    loadedCode=code.value;revision='';
    message(t('コードを安全に保管し、「保存」を押してください。','Keep this code safe, then press Save.'));
  };
  get('copyCode').onclick=async()=>{
    if(!code.value)return;
    try{await navigator.clipboard.writeText(code.value);message(t('コピーしました','Copied'))}
    catch{code.select();message(t('手動でコピーしてください','Copy the selected code manually'))}
  };
  get('showCode').onclick=()=>{code.type=code.type==='password'?'text':'password'};
  async function sync(action){
    if(busy)return;
    const secret=code.value.trim();
    if(!/^[a-zA-Z0-9+/]{43}=$/.test(secret)||b64(bytes(secret))!==secret)
      return message(t('新規発行するか、保存した同期コードを入力してください。','Create a code or enter a saved one.'));
    if(action!=='Read'&&secret!==loadedCode)
      return message(t('先に「読込」を押してください。','Load this code first.'));
    if(action==='Remove'&&(!revision||!confirm(t('サーバーの保存データを削除しますか？','Delete the saved copy from the server?'))))return;
    const before=state();
    busy=true;
    get('controls').disabled=true;
    message(t('通信中…','Connecting…'));
    try{
      const raw=bytes(secret);
      const token=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',raw)),b=>b.toString(16).padStart(2,'0')).join('');
      const aes=await crypto.subtle.importKey('raw',raw,'AES-GCM',false,['encrypt','decrypt']);
      const variables=action==='Read'?{}:{expected:revision};
      if(action==='Save'){
        const iv=crypto.getRandomValues(new Uint8Array(12));
        const cipher=new Uint8Array(await crypto.subtle.encrypt({name:'AES-GCM',iv},aes,enc.encode(before)));
        variables.blob=b64(new Uint8Array([...iv,...cipher]));
        if(variables.blob.length>65536)return message(t('データが大きすぎます。選択日を減らしてください。','Data too large. Select fewer dates.'));
      }
      const response=await fetch('/open-calendar/graphql',{method:'POST',credentials:'omit',redirect:'error',
        headers:{'Content-Type':'application/json','X-Calendar-Token':token},
        body:JSON.stringify({id:'Calendar'+action,variables}),signal:AbortSignal.timeout(15000)});
      if(!response.ok)throw Error();
      const {data,errors}=await response.json();
      if(errors?.some(e=>e.message==='CONFLICT'))
        return message(t('別の端末で更新されています。変更を控えてから読み込んでください。','Another device updated this calendar. Keep your changes before reloading.'));
      if(errors||!data)throw Error();
      if(action==='Read'){
        if(!data.calendar)return message(t('保存データがありません。コードを確認してください。','No saved calendar. Check your code.'));
        const packed=bytes(data.calendar.blob);
        const snapshot=JSON.parse(dec.decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:packed.slice(0,12)},aes,packed.slice(12))));
        if(!Array.isArray(snapshot.days)||!snapshot.days.every(valid)||!Array.isArray(snapshot.events)||
          !snapshot.events.every(item=>Array.isArray(item)&&item.length===2&&valid(item[0])&&typeof item[1]==='string'&&item[1].length<=160))throw Error();
        if((days.size||events.size)&&state()!==JSON.stringify(snapshot)&&!confirm(t('画面上の選択日と予定を置き換えますか？','Replace current selections and events?')))
          return message(t('中止しました','Cancelled'));
        days.clear();events.clear();keyboardRange=null;anchor=null;
        snapshot.days.forEach(d=>days.add(d));
        snapshot.events.forEach(([d,title])=>events.set(d,title));
        revision=data.calendar.revision;loadedCode=secret;
        const first=snapshot.events[0]?.[0]||snapshot.days[0];
        if(first){date.value=first;center=new Date(first+'T12:00:00');follow=false}
        show();render();message(t('読み込みました','Loaded'));
      }else if(action==='Save'&&data.save){
        revision=data.save;
        message(before===state()?t('暗号化して保存しました','Encrypted and saved'):t('保存後の変更があります','More changes to save'));
      }else if(action==='Remove'&&data.remove){
        revision='';loadedCode='';code.value='';
        message(t('サーバーから削除しました。画面上の内容は残ります。','Deleted from server. This page still holds the data.'));
      }else throw Error();
    }catch{message(t('同期できませんでした。入力内容と通信状態を確認してください。','Sync failed. Check the code and connection.'))}
    finally{busy=false;get('controls').disabled=false}
  }
  for(const action of ['Save','Read','Remove'])get('sync'+action).onclick=()=>sync(action);
  if(location.protocol!=='https:')get('remoteSync').hidden=true;
})();
