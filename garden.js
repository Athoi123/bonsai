const decor=[['Quiet deck','',0],['Tea set','🍵',5],['Paper lantern','🏮',15],['Lucky cat','🐈',30],['Moon festival','🎑',60],['Japanese castle','🏯',120]]
const balance=()=>s.log.reduce((a,l)=>a+l.min,0)-(s.owned||[]).reduce((a,i)=>a+decor[i][2],0)
function updateGarden(m){
 document.querySelector("aside button").lastChild.textContent=" "+(s.nick?.slice(0,10)||"My plan")
 wallet.innerHTML='<i data-lucide=coins></i>'+balance()
 goal.textContent=m>=(s.goal||25)?'✓ Goal met':'/ '+(s.goal||25)
 ornament.textContent=decor[s.dec||0][1]
}
function shop(){
 show('Garden shop','<p>'+balance()+' coins · Earn one per focus minute. Tap to buy and display a decoration.</p><div class=grid>'+decor.map(([name,art,cost],i)=>{
 const owned=!cost||s.owned?.includes(i)
 return '<button class=tile onclick="buy('+i+')" '+(!owned&&balance()<cost?'disabled':'')+'><big>'+(art||'🌿')+'</big>'+name+'<small>'+((s.dec||0)===i?'On display':owned?'Display':cost+' coins')+'</small></button>'
 }).join('')+'</div>')
}
function buy(i){
 if(i&&!s.owned?.includes(i)){
  if(balance()<decor[i][2])return
  ;(s.owned??=[]).push(i)
 }
 s.dec=i
 modal.close()
 render()
}
function week(){
 const days=Array.from({length:7},(_,i)=>{
  const d=new Date()
  d.setDate(d.getDate()+i-6)
  const m=s.log.filter(l=>new Date(l.date).toDateString()===d.toDateString()).reduce((a,l)=>a+l.min,0)
  return [d.toLocaleDateString('en',{weekday:'short'}),m]
 })
 const max=Math.max(s.goal||25,...days.map(x=>x[1]))
 return '<p>Last 7 days · '+days.reduce((a,d)=>a+d[1],0)+' min · '+days.filter(d=>d[1]>=(s.goal||25)).length+' goal days</p><div class=week>'+days.map(([day,m])=>'<div>'+m+'<div style="height:'+Math.max(3,m/max*70)+'px"></div>'+day+'</div>').join('')+'</div>'
}
function historyView(garden){
 show(garden?'My garden':'Journal',(garden?'<button onclick="shop()">Decorate · '+balance()+' coins</button>':week())+(s.log.length?'<div id=items class="'+(garden?'grid':'')+'"></div>':'<p>Complete a session to grow your first tree.</p>'))
 s.log.forEach((l,i)=>{
  const row=document.createElement('article')
  if(garden)row.innerHTML='<img alt="Pine bonsai" src="icon192.png">'+decor[l.dec||0][1]
  const name=document.createElement('div')
  name.textContent=l.name
  row.append(name,new Date(l.date).toLocaleDateString()+' · '+l.min+' min')
  const btn=document.createElement('button')
  btn.textContent=garden?'Name tree':l.done?'✓ Task done':'Mark task done'
  if(garden&&l.title)btn.textContent=l.title
  btn.onclick=()=>{
   if(garden){
    const t=prompt('Name your tree',l.title||'')
    if(t?.trim())l.title=t.trim().slice(0,28)
   }else l.done=!l.done
   save();historyView(garden)
  }
  row.append(btn)
  document.getElementById('items').append(row)
 })
}
let installPrompt
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();installPrompt=e})
if(navigator.serviceWorker&&location.protocol!=='file:')navigator.serviceWorker.register('./sw.js').catch(console.warn)
async function installApp(){
 if(installPrompt){await installPrompt.prompt();installPrompt=null;return}
 show('Install Bonsai',matchMedia('(display-mode: standalone)').matches?'Bonsai is running as an app.':'<p>On iPhone or iPad, open in Safari and choose Share → Add to Home Screen.</p><p>On Mac, use Safari → File → Add to Dock. On Android or desktop Chrome, look for Install in the browser menu.</p>Keep using the same browser for your saved garden.')
}
function profile(){
 show('My focus plan','<form><label>Nickname<input maxlength=22 id=nick placeholder=Guest></label><label>Daily minutes<input id=target type=number min=1 max=720 required value='+(s.goal||25)+'></label><label>Practice time<input id=practiceTime type=time required></label><label>Timer & daily alerts<input id=alerts type=checkbox></label><small>This profile stays on this device. Alerts require permission and an open app. For a daily reminder even when closed, add the calendar event below.</small><button class=active>Save plan</button></form><button onclick="calendarFile()">Add daily calendar reminder</button><p id=feedback role=status></p>')
 nick.value=s.nick||''
 practiceTime.value=s.practiceTime||'09:00'
 alerts.checked=!!s.alerts
 modal.querySelector('form').onsubmit=async e=>{
  e.preventDefault()
  const enabled=alerts.checked
  Object.assign(s,{nick:nick.value.trim(),goal:+document.getElementById("target").value,practiceTime:practiceTime.value,alerts:false})
  if(enabled&&window.Notification)s.alerts=await Notification.requestPermission()==='granted'
  render()
  if(enabled&&!s.alerts)feedback.textContent='Plan saved. Notifications unavailable or blocked. Try the calendar reminder.'
  else if(!s.end)show('Plan saved','<p>When your reminder arrives, pick one small task and give it five minutes.</p><button onclick="calendarFile()">Add daily calendar reminder</button><button class=active onclick="modal.close()">Ready</button>')
  else modal.close()
 }
}
function calendarFile(){
 const clock=document.getElementById('practiceTime')?.value||s.practiceTime||'09:00'
 const d=new Date(),pad=n=>String(n).padStart(2,'0')
 if(clock<=pad(d.getHours())+':'+pad(d.getMinutes()))d.setDate(d.getDate()+1)
 const dt=d.getFullYear()+pad(d.getMonth()+1)+pad(d.getDate())+'T'+clock.replace(':','')+'00'
 const lines=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Bonsai//Focus//EN','BEGIN:VEVENT','UID:practice-'+clock.replace(':','')+'@athoi123.github.io','DTSTAMP:'+new Date().toISOString().replace(/[-:]/g,'').split('.')[0]+'Z','DTSTART:'+dt,'DURATION:PT5M','RRULE:FREQ=DAILY','SUMMARY:Bonsai · Five minutes for one task','URL:https://athoi123.github.io/bonsai/','BEGIN:VALARM','ACTION:DISPLAY','DESCRIPTION:Time for Bonsai','TRIGGER:PT0M','END:VALARM','END:VEVENT','END:VCALENDAR','']
 const a=document.createElement('a')
 a.href=URL.createObjectURL(new Blob([lines.join('\r\n')],{type:'text/calendar'}))
 a.download='bonsai.ics';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000)
}
async function notifyDone(rest,daily=false){
 if(!s.alerts||!window.Notification||Notification.permission!=='granted')return
 const options={body:daily?"Ready for five minutes of focus?":rest?'Break complete. Ready for another session?':'Your tree is ready. Take a stretch!',icon:'icon192.png',tag:'bonsai'}
 const reg=await navigator.serviceWorker?.getRegistration()
 if(reg?.active)await reg.showNotification('Bonsai',options)
 else new Notification('Bonsai',options)
}
let dateSeen=new Date().toDateString()
setInterval(()=>{
 const now=new Date(), day=now.toDateString()
 if(day!==dateSeen){dateSeen=day;render()}
 if(!s.alerts||s.end||s.left||localStorage.bonsaiReminder===day)return
 if(now.toTimeString().slice(0,5)===s.practiceTime&&Number(minutes.textContent)<s.goal){
  localStorage.bonsaiReminder=day
  notifyDone(false,true)
 }
},15000)
