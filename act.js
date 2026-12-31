/* Shared engine for simple activity pages.
   A page sets window.ACT = {page, presets, intro, setup(api), result(api)} before loading this file.
   api: el (content box), S (saved state for this page), save(), running(), sessionNote(). */
(function(){
var A=window.ACT,$=function(s){return document.querySelector(s)},K='act-'+A.page;
var ed=function(t){var d=new Date(t-6*3600e3),p=function(x){return String(x).padStart(2,'0')};return{d:d.getUTCFullYear()+'-'+p(d.getUTCMonth()+1)+'-'+p(d.getUTCDate()),t:p(d.getUTCHours())+':'+p(d.getUTCMinutes())}};
var fmt=function(ms){var neg=ms<0,s=Math.floor(Math.abs(ms)/1000);return(neg?'+':'')+Math.floor(s/60)+':'+String(s%60).padStart(2,'0')};
var S={pick:0,run:null,log:[],p:{}};try{var v=JSON.parse(localStorage.getItem(K));if(v&&v.log)S=v;S.p=S.p||{}}catch(e){}
var save=function(){try{localStorage.setItem(K,JSON.stringify(S))}catch(e){}};
var SH=[],tk=null,chimed=false;
document.title=A.page;$('#title').textContent=A.page;$('#sub').textContent=A.intro||'';
function act(R,now){return(R.paused||now)-R.at-R.pms}
function chips(){$('#chips').innerHTML=[[0,'Start/Stop']].concat(A.presets.map(function(m){return[m,m+' min']})).map(function(a){return'<button class="chip" data-t="'+a[0]+'" aria-pressed="'+(S.pick===a[0])+'"'+(S.run?' disabled':'')+'>'+a[1]+'</button>'}).join('')}
/* Tapping a timer chip (e.g. 5 min) starts it at once, so the log shows when you tapped it and which timer. Start/Stop just selects. */
$('#chips').onclick=function(e){var b=e.target.closest('[data-t]');if(!b||S.run)return;S.pick=+b.dataset.t;save();chips();tick();if(S.pick)$('#go').click()};
function tick(){var R=S.run,now=Date.now();
 $('#go').textContent=R?(R.paused?'Resume':'Pause'):'Start';$('#stopB').disabled=!R;
 if(!R){$('#clock').textContent=S.pick?fmt(S.pick*60000):'0:00';$('#state').textContent='';return}
 var a=act(R,now);A.onTick&&typeof api!=='undefined'&&A.onTick(api,a,R);
 if(R.min){var left=R.min*60000-a;$('#clock').textContent=fmt(left);
  if(left<=0&&!R.chimed){R.chimed=1;save();beep()}
  $('#state').textContent=R.paused?'Paused':left>0?R.min+' min countdown':'Time\u2019s up. Finish what you\u2019re on, then tap Stop.'}
 else{$('#clock').textContent=fmt(a);$('#state').textContent=R.paused?'Paused':'Running. Tap Stop when you\u2019re done.'}}
function beep(){try{navigator.vibrate&&navigator.vibrate([300,150,300]);var c=new(window.AudioContext||window.webkitAudioContext)(),o=c.createOscillator(),g=c.createGain();o.frequency.value=880;g.gain.value=.2;o.connect(g);g.connect(c.destination);o.start();o.stop(c.currentTime+.7)}catch(e){}}
$('#go').onclick=function(){var now=Date.now(),R=S.run;
 if(!R){S.run={at:now,min:S.pick,pms:0,paused:0};A.onStart&&A.onStart(api)}
 else if(R.paused){R.pms+=now-R.paused;R.paused=0}else R.paused=now;
 save();chips();tick();clearInterval(tk);tk=setInterval(tick,250);api.refresh()};
$('#stopB').onclick=function(){var R=S.run;if(!R)return;var now=Date.now(),a=act(R,now),r=(A.result?A.result(api):{})||{};
 var st=ed(R.at),en=ed(now),row={date:st.d,page:A.page,start:st.t,end:en.t,min:Math.round(a/600)/100,mode:R.min?'Countdown':'Start/Stop',timerSet:R.min||'',result:r.result||'Done',details:r.details||'',notes:($('#note')?$('#note').value.trim():''),id:A.page.replace(/\W+/g,'-').toLowerCase()+'-'+R.at};
 S.run=null;clearInterval(tk);S.log.unshift(row);S.log=S.log.slice(0,300);if($('#note'))$('#note').value='';
 A.onStop&&A.onStop(api,row);save();window.toSheet&&toSheet(row);chips();tick();logV();api.refresh();$('#state').textContent='Logged.'};
function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function logV(){var seen={},L=[];S.log.concat(SH.filter(function(r){return r.mode!=='Idea'})).forEach(function(r){if(r.id&&!seen[r.id]){seen[r.id]=1;L.push(r)}});
 L.sort(function(x,y){return(x.date+String(x.start).padStart(5,'0'))<(y.date+String(y.start).padStart(5,'0'))?1:-1});
 $('#logT').innerHTML=L.length?'<table><thead><tr><th>Day</th><th>Start</th><th>Min</th><th>What</th></tr></thead><tbody>'+L.slice(0,30).map(function(r){return'<tr><td>'+esc(r.date)+'</td><td>'+esc(r.start)+'</td><td>'+(r.min===''?'':Math.round(+r.min))+'</td><td>'+esc([r.result,r.details].filter(Boolean).join(' \u00b7 '))+'</td></tr>'}).join('')+'</tbody></table>':'<p class="lbl">No sessions yet.</p>'}
var api={el:$('#content'),S:S.p,save:save,esc:esc,running:function(){return!!S.run&&!S.run.paused},started:function(){return!!S.run},refresh:function(){A.render&&A.render(api)},log:function(){return S.log}};
chips();tick();if(S.run)tk=setInterval(tick,250);A.render&&A.render(api);logV();
document.addEventListener('visibilitychange',function(){if(!document.hidden)tick()});
addEventListener('load',function(){window.sheetLog&&sheetLog(A.page,function(r){SH=(r||[]).filter(function(x){return x.page===A.page});logV()})});
})();
