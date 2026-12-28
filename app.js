const icons=()=>lucide.createIcons()
const s=JSON.parse(localStorage.bonsai||'null')||{dur:[25,5,15],mode:0,log:[],task:''}
const save=()=>localStorage.bonsai=JSON.stringify(s)
const labels=['Focus','Short break','Long break']
const total=()=>60000*(s.quick?5:s.dur[s.mode])
task.value=s.task
task.oninput=()=>{s.task=task.value;save()}
function show(title,html){
 modal.innerHTML='<button aria-label="Close" onclick="modal.close()"><i data-lucide="x"></i></button><h2>'+title+'</h2>'+html
 icons()
 modal.showModal()
}
function init(mode,short=false){
 modal.close()
 Object.assign(s,{mode,quick:short,end:0,left:null})
 if(short)run()
 else render()
}
function change(mode,short=false){
 if(s.left!=null||s.end)show('Leave this session?', '<p>Your current timer will reset.</p><button class=active onclick="init('+mode+','+short+')">Reset timer</button><button onclick="modal.close()">Keep session</button>')
 else init(mode,short)
}
Array.from(modes.children).forEach((b,i)=>b.onclick=()=>change(i))
quick.onclick=()=>change(0,true)
reset.onclick=()=>change(s.mode)
function run(){
 if(s.end){
  if(Date.now()>=s.end)return tick()
  s.left=s.end-Date.now()
  s.end=0
 }else s.end=Date.now()+(s.left??total())
 render()
}
start.onclick=run
function render(){
 save()
 Array.from(modes.children).forEach((b,i)=>b.classList.toggle('active',i===s.mode))
 start.innerHTML='<i data-lucide="'+(s.end?'pause':'play')+'"></i>'+(s.end?'Pause':s.left!=null?'Resume':s.mode?'Start break':'Start focus')
 quick.hidden=!!(s.end||s.left||s.mode)
 task.parentElement.hidden=!!s.mode
 const today=s.log.filter(l=>new Date(l.date).toDateString()===new Date().toDateString())
 count.textContent=today.length
 count.nextSibling.textContent=today.length===1?' session ':' sessions '
 minutes.textContent=today.reduce((a,l)=>a+l.min,0)
 icons()
 tick()
}
function tick(){
 const left=s.end?s.end-Date.now():s.left??total()
 if(left<=0){
  const rest=s.mode
  if(!rest)s.log.unshift({date:s.end,min:total()/60000,name:s.task.trim()||'Focus session'})
  init(0)
  show(rest?'Break complete':'Your bonsai has grown!',rest?'<button onclick="modal.close()">Back to focus</button>':'<p>Your tree is in the garden.</p><button class=active onclick="init(1);run()">Start short break</button><button onclick="init(0,true)">Focus for 5 more minutes</button><button onclick="historyView(true)">Visit garden</button>')
  return
 }
 const n=Math.ceil(left/1000)
 const t=[Math.floor(n/60),n%60].map(x=>String(x).padStart(2,'0')).join(':')
 if(time.textContent!==t)time.textContent=t
 document.title=t+' · Bonsai'
 tree.style.setProperty('--size',s.mode||(!s.end&&!s.left)?1:1-.38*left/total())
}
function settings(){
 if(s.end||s.left)return show('Timer settings','Finish or reset your session to change durations.')
 show('Timer settings','<form>'+labels.map((name,i)=>'<label>'+name+' (min)<input type=number min=1 max=120 required value='+s.dur[i]+'></label>').join('')+'<button class=active>Save changes</button></form>')
 modal.querySelector('form').onsubmit=e=>{
  e.preventDefault()
  s.dur=Array.from(modal.querySelectorAll('input'),el=>Number(el.value))
  init(s.mode)
 }
}
function historyView(garden){
 show(garden?'My garden':'Journal',s.log.length?'<div id=items class="'+(garden?'grid':'')+'"></div>':'<p>Complete a focus session to plant your first bonsai.</p><button class=active onclick="modal.close()">Back to timer</button>')
 for(const l of s.log){
  const row=document.createElement('article')
  if(garden)row.innerHTML='<img alt="Pine bonsai" src="tree.png">'
  const name=document.createElement('div')
  name.textContent=l.name
  row.append(name,new Date(l.date).toLocaleDateString()+' · '+l.min+' min')
  document.getElementById('items').append(row)
 }
}
let audio
sound.onclick=()=>{
 if(audio){audio.close();audio=null}
 else{
  audio=new AudioContext()
  const buf=audio.createBuffer(1,audio.sampleRate*6,audio.sampleRate)
  let v=0
  const data=buf.getChannelData(0)
  for(let i=0;i<data.length;i++)data[i]=v=.92*v+.026*(Math.random()-.5)
  const rain=audio.createBufferSource()
  rain.buffer=buf;rain.loop=true;rain.connect(audio.destination);rain.start()
 }
 sound.innerHTML='<i data-lucide="'+(audio?'volume-2':'volume-x')+'"></i>'
 icons()
}
render()
setInterval(tick,250)
window.onstorage=e=>{if(e.key==='bonsai'&&e.newValue){Object.assign(s,JSON.parse(e.newValue));task.value=s.task;modal.close();render()}}
