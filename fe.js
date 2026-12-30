/* Future Edits: drop-in notes list for any page.
   Use: <script src="sync.js"></script><script src="fe.js" data-page="Launcher"></script>
   Optional: an element with id="feSlot" where the button goes. Ideas save to the sheet as page "Future Edits · <name>". */
(function(){
var me=document.currentScript,name=(me&&me.dataset.page)||document.title,PG='Future Edits \u00b7 '+name,LK='fe-'+name;
var css='.fe-btn{font:inherit;font-size:14px;padding:8px 14px;min-height:40px;border-radius:999px;border:1px solid currentColor;background:transparent;color:inherit;cursor:pointer;opacity:.85}'+
'.fe-pan{margin:16px 0;padding:14px;border:1px solid #8884;border-radius:12px}.fe-pan h2{margin:0 0 4px;font-size:18px}.fe-pan p{margin:0 0 8px;opacity:.7;font-size:14px}'+
'.fe-pan ul{margin:0 0 10px;padding-left:20px}.fe-pan li{margin:4px 0}.fe-pan textarea{width:100%;min-height:70px;font:inherit;padding:8px;border-radius:8px;border:1px solid #8886;background:transparent;color:inherit;box-sizing:border-box}'+
'.fe-del{font:inherit;font-size:13px;min-height:32px;padding:0 10px;margin-left:8px;border-radius:8px;border:1px solid #8886;background:transparent;color:inherit;cursor:pointer}.fe-pan li{display:flex;align-items:flex-start;justify-content:space-between;gap:8px}.fe-clear{font:inherit;font-size:13px;min-height:36px;padding:0 12px;border-radius:8px;border:1px solid #b3203f;color:#b3203f;background:transparent;cursor:pointer;margin:0 0 10px}'+
'.fe-add{font:inherit;font-weight:600;margin-top:8px;padding:0 16px;min-height:40px;border-radius:8px;border:0;background:#1f7a46;color:#fff;cursor:pointer}';
var st=document.createElement('style');st.textContent=css;document.head.appendChild(st);
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function load(){try{return JSON.parse(localStorage.getItem(LK))||[]}catch(e){return[]}}
var SH=[],HIDE=['fe-TUT-1798547126872','fe-Launcher-1798515250225','fe-Launcher-1798515340949']; /* ideas already done and cleared */
var RK=LK+'-removed';function rem(){try{return JSON.parse(localStorage.getItem(RK))||[]}catch(e){return[]}}
function init(){
 var btn=document.createElement('button');btn.className='fe-btn';btn.type='button';btn.textContent='Future Edits';btn.setAttribute('aria-expanded','false');
 var slot=document.getElementById('feSlot');if(slot)slot.appendChild(btn);else{btn.style.cssText='position:fixed;right:12px;bottom:12px;z-index:9;background:#fff;color:#222';document.body.appendChild(btn)}
 var pan=document.createElement('section');pan.className='fe-pan';pan.hidden=true;
 pan.innerHTML='<h2>Future Edits</h2><p>Ideas to change later. Nothing here is built yet.</p><ul class="fe-list"></ul><button class="fe-clear" type="button" hidden>Clear all</button><textarea placeholder="Type an idea"></textarea><button class="fe-add" type="button">Add</button>';
 var fp=document.getElementById('fePanel'),mn=document.querySelector('main'),hd=slot&&slot.closest('header');
 if(fp)fp.appendChild(pan);else if(mn)mn.insertBefore(pan,mn.firstChild);else if(hd)hd.parentNode.insertBefore(pan,hd.nextSibling);else if(slot)slot.parentNode.insertBefore(pan,slot.nextSibling);else document.body.appendChild(pan);
 var ul=pan.querySelector('ul'),ta=pan.querySelector('textarea');
 var clr=pan.querySelector('.fe-clear');
 function cur(){var L=load(),R=rem();SH.forEach(function(r){if(r.mode==='IdeaRemoved'&&r.details)R.push(r.details);else if(r.details&&!L.some(function(x){return x.id===r.id}))L.push({id:r.id,t:r.details})});
  return L.filter(function(x){return HIDE.indexOf(x.id)<0&&R.indexOf(x.id)<0}).sort(function(a,b){return a.id<b.id?-1:1})}
 function render(){var L=cur();clr.hidden=L.length<2;
  ul.innerHTML=L.length?L.map(function(x){return'<li><span>'+esc(x.t)+'</span><button class="fe-del" type="button" data-id="'+esc(x.id)+'" aria-label="Delete this idea">Delete</button></li>'}).join(''):'<li style="list-style:none;margin-left:-20px;opacity:.7">No ideas yet.</li>'}
 function remove(ids){var R=rem();ids.forEach(function(id){if(R.indexOf(id)<0)R.push(id)});localStorage.setItem(RK,JSON.stringify(R));
  var L=load().filter(function(x){return ids.indexOf(x.id)<0});localStorage.setItem(LK,JSON.stringify(L));
  var now=new Date(Date.now()-6*36e5),d=now.toISOString().slice(0,10),tm=now.toISOString().slice(11,16);
  ids.forEach(function(id,i){window.toSheet&&toSheet({date:d,page:PG,start:tm,end:'',min:'',mode:'IdeaRemoved',timerSet:'future-edit',result:'',details:id,notes:'',id:'rm-'+id})});render()}
 ul.onclick=function(e){var b=e.target.closest('.fe-del');if(!b)return;if(confirm('Delete this idea?'))remove([b.dataset.id])};
 clr.onclick=function(){var L=cur();if(L.length&&confirm('Clear all '+L.length+' ideas?'))remove(L.map(function(x){return x.id}))};
 btn.onclick=function(){pan.hidden=!pan.hidden;btn.setAttribute('aria-expanded',!pan.hidden);if(!pan.hidden){render();pan.scrollIntoView({behavior:'smooth',block:'start'})}};
 pan.querySelector('.fe-add').onclick=function(){var t=ta.value.trim();if(!t)return;var now=new Date(Date.now()-6*36e5),d=now.toISOString().slice(0,10),tm=now.toISOString().slice(11,16),id='fe-'+name+'-'+Date.now();
  var L=load();L.push({id:id,t:t});localStorage.setItem(LK,JSON.stringify(L));ta.value='';render();
  window.toSheet&&toSheet({date:d,page:PG,start:tm,end:'',min:'',mode:'Idea',timerSet:'future-edit',result:'',details:t,notes:'',id:id})};
 window.sheetLog&&sheetLog(PG,function(r){SH=r||[];if(!pan.hidden)render()});
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();
