/* Sends each finished session to the Activity log Google Sheet.
   The sheet key is never in this code: you type it once per page and it is
   saved only on this phone. Rows wait in a queue until the sheet confirms them,
   so sessions done offline, or before the key is entered, are sent later. */
(function(){
  var URL='https://script.google.com/macros/s/AKfycbyOiSmNWEWeTRbWjQX-vpg8VsJQJMJjZNky0yAMqqS3tD_qgG9Aa7dwmKgdZlwCaLmCxg/exec';
  var Q='sheet-queue', K='sheet-key', busy=false, bad=false;
  var ur=document.documentElement.lang==='ur';
  var T=ur?{wait:function(n){return n+' سیشن شیٹ پر جانے کے منتظر'},ok:'سب سیشن شیٹ پر محفوظ',key:'شیٹ کی چابی',save:'محفوظ کریں',bad:'چابی درست نہیں، دوبارہ لکھیں',need:'شیٹ پر بھیجنے کے لیے ایک بار چابی لکھیں'}
              :{wait:function(n){return n+(n===1?' session':' sessions')+' waiting to reach your sheet'},ok:'All sessions saved to your sheet',key:'Sheet key',save:'Save',bad:'That key was not accepted. Type it again.',need:'Type your sheet key once to send sessions to your sheet.'};
  function ls(k,v){try{if(v===undefined)return localStorage.getItem(k);if(v===null)localStorage.removeItem(k);else localStorage.setItem(k,v)}catch(e){return null}}
  /* Share mode: a link ending in ?share is for other people. On a phone with no
     sheet key saved, it hides the key box and sends nothing, for good on that phone. */
  if(/[?&]share\b/.test(location.search)&&!ls(K))ls('sheet-share','1');
  var SHARE=ls('sheet-share')==='1'&&!ls(K);
  function get(){try{return JSON.parse(ls(Q))||[]}catch(e){return []}}
  function put(a){ls(Q,JSON.stringify(a));show()}
  function show(){var el=document.getElementById('syncL');if(!el)return;if(SHARE){el.style.display='none';return}var n=get().length,key=ls(K);
    var box=document.getElementById('keyBox');
    if(!key||bad){el.textContent=(bad?T.bad:T.need)+(n?' · '+T.wait(n):'');
      if(!box){box=document.createElement('form');box.id='keyBox';box.style.cssText='display:flex;gap:8px;margin-top:8px';
        box.innerHTML='<input id="keyIn" type="text" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="'+T.key+'" placeholder="'+T.key+'" style="flex:1;min-width:0;font:inherit;font-size:16px;color:inherit;border:1px solid var(--line,#ccc);background:var(--panel,#fff);border-radius:14px;min-height:46px;padding:6px 12px"><button type="submit">'+T.save+'</button>';
        box.onsubmit=function(e){e.preventDefault();var v=document.getElementById('keyIn').value.trim();if(!v)return;ls(K,v);bad=false;box.remove();show();flush()};
        el.parentNode.insertBefore(box,el.nextSibling)}
      return}
    if(box)box.remove();el.textContent=n?T.wait(n):T.ok}
  function flush(){if(SHARE)return show();var key=ls(K);if(busy||!key||bad||!navigator.onLine)return show();var rows=get();if(!rows.length)return show();busy=true;
    fetch(URL,{method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify({token:key,rows:rows})})
     .then(function(r){return r.json()}).then(function(j){
       if(j&&j.ok){var sent={};rows.forEach(function(x){sent[x.id]=1});put(get().filter(function(x){return !sent[x.id]}))}
       else if(j&&j.added===-1){bad=true}})
     .catch(function(){}).then(function(){busy=false;show()})}
  window.toSheet=function(row){if(!row||SHARE)return;/* a bare score like 9/10 would turn into a date in Sheets */if(/^\s*\d+\s*\/\s*\d+\s*$/.test(String(row.result||'')))row.result=String(row.result).replace(/\s*\/\s*/,' of ').trim();if(!row.id)row.id=(row.page||'row')+'-'+row.date+'-'+row.start+'-'+Math.random().toString(36).slice(2,8);
    var a=get();if(!a.some(function(x){return x.id===row.id}))a.push(row);put(a);flush()};
  /* Log read-back: each page shows its sessions from the sheet, so every copy of the page
     (home screen icon, browser, another phone) shows the same log. Kept on the phone too, for offline. */
  var norm=function(r){var o={};for(var k in r)o[k]=r[k];var d=String(o.date||'');
    if(!/^\d{4}-\d{2}-\d{2}$/.test(d)){var t=new Date(d);if(!isNaN(t))d=t.getFullYear()+'-'+('0'+(t.getMonth()+1)).slice(-2)+'-'+('0'+t.getDate()).slice(-2)}o.date=d;
    ['start','end'].forEach(function(k){var m=String(o[k]||'').match(/(\d{1,2}):(\d{2})(?::\d{2})?\s*([AaPp][Mm])?/);if(m){var h=+m[1];if(m[3]){var pm=/p/i.test(m[3]);if(h===12)h=0;if(pm)h+=12}o[k]=('0'+h).slice(-2)+':'+m[2]}});return o};
  window.sheetLog=function(page,cb){var CK='sheet-log-'+page,c=null;try{c=JSON.parse(ls(CK))}catch(e){}if(c)cb(c);
    var key=ls(K);if(SHARE||!key||!navigator.onLine)return;
    fetch(URL,{method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify({token:key,read:page})})
     .then(function(r){return r.json()}).then(function(j){if(j&&j.ok&&j.rows){var rows=j.rows.map(norm);ls(CK,JSON.stringify(rows));cb(rows)}}).catch(function(){})};
  window.mergeLog=function(local,sheet){var seen={},out=[];(local||[]).forEach(function(x){if(x.id)seen[x.id]=1;seen[x.date+' '+x.start]=1;out.push(x)});
    (sheet||[]).forEach(function(x){if((x.id&&seen[x.id])||seen[x.date+' '+x.start])return;out.push(x)});
    return out.sort(function(a,b){return (a.date+' '+a.start)<(b.date+' '+b.start)?-1:1})};
  window.addEventListener('online',flush);
  document.addEventListener('visibilitychange',function(){if(!document.hidden)flush()});
  window.addEventListener('load',flush);
  setInterval(flush,60000);
  if('serviceWorker' in navigator)navigator.serviceWorker.register('sw.js').catch(function(){});
})();
