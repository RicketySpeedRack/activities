/* Declutter app: Physical piles and Digital cleanups.
   Everything you might want to change is in the lists right below.
   Every action is saved to your Google sheet through ../sync.js (never only this phone):
   page "Declutter · Physical", "Declutter · Digital", and "Declutter setup" for pile sizes. */
(function(){
/* ---------- your lists ---------- */
var WEIGHT={S:1,M:2,L:4,XL:7,XXL:10};
var SIZE_NAME={S:'Small',M:'Medium',L:'Large',XL:'Extra large',XXL:'Extra extra large'};
var VIEWS=[ /* names only show on the piles; these view names are for the sheet */
 {name:'Clothes',piles:[['Sweaters','M'],['Jackets','L'],['Hoodies','S'],['South Asian clothes','M'],['Cold weather accessories (hats, mittens, gloves, leg warmers)','M'],['Workout pants','M'],['Sports bras','S'],['Workout tops','S'],['Bras','L'],['Underwear','L'],['Socks','M'],['Leggings and tights','M'],['Everyday shirts','L'],['Fancy tops','L'],['Jeans and pants','L'],['Dresses','M'],['Scarves','L'],['Home clothes and pajamas','L']]},
 {name:'Toiletries and linens',piles:[['Toiletries and bathroom products','XL'],['Towels and bed sheets','L']]},
 {name:'Paper',piles:[['Paperwork','XXL'],['Stationery','M']]},
 {name:'Kitchen and plants',piles:[['Bottles and jars','L'],['Pantry','XL'],['Plants','S']]}
];
var SOON_P=['Boxes','Baking tools','Dishware'];
var KEEP_CATS=[
 ['Passwords','Bitwarden'],
 ['Gift ideas','Holiday Gift Tracker 2026','https://claude.ai/artifact/L4piDUsP8o44DqEn32Wgrc'],
 ['Business or app ideas','Ideas doc in your personal Drive (one heading per idea, the date, and a line on why it excited you)','https://docs.google.com/document/d/1DCpZVVBHnOXtAOdDsmsvZ82upLWfrObgaPp9bWZbblc/edit'],
 ['Recipes','Your Google Drive (Svetlana), each recipe its own Google Doc'],
 ['Travel ideas','Travel ideas doc, one heading per destination; specific spots go in a Google Maps saved list','https://docs.google.com/document/d/1zuWpsJOPea99DbTF1D5D2LZP6W_V4cIpnXSAA_9zvy4/edit'],
 ['Old to-do lists','Move anything still wanted to your task list in Claude Duet, delete the rest without guilt; memorable ones go in the Journal doc under their date','https://docs.google.com/document/d/1upTc0_S3MnyfCWV-ec_jZsIFO91hDEW3uSrbJGFTJ04/edit'],
 ['Skincare','Your skincare document (offline)'],
 ['Meal plans','Food Master Log','https://claude.ai/artifact/Cf1fAvox8k4wKJTUwP4Ydq'],
 ['Shopping lists','Review and delete'],
 ['Journal notes','Journal doc, private, each entry under its date, oldest first; where it overlaps with health, a line with the date and \u201csee health notes\u201d','https://docs.google.com/document/d/1upTc0_S3MnyfCWV-ec_jZsIFO91hDEW3uSrbJGFTJ04/edit'],
 ['Miscellaneous','Stays in Google Keep, review and delete as needed'],
 ['Workouts','Workout Tracker: keep routines there, review and delete old one-off workouts','https://claude.ai/artifact/N76Uw2biz9a6eMu4d8DBRB'],
 ['Health notes','Health doc, private, one heading per appointment with the date and who you saw','https://docs.google.com/document/d/1JwzlVGHZblo7nRIAiGCOokZPbO7i6xQEPlZJFYa3EHU/edit'],
 ['Urdu ka sabak','The Urdu ke sabak page (specced, not built)'],
 ['Learning notes','Personal ones in the Learning notes doc; work ones in your work OneNote (offline)','https://docs.google.com/document/d/1Pgo76pimEwT_zmNd9rqUIkt8xUowfENWkdebQgZMBi0/edit'],
 ['Money and finances','Numbers and tracking in your Financial Hub, FIRE thinking in its Notes tab','https://claude.ai/artifact/DdrpJgSMxxTgxEjaBEstqu']
];
var KEEP_START=553;
var CLEANUPS=[
 {id:'photos',name:'Google Photos',em:['\u{1F5BC}\uFE0F','\u{1F4F7}','\u{1F4F8}','\u{1F933}','\u{1F39E}\uFE0F','\u{1F9FE}'],
  intro:'<p>Work from Google Photos on the laptop, the cloud copy, so deleting actually frees space. Work by category so you hit the true noise first.</p><p><b>Starring:</b> star the good ones as you go, so the cleanup also builds a best-of album.</p>',
  piles:[{n:'Archive',note:'Archived photos still count toward storage.'},{n:'Screenshots and screen recordings'},{n:'Receipts'},
   {n:'Documents',sub:['Notes','Books and magazines','Social','Event information','Identity']},
   {n:'People',note:'Delete 10 faces each session, strangers first.'},
   {n:'Blurry shots and near-duplicate bursts'},
   {n:'On this day',daily:1,note:'Search today\u2019s date in Google Photos to see it across every year, then delete what you don\u2019t need.'},
   {n:'WhatsApp images',note:'8,567 items.'},{n:'WhatsApp video'},
   {n:'Other WhatsApp',note:'GIFs, documents and plain WhatsApp, as one small pile.'},
   {n:'Other apps',note:'TikTok downloads and pictures sent in Messages, Instagram backup, Messenger backup, Image capture album, Movies.'}]},
 {id:'keep',name:'Google Keep',em:['\u{1F4DD}','\u{1F5D2}\uFE0F','\u{1F4A1}','\u{1F511}','\u{1F4CC}'],keep:1},
 {id:'insta',name:'Instagram saves',em:['\u{1F516}','\u2764\uFE0F','\u{1F4F1}','\u{1F3AC}','\u{1F602}'],
  intro:'<p><a href="https://www.instagram.com/saveta10/saved/" target="_blank" rel="noopener">Open your saves</a>. Tap the collection you\u2019re working on. Oldest first. General is Instagram\u2019s name for the unsorted saves, and you sort it into the new collections as you go.</p><p>For each saved post, do one of three things:</p><ul><li><b>Pull out:</b> copy the useful bit to its home from the Keep list (recipes to Drive, travel to the Travel ideas doc, workouts to the TUT, ideas to the Ideas doc, and so on), then unsave it.</li><li><b>Keep:</b> move it to a new collection, so you can see the progress when going back to the original collection. New collections: Food &amp; Hosting, Culture &amp; Languages, Aesthetic, Spencer Cholak Wedding Cake, Fun, Skill Development.</li><li><b>Unsave:</b> just unsave it.</li></ul>',
  piles:['Audio','Yum Yum','Write Your Book','Physics','Hair','Sarah\u2019s Wedding Cake','Hosting','Cute Emoji','Smile Emoji','Laughing Emojis','General','Writing'].map(function(n){return{n:n}})},
 {id:'bm',name:'Bookmarks',em:['\u{1F517}','\u2B50','\u{1F4D1}','\u{1F310}','\u{1F5C2}\uFE0F'],gate:'Backup exported',
  intro:'<p>Export a backup first. Then one pile per bookmark folder.</p>',
  piles:['Work & Style','Mental Health','Skincare','Getting that next job','YEG','Engineering Experience','U of A MBA','Food','4Tabs','Personal Finance','That\u2019s Food Gluten','Covid19 Mental Health','No folder'].map(function(n){return{n:n}})},
 {id:'gmail',name:'Gmail',em:['\u2709\uFE0F','\u{1F4E7}','\u{1F4E8}','\u{1F4E9}','\u{1F5DE}\uFE0F'],
  piles:[{n:'Promotions and Social tabs'},{n:'Attachments larger than 10 MB'},{n:'Pre-2021 folder',note:'3,996 emails. Move receipts, invoices, bookings and references to a Keep folder inside it, delete newsletters and notifications, then clear by sender.'}]}
];
var SOON_D=['Hotmail','Google Drive','Phone apps','Old accounts and subscriptions','Laptop downloads','Laptop desktop','Laptop folders in general, and folder structure','Phone contacts','Old chat threads','Saved passwords','External hard drive 1','External hard drive 2','Jump drives'];
var TIMERS=[2,5,10];

/* ---------- state ---------- */
var $=function(s){return document.querySelector(s)},LK='declutter-1';
var S={side:'physical',view:0,p:{},size:{},keep:{count:0,cats:{},cat:'Passwords',t:0},gates:{},run:null,pick:{min:0,at:0},fin:null,log:[],setup:0};
try{var v=JSON.parse(localStorage.getItem(LK));if(v)for(var k in v)S[k]=v[k]}catch(e){}
function save(){try{localStorage.setItem(LK,JSON.stringify(S))}catch(e){}}
var SH=[],cur=null,tk=null;
function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function ed(t){var d=new Date(t-6*3600e3),p=function(x){return String(x).padStart(2,'0')};return{d:d.getUTCFullYear()+'-'+p(d.getUTCMonth()+1)+'-'+p(d.getUTCDate()),t:p(d.getUTCHours())+':'+p(d.getUTCMinutes()),s:p(d.getUTCHours())+':'+p(d.getUTCMinutes())+':'+p(d.getUTCSeconds()),md:['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'][d.getUTCMonth()]+' '+d.getUTCDate()}}
function fmt(ms){var s=Math.max(0,Math.round(ms/1000));return Math.floor(s/60)+':'+String(s%60).padStart(2,'0')}
function uid(){return 'dcl-'+Date.now()+'-'+Math.random().toString(36).slice(2,6)}
function send(row){row.id=row.id||uid();S.log.unshift(row);S.log=S.log.slice(0,200);save();window.toSheet&&toSheet(row);logV()}
function stamp(page,mode,details,result,extra){var n=ed(Date.now()),r={date:n.d,page:page,start:n.t,end:'',min:'',mode:mode,timerSet:'',result:result,details:details,notes:''};for(var k in extra||{})r[k]=extra[k];return r}

/* pile helpers */
function sizeOf(name,def){return(S.size[name]&&S.size[name].s)||def}
function pct(key){return(S.p[key]&&S.p[key].p)||0}
function setP(key,v){S.p[key]={p:v,t:Date.now()}}
function pageOf(key){return key.indexOf('P:')===0?'Declutter \u00b7 Physical':'Declutter \u00b7 Digital'}
function label(key){return key.indexOf('P:')===0?key.slice(2):key}

/* first run: write every pile's size to the sheet, so the setup lives there too */
if(!S.setup){VIEWS.forEach(function(v){v.piles.forEach(function(p){var s=sizeOf(p[0],p[1]);window.toSheet&&toSheet(stamp('Declutter setup','Pile size',p[0],s,{timerSet:v.name,notes:'weight '+WEIGHT[s],id:'dcl-setup-'+p[0].replace(/\W+/g,'-').toLowerCase()}))})});S.setup=1;save()}

/* ---------- physical ---------- */
function physPct(){var tw=0,dw=0;VIEWS.forEach(function(v){v.piles.forEach(function(p){var w=WEIGHT[sizeOf(p[0],p[1])];tw+=w;dw+=w*pct('P:'+p[0])/100})});return tw?dw/tw:0}
function pileHTML(p){var key='P:'+p[0],s=sizeOf(p[0],p[1]),w=44*Math.sqrt(WEIGHT[s]),h=w*.62,left=1-pct(key)/100,k=Math.sqrt(left),done=pct(key)>=100;
 var nm=p[0].split(' ('),run=S.run&&S.run.key===key;
 return'<button class="pile'+(done?' done':'')+'" data-key="'+esc(key)+'" style="width:'+Math.max(w,64)+'px" aria-label="'+esc(p[0]+', '+Math.round(pct(key))+'% cleared'+(done?', done':''))+'">'+
  '<span class="mound" style="width:'+w+'px;height:'+h+'px"><span class="ol"></span>'+(done?'':'<span class="fill" style="width:'+(w*k)+'px;height:'+(h*k)+'px"></span>')+'</span>'+
  '<span class="pname">'+(run?'\u23F1 ':'')+esc(nm[0])+(done?' \u2713':'')+(nm[1]?'<small>('+esc(nm[1])+'</small>':'')+'</span></button>'}
function renderCar(){var car=$('#car');
 if(!car.children.length){car.innerHTML=VIEWS.map(function(v,i){return'<div class="slide" data-i="'+i+'"><div class="piles"></div></div>'}).join('');
  $('#dots').innerHTML=VIEWS.map(function(){return'<i></i>'}).join('')}
 [].forEach.call(car.children,function(sl,i){sl.firstChild.innerHTML=VIEWS[i].piles.map(pileHTML).join('');
  var d=((i-S.view)%4+4)%4;if(d>2)d-=4;sl.style.transform='translateX('+(d*90)+'%) scale('+(d?.86:1)+')';sl.style.opacity=d===0?1:Math.abs(d)===1?.5:0;sl.style.zIndex=d===0?2:1;sl.classList.toggle('off',d!==0);sl.setAttribute('aria-hidden',d!==0)});
 [].forEach.call($('#dots').children,function(e,i){e.classList.toggle('on',i===S.view)});
 requestAnimationFrame(function(){var f=car.children[S.view];car.style.height=f.offsetHeight+'px'})}
function turn(n){S.view=((S.view+n)%4+4)%4;save();renderCar()}
(function(){var car=$('#car'),x0=null,y0=0,sw=0;
 car.addEventListener('pointerdown',function(e){x0=e.clientX;y0=e.clientY});
 car.addEventListener('pointerup',function(e){if(x0==null)return;var dx=e.clientX-x0,dy=e.clientY-y0;x0=null;if(Math.abs(dx)>40&&Math.abs(dx)>Math.abs(dy)){sw=Date.now();turn(dx<0?1:-1)}});
 car.addEventListener('click',function(e){if(Date.now()-sw<350)return;var sl=e.target.closest('.slide');if(!sl)return;var i=+sl.dataset.i;
  if(i!==S.view){var d=((i-S.view)%4+4)%4;turn(d===1?1:-1);return}var b=e.target.closest('[data-key]');if(b)openSheet(b.dataset.key)});
 window.addEventListener('resize',renderCar)})();
$('#softP').innerHTML='Coming soon\u2026<ul>'+SOON_P.map(function(x){return'<li>'+esc(x)+'</li>'}).join('')+'</ul>';

/* ---------- digital ---------- */
function cl(id){return CLEANUPS.filter(function(c){return c.id===id})[0]}
function keyOf(c,pn,sub){return c.name+' \u203A '+pn+(sub?' \u203A '+sub:'')}
function pilePct(c,p){if(p.sub)return p.sub.reduce(function(a,s){return a+pct(keyOf(c,p.n,s))},0)/p.sub.length;return pct(keyOf(c,p.n))}
function keepPct(){var dn=KEEP_CATS.filter(function(k){return S.keep.cats[k[0]]}).length;return Math.min(1,Math.max(S.keep.count/KEEP_START,dn/KEEP_CATS.length))}
function cleanPct(c){if(c.keep)return keepPct();var ps=c.piles.filter(function(p){return!p.daily});return ps.reduce(function(a,p){return a+pilePct(c,p)/100},0)/ps.length}
function digPct(){return CLEANUPS.reduce(function(a,c){return a+cleanPct(c)},0)/CLEANUPS.length}
function rnd(seed){return function(){seed=(seed*16807)%2147483647;return(seed-1)/2147483646}}
function icons(list,n,seed,frac){var r=rnd(seed),h='';for(var i=0;i<n;i++){var c=list[i%list.length],gone=i>=Math.round(n*(1-frac));
 h+='<button class="ic'+(gone?' gone':'')+'" data-c="'+c.id+'" tabindex="-1" aria-hidden="true" style="left:'+(r()*90).toFixed(1)+'%;top:'+(r()*86).toFixed(1)+'%;font-size:'+(20+r()*16).toFixed(0)+'px;transform:rotate('+(r()*60-30).toFixed(0)+'deg)">'+c.em[Math.floor(r()*c.em.length)]+'</button>'}return h}
function renderCloud(){/* mixed pile: every cleanup's icons, interleaved */var h='';CLEANUPS.forEach(function(c,ci){var r=rnd(97+ci*31),n=40,keepN=Math.round(n*(1-cleanPct(c)));
  for(var i=0;i<n;i++)h+='<button class="ic'+(i>=keepN?' gone':'')+'" data-c="'+c.id+'" tabindex="-1" aria-hidden="true" style="left:'+(r()*90).toFixed(1)+'%;top:'+(r()*88).toFixed(1)+'%;font-size:'+(20+r()*16).toFixed(0)+'px;transform:rotate('+(r()*60-30).toFixed(0)+'deg);z-index:'+Math.floor(r()*200)+'">'+c.em[Math.floor(r()*c.em.length)]+'</button>'});
 $('#cloud').innerHTML=h;
 $('#dBtns').innerHTML=CLEANUPS.map(function(c){return'<button data-c="'+c.id+'">'+esc(c.name)+' <small>'+Math.round(cleanPct(c)*100)+'%</small></button>'}).join('')}
$('#softD').innerHTML='Coming soon\u2026<ul>'+SOON_D.map(function(x){return'<li>'+esc(x)+'</li>'}).join('')+'</ul>';
function openClean(id){S.dc=id;save();var c=cl(id);
 [].forEach.call($('#cloud').children,function(e){if(e.dataset.c!==id)e.classList.add('gone')});
 setTimeout(function(){$('#dHome').hidden=true;$('#dClean').hidden=false;renderClean();window.scrollTo(0,0)},350)}
function renderClean(){var c=cl(S.dc);if(!c)return;$('#dTitle').textContent=c.name;
 $('#dField').innerHTML=icons([c],70,13+c.id.length*7,cleanPct(c));
 var h=c.intro||'';
 if(c.gate)h+='<label class="card" style="display:flex;gap:10px;align-items:center"><input type="checkbox" id="gate" '+(S.gates[c.id]?'checked':'')+' style="width:24px;height:24px;accent-color:var(--acc)"> <span>'+esc(c.gate)+'</span></label>';
 if(c.keep)h+=keepHTML();
 $('#dIntro').innerHTML=h;
 if(c.keep){$('#dPiles').innerHTML='';return}
 var locked=c.gate&&!S.gates[c.id];
 $('#dPiles').innerHTML=(locked?'<p class="lbl">Tick the backup first. The folders open once it\u2019s done.</p>':'')+c.piles.map(function(p){
  if(p.sub)return'<div class="card"><p><b>'+esc(p.n)+'</b> <span class="lbl">'+Math.round(pilePct(c,p))+'%</span></p>'+p.sub.map(function(s){return dpBtn(keyOf(c,p.n,s),s,locked)}).join('')+'</div>';
  return dpBtn(keyOf(c,p.n),p.n,locked,p.daily)}).join('')}
function dpBtn(key,name,locked,daily){var v=pct(key),run=S.run&&S.run.key===key;
 return'<button class="dpile'+(v>=100?' done':'')+'" data-key="'+esc(key)+'"'+(locked?' disabled':'')+'><span>'+(run?'\u23F1 ':'')+esc(name)+(v>=100?' \u2713':'')+'</span>'+(daily?'<span class="lbl">daily</span>':'<span class="bar"><i style="width:'+v+'%"></i></span>')+'</button>'}
function keepHTML(){var k=S.keep,pw=!!k.cats.Passwords,cat=KEEP_CATS.filter(function(c){return c[0]===k.cat})[0];
 var h='<div class="card"><p>Starting count: '+KEEP_START+' notes. Handled so far: about '+k.count+'.</p><p class="lbl">Worked by category, so you don\u2019t get lost. Each note gets moved somewhere permanent, or deleted.</p></div>';
 h+='<div class="card"><p class="lbl" style="margin:0">Working on</p><p class="big" style="margin:0">'+esc(k.cat)+'</p>'+
  (cat?'<p><b>Home:</b> '+(cat[2]?'<a href="'+esc(cat[2])+'" target="_blank" rel="noopener">'+esc(cat[1])+'</a>':esc(cat[1]))+'</p>':'<p>Work through notes from the top. Each note still goes to its category\u2019s home.</p>')+
  '<button class="go wide" data-key="'+esc('Google Keep \u203A '+k.cat)+'">Start a session</button>'+
  (cat?'<button class="donebtn" data-kdone="'+esc(k.cat)+'">'+(k.cats[k.cat]?esc(k.cat)+' is done \u2713 (tap to reopen)':'Done: '+esc(k.cat)+' is clear')+'</button>':'')+'</div>';
 h+='<h2>Categories</h2>'+(pw?'':'<p class="lbl">Passwords first: move them all to Bitwarden. Check it off once it\u2019s finished, and that unlocks the rest.</p>');
 h+='<div class="cats">'+KEEP_CATS.map(function(c,i){return'<button data-kcat="'+esc(c[0])+'" aria-pressed="'+(k.cat===c[0])+'"'+((i>0&&!pw)||S.run?' disabled':'')+'><span>'+(i+1)+'. '+esc(c[0])+'</span>'+(k.cats[c[0]]?'<span style="color:var(--ok)">Done</span>':'')+'</button>'}).join('')+'</div>';
 h+='<button class="wide" data-kcat="Just go" aria-pressed="'+(k.cat==='Just go')+'"'+(!pw||S.run?' disabled':'')+' style="margin-top:8px">Just go: work through notes from the top</button>';
 return h}
document.addEventListener('click',function(e){var t=e.target;
 var c=t.closest('#cloud [data-c],#dBtns [data-c]');if(c){openClean(c.dataset.c);return}
 if(t.closest('#dBack')){S.dc=null;save();$('#dClean').hidden=true;$('#dHome').hidden=false;renderCloud();return}
 var kc=t.closest('[data-kcat]');if(kc){S.keep.cat=kc.dataset.kcat;save();renderClean();return}
 var kd=t.closest('[data-kdone]');if(kd){var n=kd.dataset.kdone,on=!S.keep.cats[n];S.keep.cats[n]=on;if(n==='Passwords'&&!on)S.keep.cat='Passwords';S.keep.t=Date.now();
  send(stamp('Declutter \u00b7 Digital',on?'Done':'Reopen','Google Keep \u203A '+n,on?'Category clear':'Reopened'));renderAll();return}
 var dp=t.closest('#dPiles [data-key],#dIntro [data-key]');if(dp){openSheet(dp.dataset.key);return}
 var tab=t.closest('.seg [data-side]');if(tab){S.side=tab.dataset.side;save();renderAll();return}});
document.addEventListener('change',function(e){if(e.target.id==='gate'){var c=cl(S.dc);S.gates[c.id]=e.target.checked;
 send(stamp('Declutter \u00b7 Digital',e.target.checked?'Check':'Uncheck',c.name+' \u203A '+c.gate,e.target.checked?'Done':'Not done'));renderClean()}});

/* ---------- session sheet ---------- */
function info(key){if(key.indexOf('P:')===0){var nm=key.slice(2),vi=0,def='M';VIEWS.forEach(function(v,i){v.piles.forEach(function(p){if(p[0]===nm){vi=i;def=p[1]}})});return{phys:1,name:nm,where:'Physical',def:def,view:VIEWS[vi].name}}
 var parts=key.split(' \u203A '),c=CLEANUPS.filter(function(x){return x.name===parts[0]})[0]||{},p=(c.piles||[]).filter(function(x){return x.n===parts[1]})[0]||{};
 return{name:parts.slice(1).join(' \u203A '),where:parts[0],keep:!!c.keep,daily:!!p.daily,note:p.note,c:c}}
function openSheet(key){cur=key;var I=info(key);$('#sWhere').textContent=I.where;$('#sName').textContent=I.name;
 var ex='';if(I.note)ex+='<p>'+esc(I.note)+'</p>';if(I.daily)ex+='<div class="today"><span class="lbl">Today\u2019s photos to review</span><b>'+ed(Date.now()).md+'</b></div><p class="lbl">Star the good ones as you go.</p>';
 if(I.where==='Google Photos'&&!I.daily)ex+='<p class="lbl">Star the good ones as you go.</p>';
 if(I.keep){var kc=KEEP_CATS.filter(function(c){return c[0]===S.keep.cat})[0];ex+='<p><b>Home:</b> '+esc(kc?kc[1]:'Each note goes to its category\u2019s home')+'</p>'}
 $('#sExtra').innerHTML=ex;
 $('#sSize').innerHTML=I.phys?'<p class="lbl" style="margin-bottom:0">Pile size (you set it)</p><div class="sizes">'+Object.keys(WEIGHT).map(function(s){return'<button data-size="'+s+'" aria-pressed="'+(sizeOf(I.name,I.def)===s)+'" aria-label="'+SIZE_NAME[s]+'">'+s+'</button>'}).join('')+'</div>':'';
 $('#scrim').hidden=false;$('#sheet').hidden=false;sheetV()}
function closeSheet(){$('#scrim').hidden=true;$('#sheet').hidden=true;cur=null;renderAll()}
$('#sClose').onclick=closeSheet;$('#scrim').onclick=closeSheet;
function sheetV(){if(!cur)return;var I=info(cur),v=Math.round(pct(cur)),R=S.run,mine=R&&R.key===cur,F=S.fin&&S.fin.key===cur;
 $('#sProg').textContent=I.keep?('About '+S.keep.count+' of '+KEEP_START+' notes handled'):I.daily?'A daily pass, no progress bar':(v>=100?'Done: cleared':v+'% cleared');
 $('#sRun').hidden=!!F;$('#sAfter').hidden=!F;
 if(F){$('#afterBody').innerHTML=I.keep?'<p>Roughly how many notes did you handle?</p><div class="chips" id="kc">'+[10,20,30].map(function(n){return'<button class="chip" data-kn="'+n+'" aria-pressed="'+(S.fin.kn===n)+'">About '+n+'</button>'}).join('')+'</div>'
   :I.daily?'<p>Session done. Save it to your sheet.</p>'
   :'<p>How much of this pile is cleared now?</p><input type="range" id="sl" min="0" max="100" step="5" value="'+(S.fin.v!=null?S.fin.v:v)+'"><p class="big" id="slv" style="text-align:center">'+(S.fin.v!=null?S.fin.v:v)+'%</p>'}
 else{$('#chips').innerHTML=[[0,'Start/Stop']].concat(TIMERS.map(function(m){return[m,m+' min']})).map(function(a){return'<button class="chip" data-t="'+a[0]+'" aria-pressed="'+(S.pick.min===a[0])+'"'+(R?' disabled':'')+'>'+a[1]+'</button>'}).join('');
  $('#go').disabled=!!R;$('#stopB').disabled=!mine;
  if(R&&!mine)$('#state').textContent='Another session is running: '+label(R.key)+'. Stop it first.'}
 $('#sDone').innerHTML=(I.keep||I.daily||F)?'':'<button class="donebtn" id="doneB">'+(v>=100?'Reopen this pile':'Done: empty this pile')+'</button>';
 tick()}
$('#chips').onclick=function(e){var b=e.target.closest('[data-t]');if(!b||S.run)return;S.pick={min:+b.dataset.t,at:Date.now()};save();sheetV()};
$('#sSize').onclick=function(e){var b=e.target.closest('[data-size]');if(!b||!cur)return;var I=info(cur),s=b.dataset.size;if(sizeOf(I.name,I.def)===s)return;
 S.size[I.name]={s:s,t:Date.now()};send(stamp('Declutter setup','Pile size',I.name,s,{timerSet:I.view,notes:'weight '+WEIGHT[s]}));sheetV();renderCar();overall()};
function tick(){var R=S.run,now=Date.now();
 if(R&&R.min&&now>=R.at+R.min*60000){finish(R.at+R.min*60000,true);return}
 if(!cur||S.fin&&S.fin.key===cur)return;var mine=R&&R.key===cur;
 if(!mine){$('#clock').textContent=S.pick.min?fmt(S.pick.min*60000):'0:00';if(!R)$('#state').textContent='';return}
 if(R.min){$('#clock').textContent=fmt(R.at+R.min*60000-now);$('#state').textContent=R.min+' min timer running. Tap Stop if you finish early.'}
 else{$('#clock').textContent=fmt(now-R.at);$('#state').textContent='Running. Tap Stop when you\u2019re done.'}}
function beep(){try{navigator.vibrate&&navigator.vibrate([300,150,300]);var c=new(window.AudioContext||window.webkitAudioContext)(),o=c.createOscillator(),g=c.createGain();o.frequency.value=880;g.gain.value=.2;o.connect(g);g.connect(c.destination);o.start();o.stop(c.currentTime+.7)}catch(e){}}
$('#go').onclick=function(){if(S.run||!cur)return;var now=Date.now();S.run={key:cur,at:now,min:S.pick.min,pickAt:S.pick.min?S.pick.at:0};save();sheetV();clearInterval(tk);tk=setInterval(tick,250);runBanner()};
$('#stopB').onclick=function(){if(S.run)finish(Date.now(),false)};
function finish(end,timeUp){var R=S.run;if(!R)return;S.run=null;clearInterval(tk);S.fin={key:R.key,at:R.at,end:end,min:R.min,pickAt:R.pickAt,v:null,kn:0,note:($('#note').value||'').trim()};$('#note').value='';save();
 if(timeUp)beep();if(cur!==R.key)openSheet(R.key);else sheetV();runBanner();if(timeUp)$('#afterBody').insertAdjacentHTML('afterbegin','<p><b>Time\u2019s up.</b></p>')}
$('#afterBody').addEventListener('input',function(e){if(e.target.id==='sl'){S.fin.v=+e.target.value;$('#slv').textContent=S.fin.v+'%';save()}});
$('#afterBody').addEventListener('click',function(e){var b=e.target.closest('[data-kn]');if(b){S.fin.kn=+b.dataset.kn;save();sheetV()}});
$('#saveB').onclick=function(){var F=S.fin;if(!F)return;var I=info(F.key),a=ed(F.at),b=ed(F.end),was=Math.round(pct(F.key)),res;
 if(I.keep){S.keep.count+=F.kn;S.keep.t=Date.now();res=F.kn?'about '+F.kn+' notes':'no count'}
 else if(I.daily)res=ed(F.at).md+' reviewed';
 else{var nv=F.v!=null?F.v:was;setP(F.key,nv);res=nv+'% cleared (was '+was+'%)'}
 var row={date:a.d,page:pageOf(F.key),start:a.t,end:b.t,min:Math.round((F.end-F.at)/600)/100,mode:F.min?'Timer':'Start/Stop',timerSet:F.min?F.min+' min, tapped '+ed(F.pickAt||F.at).s:'',result:res,details:I.keep?'Google Keep \u203A '+S.keep.cat:label(F.key),notes:F.note,id:'dcl-'+F.at};
 S.fin=null;send(row);sheetV();renderAll();$('#state').textContent='Saved.'};
$('#sDone').onclick=function(e){if(!e.target.closest('#doneB')||!cur)return;var was=Math.round(pct(cur));
 if(was>=100){var back=(S.p[cur]&&S.p[cur].prev)||0;S.p[cur]={p:back,t:Date.now()};send(stamp(pageOf(cur),'Reopen',label(cur),back+'% cleared'))}
 else{S.p[cur]={p:100,prev:was,t:Date.now()};send(stamp(pageOf(cur),'Done',label(cur),'100% cleared (was '+was+'%)'))}
 sheetV();renderAll()};
function runBanner(){var b=$('#runB');if(!b){b=document.createElement('button');b.id='runB';b.className='wide';b.style.cssText='margin-bottom:10px;border-color:var(--acc)';$('main').insertBefore(b,$('main').firstChild);b.onclick=function(){var k=(S.run||S.fin||{}).key;if(k)openSheet(k)}}
 var k=S.run?S.run.key:S.fin?S.fin.key:null;b.hidden=!k;if(k)b.textContent=(S.run?'\u23F1 Session running: ':'Save your session: ')+label(k)}

/* ---------- overall bar + log ---------- */
function overall(){var ph=S.side==='physical',v=ph?physPct():digPct();$('#oName').textContent=ph?'All physical piles (weighted by size)':'All digital cleanups';$('#oPct').textContent=Math.round(v*100)+'%';$('#oFill').style.width=(v*100)+'%'}
function logV(){var seen={},L=[];S.log.concat(SH).forEach(function(r){if(r.id&&!seen[r.id]&&r.page!=='Declutter setup'){seen[r.id]=1;L.push(r)}});
 L.sort(function(x,y){return(x.date+' '+x.start)<(y.date+' '+y.start)?1:-1});
 $('#logT').innerHTML=L.length?'<table><thead><tr><th>Day</th><th>Start</th><th>Min</th><th>What</th></tr></thead><tbody>'+L.slice(0,25).map(function(r){return'<tr><td>'+esc(r.date)+'</td><td>'+esc(r.start)+'</td><td>'+(r.min===''||r.min==null?'':Math.round(+r.min*10)/10)+'</td><td>'+esc([r.details,r.result].filter(Boolean).join(' \u00b7 '))+'</td></tr>'}).join('')+'</tbody></table>':'<p class="lbl">No sessions yet.</p>'}
function renderAll(){var ph=S.side==='physical';$('#physical').hidden=!ph;$('#digital').hidden=ph;$('#tabP').setAttribute('aria-selected',ph);$('#tabD').setAttribute('aria-selected',!ph);
 if(ph)renderCar();else if(S.dc&&cl(S.dc)){$('#dHome').hidden=true;$('#dClean').hidden=false;renderClean()}else{$('#dHome').hidden=false;$('#dClean').hidden=true;renderCloud()}
 overall();runBanner()}

/* ---------- read back from the sheet (every phone shows the same progress) ---------- */
function tsOf(r){var m=String(r.id||'').match(/^dcl-(\d{12,})/);if(m)return+m[1];var t=Date.parse(r.date+'T'+(r.start||'00:00')+':00-06:00');return isNaN(t)?0:t}
function applySheet(rows){SH=rows||[];var ks=0,byT=SH.slice().sort(function(a,b){return tsOf(a)-tsOf(b)});
 byT.forEach(function(r){var t=tsOf(r),det=String(r.details||'');
  if(r.page==='Declutter setup'){if(/^(S|M|L|XL|XXL)$/.test(r.result)&&(!S.size[det]||S.size[det].t<t))S.size[det]={s:r.result,t:t};return}
  var key=r.page==='Declutter \u00b7 Physical'?'P:'+det:det;
  if(det.indexOf('Google Keep \u203A ')===0){var cat=det.slice(14),n=String(r.result).match(/about (\d+)/);if(n)ks+=+n[1];
   if((r.mode==='Done'||r.mode==='Reopen')&&S.keep.t<t)S.keep.cats[cat]=r.mode==='Done';return}
  if(r.mode==='Check'||r.mode==='Uncheck'){CLEANUPS.forEach(function(c){if(c.gate&&det===c.name+' \u203A '+c.gate)S.gates[c.id]=r.mode==='Check'});return}
  var m=String(r.result).match(/(\d+)% cleared/);if(m&&(!S.p[key]||S.p[key].t<t))S.p[key]={p:+m[1],t:t}});
 if(ks>S.keep.count)S.keep.count=ks;save();renderAll();logV()}
addEventListener('load',function(){window.sheetLog&&sheetLog('Declutter',applySheet)});

/* ---------- start ---------- */
renderAll();logV();if(S.run){tk=setInterval(tick,250);tick()}
document.addEventListener('visibilitychange',function(){if(!document.hidden){tick();sheetV()}});
})();
