import assert from 'node:assert/strict'
import ICAL from 'ical.js'
import C from '../calendar.js'
const c={subject:'Maths, lab; \\ '+'अभ्यास '.repeat(6),room:'R,4;5',days:[0,3],start:'09:30',end:'11:00'}
const t={version:1,first:'2024-02-26',last:'2024-03-07',alarm:10,classes:[c],off:['2024-03-04']}
assert.deepEqual(C.parse(JSON.stringify(t)),t)
assert.equal(C.checkClass({...c,start:'11:00',end:'12:00'},[c]),'')
assert(C.checkClass({...c,start:'10:00'},[c]).includes('Clash'))
assert.throws(()=>C.parse(JSON.stringify({...t,classes:[c,c]})))
assert(C.checkTerm({...t,first:'2024-02-30'}))
assert(C.checkTerm({...t,last:'2026-02-28'}))
assert.equal(C.schedule({...t,first:t.last}).length,1)
const raw=C.exportCalendar(t)
assert(raw.split('\r\n').every(line=>Buffer.byteLength(line)<=75))
const events=new ICAL.Component(ICAL.parse(raw)).getAllSubcomponents('vevent')
assert.deepEqual(events.map(e=>e.getFirstPropertyValue('dtstart').toString()),['2024-02-26T09:30:00','2024-02-29T09:30:00','2024-03-07T09:30:00'])
for(const e of events){
 assert.equal(e.getFirstPropertyValue('summary'),c.subject)
 assert.equal(e.getFirstPropertyValue('location'),c.room)
 assert.equal(e.getFirstSubcomponent('valarm').getFirstPropertyValue('trigger').toSeconds(),-600)
}
console.log('Calendar checks passed')
