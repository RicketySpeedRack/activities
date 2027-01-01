/* Ghost Trail: you and a ghost of last month's you, walking Mount Rundle.
   Everything you might want to change is in the list right below.
   Reads your sheet (through ../sync.js): TUT workouts, this page's meal taps, Life Log groceries.
   Writes every tap to your sheet as page "Ghost Trail" (settings as "Ghost Trail setup"), never only this phone.
   All dates and times are Edmonton time (UTC-6). */
(function(){
/* ---------- things you can change ---------- */
var SEASON_START='2027-01';      /* first month of the season: no ghost yet, you walk alone */
var TRAIL_MIN_DEFAULT=3000;      /* logged minutes to walk the whole trail in one month (change it on the page) */
var CLIMB_TICK_MIN=120;          /* a TUT climbing tick with no start and end counts as this many minutes */
var MILESTONES=[[0,'Trailhead, Canmore side'],[.2,'East End of Rundle'],[.36,'Traverse peak 1'],[.52,'Traverse peak 2'],[.68,'Traverse peak 3'],[.84,'Traverse peak 4'],[1,'Main summit above Banff']];
var LEGS=[[0,.2,'Leg 1: up the East End'],[.2,.84,'Leg 2: the Rundle Traverse ridge walk'],[.84,1.01,'Leg 3: on to the main summit']];
var MEALS=['Breakfast','Lunch','Afternoon snack','Dinner'];
var SCENE_OF={Climbing:'climb',Gym:'lift',Walk:'ridge',Morning:'ridge',Physio:'ridge',Yoga:'ridge',Other:'ridge','Free day':'ridge'};
var OBSTACLES=[['rockfall','You cleared a rockfall off the trail.'],['tree','You hauled a fallen tree off the path.'],['hut','You propped up a fallen hut.'],['elves','You helped the elves carry their sacks uphill.'],['move','You helped someone move house up the hill.']];
var MOOD_DAYS=4;                 /* rolling average over the last 4 weekdays that have meal taps */
var SCORE={'As planned':2,'Unplanned':1,'Off plan':0};   /* an unplanned extra counts as 1 */
var PERKY=1.75,OKAY=1.0;         /* average at or above PERKY = perky, at or above OKAY = okay, below = droopy */

/* ---------- helpers ---------- */
var $=function(s){return document.querySelector(s)},PG='Ghost Trail',PGS='Ghost Trail setup',LK='gt-rows';
var p2=function(x){return String(x).padStart(2,'0')};
function ed(t){var d=new Date(t-6*36e5);return{d:d.getUTCFullYear()+'-'+p2(d.getUTCMonth()+1)+'-'+p2(d.getUTCDate()),t:p2(d.getUTCHours())+':'+p2(d.getUTCMinutes())}}
function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function jget(k,f){try{var v=JSON.parse(localStorage.getItem(k));return v==null?f:v}catch(e){return f}}
function jset(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}
function dt(d){return new Date(d+'T12:00:00Z')}
function add(d,n){var x=dt(d);x.setUTCDate(x.getUTCDate()+n);return x.toISOString().slice(0,10)}
function dow(d){return dt(d).getUTCDay()}
function wkday(d){var w=dow(d);return w>0&&w<6}
function prevMonth(m){var y=+m.slice(0,4),k=+m.slice(5,7)-1;if(!k){k=12;y--}return y+'-'+p2(k)}
function daysIn(m){return new Date(Date.UTC(+m.slice(0,4),+m.slice(5,7),0)).getUTCDate()}
function nice(d){return dt(d).toLocaleDateString('en-CA',{weekday:'long',month:'short',day:'numeric',timeZone:'UTC'})}
function short(d){return dt(d).toLocaleDateString('en-CA',{month:'short',day:'numeric',timeZone:'UTC'})}
function ts(r){return +String(r.id||'').split('-').pop()||0}
function fmtMin(m){m=Math.round(m);return m>=60?Math.floor(m/60)+' h '+(m%60?m%60+' min':''):m+' min'}

/* ---------- data ---------- */
/* ?demo shows made-up data so you can see every scene. Nothing in demo mode saves to this phone or your sheet. */
var DEMO=/[?&]demo\b/.test(location.search);
var L=DEMO?[]:jget(LK,[]),SH={gt:[],tut:[],setup:[],life:[]};
function save(){if(!DEMO)jset(LK,L.slice(0,800))}
function merge(a,b){var seen={},o=[];a.concat(b).forEach(function(r){if(!r||!r.id||seen[r.id])return;seen[r.id]=1;o.push(r)});return o}
function gtRows(){return merge(L,SH.gt)}
function queued(page){if(DEMO)return[];return jget('sheet-queue',[]).filter(function(r){return r.page===page})}
function tutRows(){return merge(queued('TUT'),SH.tut).filter(function(r){return /^\d{4}-\d{2}-\d{2}$/.test(r.date||'')})}
function minOf(r){var m=parseFloat(r.min);if(m>0)return m;if(r.mode==='Tick box'&&/climb/i.test(r.result||''))return CLIMB_TICK_MIN;return 0}
function minsUpTo(month,cutD,cutT){return tutRows().reduce(function(s,r){var st=r.start||'00:00';
 if(r.date.slice(0,7)===month&&(r.date<cutD||(r.date===cutD&&st<=cutT)))s+=minOf(r);return s},0)}
function trailMin(){var rs=merge(L,SH.setup).filter(function(r){return r.mode==='Setting'&&r.result==='Trail minutes per month'}).sort(function(a,b){return ts(b)-ts(a)});
 var v=rs.length?parseFloat(rs[0].details):0;return v>=100?v:TRAIL_MIN_DEFAULT}
function mealState(d,slot){var rs=gtRows().filter(function(r){return r.mode==='Meal'&&r.date===d&&r.details===slot}).sort(function(a,b){return ts(b)-ts(a)});
 return rs.length&&rs[0].result!=='Cleared'?rs[0].result:''}
function extras(d){var n=0;gtRows().filter(function(r){return r.mode==='Extra'&&r.date===d}).sort(function(a,b){return ts(a)-ts(b)}).forEach(function(r){n=r.result==='Added'?n+1:Math.max(0,n-1)});return n}
function dayScore(d){var s=0,n=0;MEALS.forEach(function(m){var v=mealState(d,m);if(v in SCORE){s+=SCORE[v];n++}});var x=extras(d);s+=x;n+=x;return{s:s,n:n}}
function moodAt(d){var s=0,n=0,days=0;for(var i=0;i<21&&days<MOOD_DAYS;i++){var x=add(d,-i);if(!wkday(x))continue;var c=dayScore(x);if(c.n){s+=c.s;n+=c.n;days++}}
 if(!n)return null;var a=s/n;return a>=PERKY?'perky':a>=OKAY?'okay':'droopy'}
function weekdaysBack(d,k){while(k>0){d=add(d,-1);if(wkday(d))k--}return d}
function shopDone(d){var rs=gtRows().filter(function(r){return r.mode==='Shop'&&r.date===d}).sort(function(a,b){return ts(b)-ts(a)});
 if(rs.length)return rs[0].result==='Done';
 return merge(queued('Life Log'),SH.life).some(function(r){return r.date===d&&/grocer/i.test(r.details||'')})}

/* ---------- writing to the sheet ---------- */
function put(row){row.page=row.page||PG;['start','end','min','timerSet','details','notes'].forEach(function(k){if(row[k]==null)row[k]=''});
 L=L.filter(function(x){return x.id!==row.id});L.unshift(row);save();if(!DEMO&&window.toSheet)toSheet(row);render()}

/* ---------- drawing ---------- */
var MOODW={perky:'perky',okay:'okay',droopy:'droopy'};
function avatar(x,y,s,mood,pose){mood=MOODW[mood]||'okay';
 var lean={perky:-2,okay:4,droopy:15}[mood],hy={perky:-35,okay:-34,droopy:-32}[mood],sit=pose==='sit'||pose==='eat',dy=sit?8:0;
 var skin='#b77a55',hair='#2b1d16',top='#6b4c8a',pants='#34405e',ln='stroke-linecap="round" stroke-width="3.2" fill="none"';
 var legs=sit?'<path d="M-2 -8 L8 -8 L9 0 M0 -8 L10 -6 L12 0" stroke="'+pants+'" '+ln+'/>':
  pose==='climb'?'<path d="M-1 -16 L-6 -9 L-3 -2 M1 -16 L5 -8 L7 -3" stroke="'+pants+'" '+ln+'/>':
  pose==='lift'?'<path d="M-1 -16 L-5 -8 L-5 0 M1 -16 L5 -8 L6 0" stroke="'+pants+'" '+ln+'/>':
  '<path d="M-1 -16 L-4 0 M1 -16 L4 0" stroke="'+pants+'" '+ln+'/>';
 var arms=pose==='climb'?'':
  pose==='lift'?'<path d="M-1 -26 L7 -31 L10 -36 M1 -26 L9 -29 L12 -34" stroke="'+skin+'" '+ln+' stroke-width="2.6"/>':
  pose==='eat'?'<path d="M1 -26 L6 -21 L9 -23" stroke="'+skin+'" '+ln+' stroke-width="2.6"/><ellipse cx="10" cy="-21" rx="5" ry="2.2" fill="#d9a06a"/><path d="M4 -24 L11 -21.5" stroke="#d9a06a" stroke-width="3" stroke-linecap="round" fill="#f4e3c2"/><line class="spoon" x1="6" y1="-22" x2="3.5" y2="-30" stroke="#888" stroke-width="1.2" stroke-linecap="round"/>':
  mood==='perky'?'<path d="M-1 -27 L-6 -20 M1 -27 L7 -21" stroke="'+skin+'" '+ln+' stroke-width="2.6"/>':
  mood==='droopy'?'<path d="M-1 -26 L-3 -16 M1 -26 L2 -16" stroke="'+skin+'" '+ln+' stroke-width="2.6"/>':
  '<path d="M-1 -27 L-4 -18 M1 -27 L4 -18" stroke="'+skin+'" '+ln+' stroke-width="2.6"/>';
 var eyes=mood==='droopy'?'<path d="M1 '+(hy-.2)+' h1.6 M3.4 '+(hy-.2)+' h1.6" stroke="#222" stroke-width=".7"/>':'<circle cx="1.8" cy="'+(hy-.6)+'" r=".75" fill="#222"/><circle cx="4.2" cy="'+(hy-.6)+'" r=".75" fill="#222"/>';
 var mouth={perky:'M1.2 '+(hy+2)+' q1.8 1.8 3.6 0',okay:'M1.5 '+(hy+2.3)+' h2.8',droopy:'M1.3 '+(hy+2.9)+' q1.6 -1.5 3.2 0'}[mood];
 var body='<rect x="-8.5" y="-29" width="5" height="11" rx="1.8" fill="#c2552d"/><path d="M-4.5 -16 L-4 -28 Q0 -30.5 4 -28 L4.5 -16 Z" fill="'+top+'"/>'+arms+
  '<circle cx="0" cy="'+hy+'" r="5.2" fill="'+skin+'"/><path d="M-5.2 '+hy+' Q-5 '+(hy-6.5)+' 1 '+(hy-5.6)+' Q4.6 '+(hy-5)+' 5 '+(hy-2.2)+' Q1 '+(hy-3.4)+' -1.4 '+(hy-1.8)+' L-2.4 '+(hy+3)+' Q-5 '+(hy+2)+' -5.2 '+hy+' Z" fill="'+hair+'"/><circle cx="-5.2" cy="'+(hy-3.6)+'" r="2.4" fill="'+hair+'"/>'+eyes+'<path d="'+mouth+'" stroke="#5a2a1a" stroke-width=".8" fill="none" stroke-linecap="round"/>'+(pose==='climb'?'<path d="M-2 -27 L-9 -36 L-8 -43 M2 -27 L9 -34 L9 -41" stroke="'+skin+'" '+ln+' stroke-width="2.6"/>':'');
 var cls=pose==='walk'?' class="walk'+(mood==='droopy'?' slow':'')+'"':'';
 return '<g transform="translate('+x+' '+y+') scale('+s+')"><g'+cls+'>'+legs+'<g transform="translate(0 '+dy+') rotate('+lean+' 0 -16)">'+body+'</g></g></g>'}
function ghost(x,y,s,mood){mood=MOODW[mood]||'okay';var sy=mood==='droopy'?.9:1,ey=mood==='droopy'?-25:-28;
 return '<g transform="translate('+x+' '+y+') scale('+s+' '+(s*sy)+')" opacity=".85"><g class="float"><path d="M-9 0 Q-10 -20 -8 -29 Q0 -41 8 -29 Q10 -20 9 0 q-2.25 -3.5 -4.5 0 q-2.25 -3.5 -4.5 0 q-2.25 -3.5 -4.5 0 q-2.25 -3.5 -4.5 0 Z" fill="#fbfbff" stroke="#aab0c4" stroke-width=".8"/>'+
  '<ellipse cx="-3" cy="'+ey+'" rx="1.6" ry="'+(mood==='droopy'?1:2.2)+'" fill="#2a2d3a"/><ellipse cx="3" cy="'+ey+'" rx="1.6" ry="'+(mood==='droopy'?1:2.2)+'" fill="#2a2d3a"/>'+
  (mood==='perky'?'<path d="M-2.2 -23 q2.2 2 4.4 0" stroke="#2a2d3a" stroke-width=".8" fill="none"/>':mood==='droopy'?'<path d="M-2 -20.5 q2 -1.6 4 0" stroke="#2a2d3a" stroke-width=".8" fill="none"/>':'')+'</g></g>'}
function sky(w,h,id,top,bot){return '<defs><linearGradient id="'+id+'" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="'+(top||'#bcd3ee')+'"/><stop offset="1" stop-color="'+(bot||'#f4e7d3')+'"/></linearGradient></defs><rect width="'+w+'" height="'+h+'" fill="url(#'+id+')"/>'}
function pine(x,y,s){return '<g transform="translate('+x+' '+y+') scale('+s+')"><rect x="-1" y="-6" width="2" height="6" fill="#6b4a2b"/><path d="M0 -30 L7 -14 L3 -14 L9 -4 L-9 -4 L-3 -14 L-7 -14 Z" fill="#2f6b4f"/></g>'}
function cloud(x,y,s){return '<g transform="translate('+x+' '+y+') scale('+s+')" fill="#fff" opacity=".85"><circle cx="0" cy="0" r="7"/><circle cx="9" cy="-3" r="9"/><circle cx="19" cy="0" r="7"/><rect x="0" y="0" width="19" height="7"/></g>'}
function svg(w,h,body,label){return '<svg viewBox="0 0 '+w+' '+h+'" role="img" aria-label="'+esc(label)+'">'+body+'</svg>'}

/* the trail strip: Rundle's ridge from the East End (left) to the main summit (right) */
var RIDGE=[[14,158],[52,128],[74,96],[92,104],[120,88],[142,96],[170,76],[194,84],[222,64],[246,72],[276,52],[300,58],[346,26]];
var SEG=[],LEN=0;RIDGE.forEach(function(p,i){if(i){var q=RIDGE[i-1],l=Math.hypot(p[0]-q[0],p[1]-q[1]);SEG.push([q,p,l]);LEN+=l}});
function at(f){f=Math.max(0,Math.min(1,f));var t=f*LEN;for(var i=0;i<SEG.length;i++){var g=SEG[i];if(t<=g[2]||i===SEG.length-1){var k=Math.min(1,t/g[2]);return[g[0][0]+(g[1][0]-g[0][0])*k,g[0][1]+(g[1][1]-g[0][1])*k]}t-=g[2]}}
function trailSVG(fy,fg,moodY,moodG,bubble,eating){
 var b=sky(360,190,'ts')+cloud(40,30,1)+cloud(190,22,.8)+'<path d="M0 150 L40 118 L70 132 L110 100 L150 128 L200 96 L240 124 L290 90 L360 120 L360 190 L0 190 Z" fill="#a9b9cf" opacity=".7"/>';
 b+='<path d="M0 190 L'+RIDGE.map(function(p){return p[0]+' '+p[1]}).join(' L')+' L360 90 L360 190 Z" fill="#8a8f9c"/>';
 b+='<path d="M'+RIDGE.map(function(p){return p[0]+' '+(p[1]+2)}).join(' L')+' L360 96 L360 190 L0 190 Z" fill="#6f7482" opacity=".55"/>';
 b+='<path d="M0 190 L0 172 Q90 160 180 176 T360 168 L360 190 Z" fill="#5e8f62"/>'+pine(24,176,.9)+pine(300,180,.8)+pine(330,176,1);
 b+='<path d="M'+RIDGE.map(function(p){return p.join(' ')}).join(' L')+'" stroke="#f3ead7" stroke-width="2" stroke-dasharray="4 3" fill="none"/>';
 MILESTONES.forEach(function(m,i){if(!i)return;var p=at(m[0]),got=fy>=m[0];b+='<g transform="translate('+p[0]+' '+p[1]+')"><line x1="0" y1="0" x2="0" y2="-12" stroke="#4a3a2a" stroke-width="1"/><path d="M0 -12 L8 -9.5 L0 -7 Z" fill="'+(got?'#e0a526':'#fff')+'" stroke="#4a3a2a" stroke-width=".5"/></g>'});
 if(fg!=null){var g=at(fg);b+=ghost(g[0]-(Math.abs(fg-fy)<.02?9:0),g[1],.62,moodG)}
 var y=at(fy);b+=avatar(y[0],y[1],.66,moodY,eating?'eat':'walk');
 if(bubble){var w=Math.max(70,bubble.length*5.6+14),bx=Math.max(4,Math.min(356-w,y[0]-w/2)),by=Math.max(4,y[1]-52);
  b+='<g><rect x="'+bx+'" y="'+by+'" width="'+w+'" height="18" rx="9" fill="#fff" stroke="#34405e" stroke-width="1"/><text x="'+(bx+w/2)+'" y="'+(by+12.5)+'" font-size="10.5" text-anchor="middle" fill="#1f1d1a" font-family="-apple-system,Segoe UI,sans-serif">'+esc(bubble)+'</text></g>'}
 return svg(360,190,b,'Trail snapshot: '+bubble)}

/* full scenes */
function groundScene(id,top,bot,grass){return sky(360,240,id,top,bot)+cloud(50,36,1)+cloud(250,26,.9)+'<path d="M0 150 L60 90 L110 130 L170 70 L230 124 L300 80 L360 118 L360 240 L0 240 Z" fill="#a9b9cf" opacity=".6"/><path d="M0 240 L0 190 Q120 170 220 190 T360 184 L360 240 Z" fill="'+(grass||'#6f9a64')+'"/>'}
function fire(x,y){return '<g transform="translate('+x+' '+y+')"><path d="M-12 0 L12 -5 M-12 -5 L12 0" stroke="#6b4a2b" stroke-width="4" stroke-linecap="round"/><path class="flame" d="M0 -26 Q9 -12 5 -4 Q0 0 -5 -4 Q-9 -12 0 -26 Z" fill="#f08a24"/><path class="flame" d="M0 -17 Q5 -9 2.5 -4 Q0 -2 -2.5 -4 Q-5 -9 0 -17 Z" fill="#ffd34d"/></g>'}
function scene(kind,mood,idx){var b,c;
 if(kind==='climb'){b=sky(360,240,'sc','#9fc2e8','#e9eef4')+cloud(40,40,1)+'<path d="M150 240 L170 20 L260 0 L360 10 L360 240 Z" fill="#8d8a86"/><path d="M190 40 L200 90 L188 140 M240 30 L232 80 L246 130 M300 60 L290 110" stroke="#6c6965" stroke-width="2" fill="none"/>'+
  '<circle cx="226" cy="22" r="3" fill="#ccc" stroke="#555"/><path d="M226 22 L222 128" stroke="#e0a526" stroke-width="1.6"/>'+avatar(222,150,1.5,mood,'climb')+'<path d="M0 240 L0 214 Q80 204 150 220 L150 240 Z" fill="#6f9a64"/>'+pine(40,220,1.1)+pine(90,226,.9);
  c='You climbed up the mountain today.'}
 else if(kind==='ridge'){b=sky(360,240,'sc')+cloud(60,40,1)+cloud(260,30,.9)+'<path d="M0 240 L0 160 L70 140 L140 150 L210 120 L280 132 L360 104 L360 240 Z" fill="#8a8f9c"/><path d="M0 160 L70 140 L140 150 L210 120 L280 132 L360 104" stroke="#f3ead7" stroke-width="2.5" stroke-dasharray="6 4" fill="none"/>'+avatar(170,132,1.5,mood,'walk')+pine(30,200,1.2)+pine(330,170,1);
  c='You walked the ridge today.'}
 else if(kind==='lift'){var o=OBSTACLES[idx%OBSTACLES.length],t=o[0];b=groundScene('sc')+'<path d="M0 206 Q180 196 360 206" stroke="#c8b48a" stroke-width="14" fill="none"/>';
  if(t==='rockfall')b+='<g fill="#8d8a86" stroke="#6c6965"><circle cx="230" cy="200" r="14"/><circle cx="256" cy="204" r="10"/><circle cx="244" cy="186" r="9"/><circle cx="272" cy="198" r="7"/></g><circle cx="175" cy="140" r="9" fill="#8d8a86" stroke="#6c6965"/>'+avatar(158,208,1.5,mood,'lift');
  else if(t==='tree')b+='<g><rect x="168" y="190" width="140" height="16" rx="8" fill="#7a5433" transform="rotate(-8 168 198)"/><path d="M280 180 l18 -14 M250 184 l10 -16 M300 178 l16 4" stroke="#7a5433" stroke-width="4" stroke-linecap="round"/><circle cx="300" cy="166" r="10" fill="#3f7d57"/></g>'+avatar(160,210,1.5,mood,'lift');
  else if(t==='hut')b+='<g transform="rotate(-14 250 206)"><rect x="216" y="150" width="70" height="56" fill="#a0744a" stroke="#6b4a2b"/><path d="M208 152 L251 118 L294 152 Z" fill="#8a3b2a"/><rect x="242" y="176" width="16" height="30" fill="#5a3b22"/></g><path d="M186 208 L212 168" stroke="#7a5433" stroke-width="5" stroke-linecap="round"/>'+avatar(176,210,1.5,mood,'lift');
  else if(t==='elves')b+=[240,276].map(function(x,i){return '<g transform="translate('+x+' 208)"><path d="M-6 0 L-5 -16 L5 -16 L6 0 Z" fill="#3f7d57"/><circle cx="0" cy="-20" r="4.5" fill="#e6b48e"/><path d="M-5 -22 L0 -36 L5 -22 Z" fill="#b3203f"/><circle cx="'+(i?9:-9)+'" cy="-10" r="6" fill="#c8b48a"/></g>'}).join('')+'<circle cx="172" cy="158" r="9" fill="#c8b48a"/>'+avatar(160,210,1.5,mood,'lift');
  else b+='<g><rect x="236" y="176" width="30" height="30" fill="#c9a06c" stroke="#8a6a44"/><rect x="268" y="184" width="24" height="22" fill="#c9a06c" stroke="#8a6a44"/><rect x="244" y="150" width="22" height="26" fill="#c9a06c" stroke="#8a6a44"/><path d="M236 191 h30 M268 195 h24" stroke="#8a6a44"/></g><rect x="160" y="146" width="20" height="16" fill="#c9a06c" stroke="#8a6a44"/><g transform="translate(316 208)"><path d="M-5 0 L-4 -16 L4 -16 L5 0 Z" fill="#2f7d74"/><circle cx="0" cy="-20" r="4.5" fill="#d9a77c"/></g>'+avatar(160,210,1.5,mood,'lift');
  b+=pine(30,200,1.1);c=o[1]}
 else if(kind==='forage'){var full=idx;b=groundScene('sc','#bcd3ee','#f4e7d3','#79a35f')+[[60,196],[120,204],[290,198]].map(function(p){return '<g transform="translate('+p[0]+' '+p[1]+')"><circle r="14" fill="#3f7d57"/><circle cx="-5" cy="-3" r="2.2" fill="#b3203f"/><circle cx="4" cy="-6" r="2.2" fill="#b3203f"/><circle cx="6" cy="3" r="2.2" fill="#6b4c8a"/></g>'}).join('')+
  '<g transform="translate(330 214)"><rect x="-2" y="-8" width="4" height="8" fill="#eee"/><path d="M-9 -8 Q0 -18 9 -8 Z" fill="#b3203f"/><circle cx="-3" cy="-11" r="1.2" fill="#fff"/></g>'+
  '<g transform="translate(230 214)">'+(full?'<circle cx="-9" cy="-14" r="6" fill="#e0a526"/><circle cx="1" cy="-17" r="6" fill="#b3203f"/><circle cx="10" cy="-13" r="6" fill="#3f7d57"/><path d="M-4 -22 l-2 -8 M8 -20 l3 -8" stroke="#3f7d57" stroke-width="2.5"/>':'')+'<path d="M-18 -12 L18 -12 L13 6 L-13 6 Z" fill="#c8924a" stroke="#8a6a44"/><path d="M-16 -6 h32 M-14 0 h28" stroke="#8a6a44"/><path d="M-14 -12 Q0 -34 14 -12" stroke="#8a6a44" stroke-width="2" fill="none"/></g>'+avatar(188,212,1.5,mood,'walk');
  c=full?'Foraging day: your basket is full from your grocery shop.':'Foraging day: the basket fills when you log your grocery shop.'}
 else if(kind==='camp'){b=groundScene('sc','#f2c99a','#fbeede','#7fae68')+pine(70,214,1.9)+pine(160,210,1.8)+'<path class="swing" d="M72 196 Q115 224 158 194" stroke="#b5841c" stroke-width="5" fill="none"/>'+
  fire(250,214)+'<path d="M236 214 L250 176 L264 214" stroke="#4a3a2a" stroke-width="1.5" fill="none"/><path d="M250 176 L250 184" stroke="#4a3a2a"/><path d="M241 184 h18 l-2 10 h-14 Z" fill="#4a4a4a"/>'+
  '<g><path d="M278 226 l16 -6 l2 6 Z" fill="#f08a24"/><path d="M294 220 l5 -4 M294 220 l6 -1" stroke="#3f7d57" stroke-width="1.5"/><circle cx="222" cy="226" r="6" fill="#e9d7a8" stroke="#c9b380"/><circle cx="234" cy="229" r="5" fill="#8a3b5a"/><path d="M300 214 q5 -8 10 0 q5 -8 10 0" stroke="#3f7d57" stroke-width="3" fill="none"/></g>'+
  '<g transform="translate(150 234) skewX(-20)"><rect x="0" y="-8" width="62" height="12" fill="#c9a66b"/><path d="M6 -8 v12 M14 -8 v12 M22 -8 v12 M30 -8 v12 M38 -8 v12 M46 -8 v12 M54 -8 v12" stroke="#a8874f"/></g>'+avatar(170,226,1.4,mood,'sit');
  c='Camp in the alpine meadow: hammock, campfire with a pot on, meal prep ingredients and your jute yoga mat.'}
 else if(kind==='recover'){b=groundScene('sc','#f0b98a','#fbe9d8','#6f9a64')+fire(210,214)+'<ellipse cx="150" cy="226" rx="26" ry="6" fill="#8d8a86"/>'+avatar(140,222,1.5,'perky','eat')+pine(40,214,1.3)+pine(320,210,1.1);
  c='Recovery: after some good days you stopped for a proper meal by the fire and straightened up.'}
 else{b=groundScene('sc')+'<path d="M0 206 Q180 196 360 206" stroke="#c8b48a" stroke-width="14" fill="none"/><ellipse cx="180" cy="208" rx="30" ry="12" fill="#8d8a86"/>'+avatar(172,204,1.5,mood,'sit')+pine(60,204,1.2)+pine(300,204,1.1);
  c='No workout logged yet today, so you are resting on the trail.'}
 return{svg:svg(360,240,b,c),cap:c}}

/* ---------- state for today ---------- */
var now,T,MON,firstMonth,beforeSeason;
function today(){now=ed(Date.now());T=now.d;MON=T.slice(0,7);firstMonth=!DEMO&&MON<=SEASON_START;beforeSeason=!DEMO&&MON<SEASON_START}
function ghostDate(){var pm=prevMonth(MON);return pm+'-'+p2(Math.min(+T.slice(8),daysIn(pm)))}
function todayScenes(){var out=[],tut=tutRows().filter(function(r){return r.date===T}).sort(function(a,b){return(a.start||'')<(b.start||'')?-1:1});
 var lifts=tutRows().filter(function(r){return r.date.slice(0,7)===MON&&r.date<T&&SCENE_OF[r.result]==='lift'}).map(function(r){return r.date}).filter(function(d,i,a){return a.indexOf(d)===i}).length;
 tut.forEach(function(r){var k=SCENE_OF[r.result]||'ridge';if(out.every(function(x){return x[0]!==k}))out.push([k,k==='lift'?lifts:0])});
 var w=dow(T);if(w===6)out.push(['forage',shopDone(T)?1:0]);if(w===0)out.push(['camp',0]);
 var cur=moodAt(T),prev=moodAt(weekdaysBack(T,2));if(cur==='perky'&&prev&&prev!=='perky')out.push(['recover',0]);
 if(!out.length)out.push(['rest',0]);
 if(DEMO)out=[['climb',0],['ridge',0],['lift',0],['lift',1],['lift',2],['lift',3],['lift',4],['forage',0],['forage',1],['camp',0],['recover',0],['rest',0]];return out}
var NAMES={climb:'Climb',ridge:'Ridge walk',lift:'Clear the path',forage:'Foraging',camp:'Camp',recover:'Recovery',rest:'Resting'};

/* ---------- render ---------- */
var eatingUntil=0,sceneOpen=null,sceneIdx=0;
function render(){today();
 var TM=trailMin(),you=minsUpTo(MON,T,now.t),fy=you/TM,gd=ghostDate(),g=firstMonth?null:minsUpTo(prevMonth(MON),gd,now.t),fg=g==null?null:g/TM;
 var my=moodAt(T),mg=firstMonth?null:moodAt(gd),bubble;
 if(g==null)bubble=fmtMin(you)+' this month';else{var d=Math.round(you-g);bubble=Math.abs(d)<1?'Level with your ghost':fmtMin(Math.abs(d))+(d<0?' behind':' ahead')}
 $('#trail').innerHTML=trailSVG(fy,fg,my||'okay',mg||'okay',bubble,Date.now()<eatingUntil);
 $('#youMin').textContent=fmtMin(you);$('#youMood').textContent=my?'Feeling '+my:'No meals logged';
 $('#ghostLbl').textContent=g==null?'Ghost':'Ghost, '+short(gd);$('#ghostMin').textContent=g==null?'–':fmtMin(g);$('#ghostMood').textContent=g==null?'Not out yet':(mg?'Feeling '+mg:'No meals logged');
 $('#gapTxt').textContent=bubble;
 var nx=MILESTONES.filter(function(m){return m[0]>fy})[0];$('#nextTxt').textContent=nx?'Next: '+nx[1]+' in '+fmtMin(nx[0]*TM-you):'Main summit reached this month';
 var leg=LEGS.filter(function(l){return fy>=l[0]&&fy<l[1]})[0];$('#sub').textContent=(leg?leg[2]:'On the main summit')+' · '+nice(T);
 var bn=$('#banner');bn.hidden=!firstMonth&&!DEMO;bn.textContent=DEMO?'Demo with made-up workouts and meals. Nothing here saves. Open the page without ?demo for your real trail.':beforeSeason?'Your season starts Friday Jan 1. Until then this is a practice walk on this month\u2019s log, with no ghost.':'This is your first month, so there\u2019s no ghost yet. You walk the trail alone. From February, last month\u2019s you walks it too.';
 /* meals */
 var md=$('#mealDay');if(!md.value||md.value>T)md.value=T;md.max=T;md.min=add(T,-14);$('#mealToday').hidden=md.value===T;var D=md.value;
 if(!wkday(D)){$('#mealNote').textContent='Weekends don\u2019t count toward your mood. Pick a weekday to log its meals.';$('#mealList').innerHTML='';$('.extra').hidden=true}
 else{$('#mealNote').textContent=(D===T?'Today':nice(D))+': one tap per meal or snack. Tap it again to clear.';$('.extra').hidden=false;
  $('#mealList').innerHTML=MEALS.map(function(m){var v=mealState(D,m);return '<div class="meal"><b>'+esc(m)+'</b>'+[['As planned','p'],['Unplanned','u'],['Off plan','o']].map(function(o){return '<button class="'+o[1]+'" data-s="'+esc(m)+'" data-v="'+o[0]+'" aria-pressed="'+(v===o[0])+'">'+o[0]+'</button>'}).join('')+'</div>'}).join('');
  var x=extras(D);$('#extraTxt').textContent='Unplanned extras: '+x;$('#extraMinus').disabled=!x}
 /* weekend */
 var w=dow(T),wk=$('#weekend');wk.hidden=!(w===6||w===0);
 if(w===6){$('#wkTitle').textContent='Saturday: foraging';var sd=shopDone(T);$('#wkNote').textContent=sd?'Your basket is full. Grocery shop logged today.':'Rest day. Log your grocery shop and the basket fills.';var sb=$('#shopB');sb.hidden=false;sb.textContent=sd?'Undo grocery shop':'I did my grocery shop';sb.className=sd?'wide':'go wide'}
 else if(w===0){$('#wkTitle').textContent='Sunday: camp in the alpine meadow';$('#wkNote').textContent='Rest day by the fire: hammock, meal prep and your yoga mat.';$('#shopB').hidden=true}
 /* settings */
 if(document.activeElement!==$('#trailMin'))$('#trailMin').value=TM;$('#tickMin').textContent=CLIMB_TICK_MIN;
 $('#msList').innerHTML=MILESTONES.map(function(m){return '<li>'+esc(m[1])+': '+fmtMin(m[0]*TM)+(fy>=m[0]&&m[0]>0?' ✓':'')+'</li>'}).join('');
 if(sceneOpen)drawScene();logT()}
function drawScene(){var sc=todayScenes();if(sceneIdx>=sc.length)sceneIdx=0;var my=moodAt(T)||'okay';
 $('#sceneTabs').innerHTML=sc.length>1?sc.map(function(s,i){return '<button role="tab" data-i="'+i+'" aria-selected="'+(i===sceneIdx)+'">'+NAMES[s[0]]+'</button>'}).join(''):'<b>'+NAMES[sc[0][0]]+'</b>';
 var r=scene(sc[sceneIdx][0],my,sc[sceneIdx][1]);$('#sceneArt').innerHTML=r.svg;$('#sceneCap').textContent=r.cap}
function logT(){var rs=gtRows().slice().sort(function(a,b){return ts(b)-ts(a)}).slice(0,30);
 $('#logT').innerHTML=rs.length?'<table><thead><tr><th>Day</th><th>Time</th><th>What</th></tr></thead><tbody>'+rs.map(function(r){var t=r.start||(String(r.notes).match(/\d{2}:\d{2}/)||[''])[0];
  var what=r.mode==='Meal'?r.details+': '+r.result:r.mode==='Extra'?'Unplanned extra '+r.result.toLowerCase():r.mode==='Shop'?'Grocery shop '+(r.result==='Done'?'logged':'undone'):r.mode==='Setting'?r.result+': '+r.details:r.result+(r.min!==''?' · '+r.min+' min':'');
  return '<tr><td>'+esc(short(r.date))+'</td><td>'+esc(t)+'</td><td>'+esc(what)+'</td></tr>'}).join('')+'</tbody></table>':'<p class="lbl">Nothing logged here yet.</p>'}

/* ---------- taps ---------- */
function row(o){var n=Date.now(),a=ed(n);o.start=o.start!=null?o.start:a.t;o.id=o.id||('gt-'+o.mode.toLowerCase()+'-'+o.date+'-'+n);return o}
function feed(){eatingUntil=Date.now()+2600;var t=$('#feed');if(!t){t=document.createElement('div');t.id='feed';t.style.cssText='position:fixed;left:50%;bottom:16px;transform:translateX(-50%);width:150px;background:var(--panel);border:1px solid var(--line);border-radius:16px;padding:6px;box-shadow:0 6px 24px #0003;z-index:20;text-align:center;font-size:13px';document.body.appendChild(t)}
 t.innerHTML=svg(120,80,sky(120,80,'fd','#f0c9a0','#fbeede')+'<path d="M0 80 L0 66 Q60 58 120 66 L120 80 Z" fill="#6f9a64"/>'+avatar(52,78,1.9,moodAt(T)||'okay','eat'),'Your avatar eating')+'<div>Nom nom</div>';t.hidden=false;
 clearTimeout(feed.t);feed.t=setTimeout(function(){t.hidden=true;render()},2600)}
$('#mealList').addEventListener('click',function(e){var b=e.target.closest('button[data-s]');if(!b)return;var D=$('#mealDay').value,slot=b.dataset.s,v=b.dataset.v,cur=mealState(D,slot);if(cur===v)v='Cleared';
 var n=Date.now(),a=ed(n),back=D<a.d;
 put({date:D,start:back?'':a.t,end:'',min:'',mode:'Meal',timerSet:'',result:v,details:slot,notes:back?'Tapped '+a.d+' '+a.t+' (Edmonton)':'',id:'gt-meal-'+D+'-'+slot.toLowerCase().replace(/[^a-z]+/g,'')+'-'+n});
 if(v==='As planned'||v==='Unplanned')feed()});
function extra(res){var D=$('#mealDay').value,n=Date.now(),a=ed(n),back=D<a.d;put({date:D,start:back?'':a.t,mode:'Extra',result:res,details:'Unplanned extra',notes:back?'Tapped '+a.d+' '+a.t+' (Edmonton)':'',id:'gt-extra-'+D+'-'+n});if(res==='Added')feed()}
$('#extraPlus').onclick=function(){extra('Added')};$('#extraMinus').onclick=function(){if(extras($('#mealDay').value))extra('Removed')};
$('#mealDay').addEventListener('change',function(){var t=ed(Date.now()).d,el=$('#mealDay');if(!el.value||el.value>t)el.value=t;render()});
$('#mealToday').onclick=function(){$('#mealDay').value=ed(Date.now()).d;render()};
$('#shopB').onclick=function(){today();put(row({date:T,mode:'Shop',result:shopDone(T)?'Undone':'Done',details:'Grocery shop'}))};
$('#trailSave').onclick=function(){var v=Math.round(parseFloat($('#trailMin').value));if(!(v>=100)){alert('Type at least 100 minutes.');return}today();put(row({date:T,page:PGS,mode:'Setting',result:'Trail minutes per month',details:String(v)}))};
/* watching the full scene is logged with when you opened it and how long you watched */
function closeScene(){if(!sceneOpen)return;var st=sceneOpen,n=Date.now(),a=ed(st),b=ed(n);sceneOpen=null;$('#scene').hidden=true;$('#watchB').hidden=false;
 put({date:a.d,start:a.t,end:b.t,min:Math.round((n-st)/600)/100,mode:'Start/Stop',result:'Watched scene',details:todayScenes().map(function(s){return NAMES[s[0]]}).join(', '),id:'gt-watch-'+st})}
$('#watchB').onclick=function(){sceneOpen=Date.now();sceneIdx=0;$('#scene').hidden=false;$('#watchB').hidden=true;drawScene();$('#scene').scrollIntoView({behavior:'smooth',block:'start'})};
$('#sceneClose').onclick=closeScene;
$('#sceneTabs').addEventListener('click',function(e){var b=e.target.closest('[data-i]');if(!b)return;sceneIdx=+b.dataset.i;drawScene()});
document.addEventListener('visibilitychange',function(){if(document.hidden)closeScene();else render()});addEventListener('pagehide',closeScene);

/* ---------- read your sheet ---------- */
if(DEMO){(function(){today();var K=['Morning','Gym','Walk','Climbing'],pm=prevMonth(MON);
 [[MON,+T.slice(8),50],[pm,daysIn(pm),45]].forEach(function(a){for(var d=1;d<=a[1];d++){var day=a[0]+'-'+p2(d);if(!wkday(day)&&d%3)continue;
  SH.tut.push({id:'demo-'+day+'-a',date:day,page:'TUT',start:'06:00',min:a[2]+(d%4)*5,mode:'Start/Stop',result:K[d%4]});
  if(d%7===4)SH.tut.push({id:'demo-'+day+'-b',date:day,page:'TUT',start:'19:00',min:'',mode:'Tick box',result:'Climbing'})}});
 for(var i=1;i<10;i++){var day=add(T,-i);if(!wkday(day))continue;MEALS.forEach(function(m,j){L.push({id:'gt-meal-'+day+'-'+j+'-'+(1000+i*10+j),date:day,page:PG,mode:'Meal',result:(i+j)%5?'As planned':'Unplanned',details:m,start:'12:00',notes:'',min:''})})}
 SH.tut.push({id:'demo-today',date:T,page:'TUT',start:'00:00',min:40,mode:'Start/Stop',result:'Gym'})})()}
render();setInterval(render,60000);
addEventListener('load',function(){if(!window.sheetLog||DEMO)return;
 sheetLog('TUT',function(r){SH.tut=(r||[]).filter(function(x){return x.page==='TUT'});render()});
 sheetLog(PG,function(r){SH.gt=(r||[]).filter(function(x){return x.page===PG});render()});
 sheetLog(PGS,function(r){SH.setup=(r||[]).filter(function(x){return x.page===PGS});render()});
 sheetLog('Life Log',function(r){SH.life=(r||[]).filter(function(x){return x.page==='Life Log'});render()})});
})();
