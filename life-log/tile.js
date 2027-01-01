/* One chore page. Set window.TILE={name,emoji,sub} before loading this file. */
(function(){
var T=window.TILE,$=function(s){return document.querySelector(s)},K='lifelog-'+T.name.toLowerCase(),PRE=T.pre||[2,5,10,15];
var ed=function(t){var d=new Date(t-6*3600e3),p=function(x){return String(x).padStart(2,'0')};return{d:d.getUTCFullYear()+'-'+p(d.getUTCMonth()+1)+'-'+p(d.getUTCDate()),t:p(d.getUTCHours())+':'+p(d.getUTCMinutes())}};
var fmt=function(ms){var s=Math.max(0,Math.ceil(ms/1000));return Math.floor(s/60)+':'+String(s%60).padStart(2,'0')};
var S={pick:0,run:null,log:[]};try{var v=JSON.parse(localStorage.getItem(K));if(v&&v.log)S=v}catch(e){}
var save=function(){try{localStorage.setItem(K,JSON.stringify(S))}catch(e){}};
var SH=[],tk=null;
(function(){var c=$('.ctl');if(c&&!$('#doneB')){var b=document.createElement('button');b.id='doneB';b.className='done';b.textContent='Done \u2713';b.title='Already did it: log it now, no timer';c.appendChild(b)}})();
document.title=T.name;$('#note').placeholder='Notes (optional, saved with Stop or Done)';$('#title').textContent=T.emoji+' '+T.name;$('#sub').textContent=T.sub||'Tap a timer to start it, or Start/Stop.';
function chips(){$('#chips').innerHTML=[[0,'Start/Stop']].concat(PRE.map(function(m){return[m,m+' min']})).map(function(a){return'<button class="chip" data-t="'+a[0]+'" aria-pressed="'+(S.pick===a[0])+'"'+(S.run?' disabled':'')+'>'+a[1]+'</button>'}).join('')}
$('#chips').onclick=function(e){var b=e.target.closest('[data-t]');if(!b||S.run)return;S.pick=+b.dataset.t;save();chips();tick();if(S.pick)$('#go').onclick()};/* a timer chip starts right away; Start/Stop waits for Start */
function tick(){var R=S.run,now=Date.now();
 if(!R){$('#clock').textContent=S.pick?fmt(S.pick*60000):'0:00';$('#state').textContent='';$('#go').textContent='Start';$('#go').disabled=false;$('#stopB').disabled=true;$('#doneB').disabled=false;return}
 $('#go').disabled=true;$('#stopB').disabled=false;$('#doneB').disabled=true;
 if(R.min){var left=R.at+R.min*60000-now;if(left<=0){finish(R.at+R.min*60000,'Completed');beep();return}$('#clock').textContent=fmt(left);$('#state').textContent=R.min+' min timer running'}
 else{$('#clock').textContent=fmt(now-R.at+999);$('#state').textContent='Running, tap Stop when you finish'}}
function beep(){try{navigator.vibrate&&navigator.vibrate([300,150,300]);var c=new (window.AudioContext||window.webkitAudioContext)(),o=c.createOscillator();o.frequency.value=880;o.connect(c.destination);o.start();o.stop(c.currentTime+.6)}catch(e){}}
$('#go').onclick=function(){if(S.run)return;S.run={at:Date.now(),min:S.pick};save();chips();tick();clearInterval(tk);tk=setInterval(tick,250)};
$('#stopB').onclick=function(){var R=S.run;if(!R)return;finish(Date.now(),R.min?'Stopped early':'Done')};
$('#doneB').onclick=function(){if(S.run)return;var now=Date.now(),a=ed(now),note=$('#note').value.trim();
 var row={date:a.d,page:'Life Log',start:a.t,end:a.t,min:'',mode:'Done',timerSet:'',result:'Done',details:T.name,notes:note,id:'lifelog-'+K.slice(8)+'-done-'+now};
 S.log.unshift(row);S.log=S.log.slice(0,300);$('#note').value='';save();window.toSheet&&toSheet(row);logV();$('#state').textContent='Checked off at '+a.t+'. Logged.'};
function finish(end,result){var R=S.run;if(!R)return;S.run=null;clearInterval(tk);
 var a=ed(R.at),b=ed(end),mins=Math.round((end-R.at)/600)/100,note=$('#note').value.trim(),id='lifelog-'+K.slice(8)+'-'+R.at;
 var row={date:a.d,page:'Life Log',start:a.t,end:b.t,min:mins,mode:R.min?'Timer '+R.min+' min':'Start/Stop',timerSet:R.min?R.min+' min':'',result:result,details:T.name+(R.min?' (tapped '+R.min+' min timer at '+a.t+')':''),notes:note,id:id};
 S.log.unshift(row);S.log=S.log.slice(0,300);$('#note').value='';save();window.toSheet&&toSheet(row);chips();tick();logV();
 $('#state').textContent=result==='Completed'?'Time\u2019s up. Logged.':'Logged.'}
function logV(){var seen={},L=[];S.log.concat(SH.filter(function(r){return (String(r.details).split(' (')[0]===T.name||r.timerSet===T.name)&&r.mode!=='Idea'&&r.mode!=='Check'})).forEach(function(r){if(!seen[r.id]){seen[r.id]=1;L.push(r)}});
 L.sort(function(x,y){return(x.date+x.start)<(y.date+y.start)?1:-1});
 $('#logT').innerHTML=L.length?'<table><thead><tr><th>Day</th><th>Start</th><th>Mins</th><th>How</th></tr></thead><tbody>'+L.slice(0,30).map(function(r){return'<tr><td>'+r.date+'</td><td>'+r.start+'</td><td>'+(r.min===''?'':Math.round(+r.min))+'</td><td>'+(r.mode==='Done'?'Done \u2713':String(r.mode).replace('Timer ',''))+(r.result&&r.result!=='Done'&&r.result!=='Completed'?', stopped early':'')+'</td></tr>'}).join('')+'</tbody></table>':'<p class="lbl">No sessions yet.</p>'}
chips();tick();if(S.run){tk=setInterval(tick,250)}logV();
document.addEventListener('visibilitychange',function(){if(!document.hidden)tick()});
addEventListener('load',function(){window.sheetLog&&sheetLog('Life Log',function(r){SH=r||[];logV()})});
})();
