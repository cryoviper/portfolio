'use strict'
const $=id=>document.getElementById(id)
const C=Calendar, key='classbell.timetable.v1'
const now=new Date(), today=Date.UTC(now.getFullYear(),now.getMonth(),now.getDate())
const blank=()=>({version:1,first:C.date(today),last:C.date(today+111*C.day),alarm:0,off:[],classes:[]})
const sample=[
 {subject:'Data structures',days:[0,2],start:'09:00',end:'10:00',room:'Room 204'},
 {subject:'Web development',days:[0,3],start:'11:00',end:'12:30',room:'Lab 2'},
 {subject:'Discrete maths',days:[1,4],start:'10:00',end:'11:00',room:'Room 108'}
]
let state={...blank(),classes:sample},demo=true,editing=-1
try{
 const raw=localStorage.getItem(key)
 if(raw){state=C.parse(raw);demo=false}
}catch{$('storage').textContent='Save a file to keep your timetable'}
function node(tag,text='',cls=''){
 const n=document.createElement(tag)
 n.textContent=text
 n.className=cls
 return n
}
function button(text,action,label){
 const b=node('button',text)
 b.type='button'
 b.onclick=action
 if(label)b.setAttribute('aria-label',label)
 return b
}
function confirmChange(title,description,fn){
 $('confirmTitle').textContent=title
 $('confirmText').textContent=description
 $('yes').onclick=()=>{$('confirm').close();fn()}
 $('no').onclick=()=>$('confirm').close()
 $('confirm').showModal()
 $('no').focus()
}
function save(){
 if(C.checkTerm(state)){$('storage').textContent='Correct dates to save';return}
 try{localStorage.setItem(key,JSON.stringify(state));$('storage').textContent='Saved on this device'}
 catch{$('storage').textContent='Storage unavailable · use Save file'}
}
function apply(fn){
 const commit=()=>{demo=false;fn();save();render()}
 if(demo)confirmChange('Keep the example classes?','Continue to make this sample your own. To start with an empty week, cancel and choose Start my own.',commit)
 else commit()
}
const controls=C.days.map((d,i)=>{
 const b=button(d.slice(0,2),()=>b.setAttribute('aria-pressed',String(b.getAttribute('aria-pressed')!=='true')),d)
 b.setAttribute('aria-pressed',String(i===0))
 $('weekdays').append(b)
 return b
})
function clearSuggestion(){
 $('suggest').replaceChildren()
 $('warning').textContent=''
}
$('entry').addEventListener('input',clearSuggestion)
$('weekdays').addEventListener('click',clearSuggestion)
function fill(c,id=-1){
 clearSuggestion()
 editing=id
 $('warning').textContent=''
 $('subject').value=c?.subject||''
 $('room').value=c?.room||''
 $('start').value=c?.start||'09:00'
 $('end').value=c?.end||'10:00'
 controls.forEach((b,i)=>b.setAttribute('aria-pressed',String((c?.days||[0]).includes(i))))
 $('heading').textContent=c?'Edit weekly class':'Add a class'
 $('add').textContent=c?'Save changes':'Add to week +'
 $('cancel').hidden=!c
}
function replace(t){
 demo=false
 state=t
 fill()
 save()
 render()
}
function render(){
 clearSuggestion()
 $('first').value=state.first
 $('last').value=state.last
 $('off').min=state.first
 $('off').max=state.last
 $('offCount').textContent='('+state.off.length+')'
 $('holidays').replaceChildren()
 for(const date of state.off.slice().sort()){
  $('holidays').append(button(date+' ×',()=>apply(()=>state.off=state.off.filter(d=>d!==date)),'Remove day off '+date))
 }
 $('alarm').value=state.alarm
 $('example').hidden=!demo
 if(demo)$('storage').textContent='Sample · stored locally when edited'
 const events=C.schedule(state)
 $('total').textContent=events.length
 const mins=state.classes.reduce((n,c)=>n+(C.minutes(c.end)-C.minutes(c.start))*c.days.length,0)
 $('hours').textContent=Number((mins/60).toFixed(2))
 $('agenda').replaceChildren()
 C.days.forEach((day,d)=>{
  const slots=state.classes.filter(c=>c.days.includes(d)).sort((a,b)=>a.start.localeCompare(b.start))
  if(!slots.length)return
  const row=node('div','','day'),stack=node('div')
  row.append(node('h3',day),stack)
  for(const c of slots){
   const i=state.classes.indexOf(c)
   const slot=node('div','','slot'),data=node('div'),actions=node('div','','tools')
   slot.dataset.tone=i%3
   data.append(node('b',c.subject),node('span',c.start+'–'+c.end+(c.room?' · '+c.room:'')))
   actions.append(button('Edit',()=>{fill(c,i);$('subject').focus()},'Edit '+c.subject+' for all weekdays'),
    button('Remove',()=>confirmChange('Remove '+c.subject+'?','This removes all its weekly sessions on '+c.days.map(i=>C.days[i]).join(', ')+'.',()=>{
     state.classes.splice(i,1);demo=false;fill();save();render()
    }),'Remove '+c.subject+' for all weekdays'))
   slot.append(data,actions)
   stack.append(slot)
  }
  $('agenda').append(row)
 })
 if(!state.classes.length)$('agenda').append(node('p','Add your first class to see your weekly schedule.'))
 $('reset').disabled=!state.classes.length
 $('download').disabled=!events.length
 $('save').disabled=!!C.checkTerm(state)
 $('info').textContent=C.checkTerm(state)||(events.length?events.length+' events · '+events[0].date+' to '+events.at(-1).date+' · local time':'No classes on the selected dates.')
}
$('fresh').onclick=()=>{replace(blank());$('subject').focus()}
$('reset').onclick=()=>confirmChange('Clear all weekly classes?','Your dates and days off will stay.',()=>replace({...state,classes:[]}))
$('cancel').onclick=()=>fill()
$('entry').onsubmit=e=>{
 e.preventDefault()
 const c={subject:$('subject').value.trim(),room:$('room').value.trim(),start:$('start').value,end:$('end').value,
 days:controls.flatMap((b,i)=>b.getAttribute('aria-pressed')==='true'?[i]:[])}
 const err=C.checkClass(c,state.classes.filter((_,i)=>i!==editing))||(state.classes.length>=100&&editing===-1?'Maximum 100 classes.':'')
 clearSuggestion()
 $('warning').textContent=err
 if(err.startsWith('Clash')) {
  const alt=C.nearest(c,state.classes.filter((_,i)=>i!==editing))
  const note=alt?'Closest free time on all selected days (08:00–20:00)':'No shared slot between 08:00 and 20:00. Try fewer days or a shorter class.'
  $('suggest').append(node('small',note))
  if(alt) $('suggest').append(button('Use '+alt.start+'–'+alt.end,()=>{
   $('start').value=alt.start
   $('end').value=alt.end
   clearSuggestion()
   $('add').focus()
  }))
 }
 if(err)return
 apply(()=>{if(editing===-1)state.classes.push(c);else state.classes[editing]=c;fill()})
}
for(const id of ['first','last','alarm'])$(id).onchange=()=>{
 const v=id==='alarm'?Number($(id).value):$(id).value
 if(demo)$(id).value=state[id]
 apply(()=>{state[id]=v})
}
$('skip').onclick=()=>{
 const d=$('off').value
 $('offError').textContent=''
 if(!d||d<state.first||d>state.last||state.off.includes(d)||state.off.length>=366){$('offError').textContent='Choose a new day within the term.';return}
 apply(()=>{state.off.push(d);$('off').value=''})
}
function download(name,body,type){
 const a=node('a')
 a.href=URL.createObjectURL(new Blob([body],{type}))
 a.download=name
 document.body.append(a);a.click();a.remove()
 setTimeout(()=>URL.revokeObjectURL(a.href),30000)
}
$('download').onclick=()=>download('Classbell-'+state.first+'.ics',C.exportCalendar(state),'text/calendar;charset=utf-8')
$('save').onclick=()=>download('Classbell-'+state.first+'.json',JSON.stringify(state,null,2),'application/json')
$('load').onclick=()=>$('json').click()
$('json').onchange=async()=>{
 const f=$('json').files[0]
 if(!f)return
 $('json').value=''
 try{
  if(f.size>150000)throw Error()
  const t=C.parse(await f.text())
  confirmChange('Open this timetable?',t.classes.length+' weekly classes. This replaces your current timetable and any unsaved edits.',()=>replace(t))
 }catch{$('info').textContent='Could not open this file. Choose a valid Classbell JSON file.';$('info').scrollIntoView({block:'center'})}
}
render()
