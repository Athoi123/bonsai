const decor=[['Quiet deck','',0],['Tea set','🍵',5],['Paper lantern','🏮',15],['Lucky cat','🐈',30],['Moon festival','🎑',60],['Japanese castle','🏯',120]]
const balance=()=>s.log.reduce((a,l)=>a+l.min,0)-(s.owned||[]).reduce((a,i)=>a+decor[i][2],0)
function updateGarden(m){
 document.querySelector("aside button").lastChild.textContent=" "+(s.nick?.slice(0,10)||"My plan")
 wallet.setAttribute('aria-label','Shop · '+balance()+' coins')
 wallet.innerHTML='<i data-lucide=coins></i>'+balance()+' · Shop'
 goal.textContent=m>=(s.goal||25)?'✓ Goal met':'/ '+(s.goal||25)
 paintDeck()
}
decor.push(['Christmas tree','🎄',15],['Snowman','⛄',10],['Presents','🎁',5],['Winter lights','✨',20],['Sakura picnic','🌸',12],['Halloween','🎃',18])
const style=document.createElement('style')
style.textContent=`
#wallet{gap:5px;font-size:15px}
@media(max-width:400px){header{padding-inline:8px}strong{font-size:21px;gap:2px}strong svg{width:31px}#wallet{font-size:13px}}
#ornament{display:flex;align-items:end;left:43%;bottom:11%;pointer-events:none}
#ornament span{font-size:.7em;margin:0 -.1em}
#ornament span:first-child{font-size:1em}
#ornament span:nth-child(3){font-size:.5em}
@media(max-width:850px),(max-aspect-ratio:1/1){#ornament{left:4%;bottom:13%;font-size:44px}}
#garland{position:absolute;width:min(42vw,65vh);left:69%;transform:translateX(-50%);bottom:48%;pointer-events:none}
@media(max-width:850px),(max-aspect-ratio:1/1){#garland{left:50%;width:min(70vw,calc(max(780px,100svh) - 590px));bottom:calc(10% + min(46vw, max(115px,55svh - 315px)))}}
.shopStats{background:#ffedc9;padding:12px;border-radius:16px;color:#79512a}
.tile small{color:#fff;background:#456343;padding:5px 10px;border-radius:18px}
.tile:disabled small{background:#514c45}
.tile{padding:12px 4px;gap:5px}
.tile.winter{background:#e2efed}
.tile.winter small{background:#963f39}
.tile[aria-pressed=true]{outline:2px solid #52734a}
`
document.head.append(style)
function equipped(){return s.display??(s.dec?[s.dec]:[])}
function paintDeck(){
 const list=equipped()
 ornament.innerHTML=list.filter(i=>i!==9).map(i=>'<span>'+decor[i][1]+'</span>').join('')
 document.getElementById('garland')?.remove()
 if(list.includes(9)||list.includes(6)){
  const bulbs=Array.from({length:17},(_,i)=>{
   const x=10+i*17.5,y=8+Math.sin(i*Math.PI/8)**2*24
   return '<circle cx="'+x+'" cy="'+(y+4)+'" r="4.6" fill="'+['#ffda68','#e5544d','#fdfbd0','#60c7bd'][i%4]+'" stroke="#765034" stroke-width=".7"/>'
  }).join('')
  ornament.insertAdjacentHTML('afterend','<svg id="garland" viewBox="0 0 300 50" aria-hidden="true"><path d="M10 8 Q80 56 150 8 Q220 56 290 8" fill="none" stroke="#54452e" stroke-width="2"/>'+bulbs+'</svg>')
 }
}
function shop(){
 const coins=balance(),earned=s.log.reduce((a,l)=>a+l.min,0)
 const group=ids=>'<div class="grid">'+ids.map(i=>{
  const [name,art,cost]=decor[i],owned=!cost||s.owned?.includes(i),on=i?equipped().includes(i):!equipped().length
  const action=i===0?'Clear deck':on?'Remove':owned?'Display':coins>=cost?'Buy · '+cost+' coins':cost+' coins · '+(cost-coins)+' short'
  return '<button class="tile '+(i>=6&&i<=9?'winter':'')+'" aria-pressed="'+on+'" onclick="buy('+i+')" '+(!owned&&coins<cost?'disabled':'')+'><big>'+(art||'🌿')+'</big>'+name+'<small>'+action+'</small></button>'
 }).join('')+'</div>'
 show('Garden shop','<div class=shopStats>'+coins+' coins available · '+earned+' earned · '+(earned-coins)+' spent</div><p>Earn 1 coin per completed focus minute. Display up to 3 items together. A fourth replaces the oldest.</p><h3>Christmas collection</h3>'+group([6,7,8,9])+'<h3>Garden favorites</h3>'+group([10,11,1,2,3,4,5,0]))
 modal.scrollTop=0
}
function buy(i){
 if(i&&!s.owned?.includes(i)){
  if(balance()<decor[i][2])return
  ;(s.owned??=[]).push(i)
 }
 const list=equipped()
 s.display=!i?[]:list.includes(i)?list.filter(x=>x!==i):[...list,i].slice(-3)
 s.dec=s.display.at(-1)||0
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
 show(garden?'My garden':'Journal',(garden?'<button onclick="shop()">Shop · '+balance()+' coins</button>':week())+(s.log.length?'<div id=items class="'+(garden?'grid':'')+'"></div>':'<p>Complete a session to grow your first tree.</p>'))
 s.log.forEach((l,i)=>{
  const row=document.createElement('article')
  if(garden)row.innerHTML='<img alt="Pine bonsai" src="icon192.png">'+decor[l.dec||0][1]
  const name=document.createElement('div')
  name.textContent=l.name
  row.append(name,new Date(l.date).toLocaleDateString()+' · '+l.min+' min · +'+l.min+' coins')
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
