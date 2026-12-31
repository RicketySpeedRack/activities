/* Quick checks on the Life Log launcher. One tap logs a date and time stamp to the sheet.
   To add, rename or remove a check, edit the list below. "goal" (optional) is how many
   days you aim to go between checks; the label turns amber once you pass it. */
var CHECKS=[
 {group:'Laundry',items:[
  {name:'Washed beddings',goal:7},
  {name:'Washed couch cover'},
  {name:'Washed clothes'},
  {name:'Washed towels'},
  {name:'Laundromat wash',hint:'big items, cat items too'}]},
 {group:'Bathroom',items:[
  {name:'Cleaned toilet'},
  {name:'Cleaned sink'},
  {name:'Cleaned shower'}]},
 {group:'Cat',items:[
  {name:'Scooped cat litter'},
  {name:'Changed cat litter'},
  {name:'Cleaned cat water dispenser'},
  {name:'Filled cat food dispenser'}]},
 {group:'Home',items:[
  {name:'Watered plants'},
  {name:'Took out trash'}]}
];
(function(){
var $=function(s){return document.querySelector(s)},K='lifelog-checks',UNDO=6000;
var ed=function(t){var d=new Date(t-6*3600e3),p=function(x){return String(x).padStart(2,'0')};return{d:d.getUTCFullYear()+'-'+p(d.getUTCMonth()+1)+'-'+p(d.getUTCDate()),t:p(d.getUTCHours())+':'+p(d.getUTCMinutes())}};
var esc=function(x){return String(x).replace(/[&<>"']/g,function(c){return'&#'+c.charCodeAt(0)+';'})};
var L=[];try{L=JSON.parse(localStorage.getItem(K))||[]}catch(e){}
var SH=[],pend={};
var save=function(){try{localStorage.setItem(K,JSON.stringify(L.slice(0,500)))}catch(e){}};
/* rows tapped but not yet sent wait here, so a closed page still sends them next time */
var PK='lifelog-checks-pending';
function pendGet(){try{return JSON.parse(localStorage.getItem(PK))||[]}catch(e){return[]}}
function pendPut(a){try{localStorage.setItem(PK,JSON.stringify(a))}catch(e){}}
function send(id){var a=pendGet(),r=a.filter(function(x){return x.id===id})[0];if(!r)return;pendPut(a.filter(function(x){return x.id!==id}));delete pend[id];window.toSheet&&toSheet(r);draw()}
function sendAll(){pendGet().forEach(function(r){send(r.id)})}
function last(name){var best='';L.concat(SH).forEach(function(r){if(r.mode==='Check'&&r.details===name&&r.date>best)best=r.date});return best}
function daysSince(d){if(!d)return null;var t=ed(Date.now()).d;return Math.round((Date.parse(t)-Date.parse(d))/864e5)}
function label(n){return n===null?'Not yet':n<=0?'Today':n===1?'1 day ago':n+' days ago'}
function draw(){var box=$('#checks');if(!box)return;
 box.innerHTML=CHECKS.map(function(g){return'<h3 class="cg">'+esc(g.group)+'</h3>'+g.items.map(function(it){
  var n=daysSince(last(it.name)),over=it.goal&&(n===null||n>it.goal),p=Object.keys(pend).filter(function(id){return pend[id]===it.name})[0];
  return'<div class="ck"><button class="ckb" data-n="'+esc(it.name)+'"'+(p?' disabled':'')+'><b>'+esc(it.name)+'</b>'+(it.hint?'<small>'+esc(it.hint)+'</small>':'')+'</button>'+
   (p?'<button class="undo" data-u="'+p+'">Undo</button>':'<span class="since'+(over?' over':'')+'">'+label(n)+(it.goal?' <small>(aim every '+it.goal+' days)</small>':'')+'</span>')+'</div>'}).join('')}).join('')}
document.addEventListener('click',function(e){var b=e.target.closest('.ckb'),u=e.target.closest('.undo');
 if(b){var now=Date.now(),a=ed(now),name=b.dataset.n,slug=name.toLowerCase().replace(/[^a-z0-9]+/g,'-');
  var row={date:a.d,page:'Life Log',start:a.t,end:a.t,min:'',mode:'Check',timerSet:'',result:'Done',details:name,notes:'',id:'lifelog-check-'+slug+'-'+now};
  L.unshift(row);save();var q=pendGet();q.push(row);pendPut(q);pend[row.id]=name;draw();
  setTimeout(function(){send(row.id)},UNDO)}
 if(u){var id=u.dataset.u;pendPut(pendGet().filter(function(x){return x.id!==id}));L=L.filter(function(x){return x.id!==id});delete pend[id];save();draw()}});
document.addEventListener('visibilitychange',function(){if(document.hidden)sendAll();else draw()});addEventListener('pagehide',sendAll);
sendAll();draw();
addEventListener('load',function(){window.sheetLog&&sheetLog('Life Log',function(r){SH=(r||[]).filter(function(x){return x.mode==='Check'});draw()})});
})();
