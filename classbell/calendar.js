const Calendar = (() => {
  const days = ['Mon','Tue','Wed','Thu','Fri','Sat','Sun']
  const date = ms => new Date(ms).toISOString().slice(0,10)
  const validDate = d => typeof d === 'string' && /^20\d\d-\d\d-\d\d$/.test(d) && Number.isFinite(Date.parse(d)) && date(Date.parse(d)) === d
  const validTime = t => typeof t === 'string' && /^([01]\d|2[0-3]):[0-5]\d$/.test(t)
  const minutes = t => Number(t.slice(0,2))*60 + Number(t.slice(3))
  const day = 86400000

  function checkTerm({first,last}) {
    if(!validDate(first)||!validDate(last)) return 'Choose dates between 2000 and 2099.'
    if(last < first) return 'Last day must be on or after the first day.'
    if(Date.parse(last)-Date.parse(first)>365*day) return 'Choose at most 366 days.'
    return ''
  }

  function checkClass(c,list) {
    if(!c || typeof c.subject!=='string'||!c.subject.trim()||c.subject.length>70||typeof c.room!=='string'||c.room.length>60) return 'Enter a subject and check the room name.'
    if(!Array.isArray(c.days)||!c.days.length||!c.days.every(d=>Number.isInteger(d)&&d>=0&&d<=6)||new Set(c.days).size!==c.days.length) return 'Pick at least one weekday.'
    if(!validTime(c.start)||!validTime(c.end)||c.start>=c.end) return 'Choose an end time after the start on the same day.'
    for(const other of list){
      const d=c.days.find(n=>other.days.includes(n))
      if(d!==undefined && c.start<other.end && c.end>other.start) return 'Clash on '+days[d]+' with '+other.subject+' ('+other.start+'–'+other.end+').'
    }
    return ''
  }

  // A recurring slot must be free on every selected day. Walk the union
  // of occupied intervals, checking the closest start in each gap.
  function nearest(c, list, lower='08:00', upper='20:00') {
    if(checkClass(c,[]) || !validTime(lower) || !validTime(upper)) return null
    const wanted=minutes(c.start), duration=minutes(c.end)-wanted
    const busy=list.filter(item=>item.days.some(d=>c.days.includes(d)))
      .map(item=>[minutes(item.start),minutes(item.end)]).sort((a,b)=>a[0]-b[0])
    let cursor=minutes(lower), best=null
    const limit=minutes(upper)
    for(const [start,end] of [...busy,[limit,limit]]) {
      const latest=Math.min(start,limit)-duration
      if(cursor<=latest) {
        const candidate=Math.min(latest,Math.max(cursor,wanted))
        if(best===null || Math.abs(candidate-wanted)<Math.abs(best-wanted)) best=candidate
      }
      cursor=Math.max(cursor,end)
      if(cursor>=limit) break
    }
    const clock=n=>String(Math.floor(n/60)).padStart(2,'0')+':'+String(n%60).padStart(2,'0')
    return best===null ? null : {...c,start:clock(best),end:clock(best+duration)}
  }

  function parse(raw) {
    const t=JSON.parse(raw)
    if(!t || t.version!==1 || checkTerm(t) || ![0,10,30].includes(t.alarm) || !Array.isArray(t.off)||t.off.length>366||!t.off.every(validDate)||!Array.isArray(t.classes)||t.classes.length>100) throw Error('Invalid timetable')
    const classes=[]
    for(const c of t.classes) {
      const err=checkClass(c,classes)
      if(err) throw Error(err)
      const {subject,room,start,end,days}=c
      classes.push({subject,room,start,end,days})
    }
    return {version:1,first:t.first,last:t.last,off:[...new Set(t.off)],alarm:t.alarm,classes}
  }

  function schedule(t) {
    const events=[]
    if(checkTerm(t)) return events
    const skip=new Set(t.off)
    for(let ms=Date.parse(t.first);ms<=Date.parse(t.last);ms+=day){
      const d=date(ms), weekday=(new Date(ms).getUTCDay()+6)%7
      if(skip.has(d)) continue
      for(const c of t.classes) if(c.days.includes(weekday)) events.push({date:d,...c})
    }
    return events.sort((a,b)=>(a.date+a.start).localeCompare(b.date+b.start))
  }

  function text(s) {
    return s.replace(/[\0-\x09\x0b\x0c\x0e-\x1f\x7f]/g,'').replace(/([\\;,])/g,'\\$1').replace(/\r\n|\r|\n/g,'\\n')
  }
  function fold(line) {
    const encoder=new TextEncoder()
    let out='',bytes=0
    for(const ch of line) {
      const n=encoder.encode(ch).length
      if(bytes+n>75){out+='\r\n ';bytes=1}
      out+=ch
      bytes+=n
    }
    return out
  }
  function exportCalendar(t) {
    const stamp=new Date().toISOString().replace(/[-:]/g,'').slice(0,15)+'Z'
    const lines=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Classbell//Semester Planner//EN','CALSCALE:GREGORIAN']
    for(const c of schedule(t)) {
      const dt=c.date.replaceAll('-','')+'T'
      const time=v=>dt+v.replace(':','')+'00'
      const uid=Array.from(crypto.getRandomValues(new Uint8Array(16)),b=>b.toString(16).padStart(2,'0')).join('')
      lines.push('BEGIN:VEVENT','UID:'+uid+'@classbell.local','DTSTAMP:'+stamp,'DTSTART:'+time(c.start),'DTEND:'+time(c.end),'SUMMARY:'+text(c.subject))
      if(c.room) lines.push('LOCATION:'+text(c.room))
      if(t.alarm) lines.push('BEGIN:VALARM','TRIGGER:-PT'+t.alarm+'M','ACTION:DISPLAY','DESCRIPTION:'+text(c.subject),'END:VALARM')
      lines.push('END:VEVENT')
    }
    lines.push('END:VCALENDAR')
    return lines.map(fold).join('\r\n')+'\r\n'
  }
  return {nearest,days,date,day,minutes,checkTerm,checkClass,parse,schedule,exportCalendar}
})()
if(typeof module!=='undefined') module.exports=Calendar
