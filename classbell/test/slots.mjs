import assert from 'node:assert/strict'
import C from '../calendar.js'
const slot=(start,end,days=[0,2])=>({subject:'Lab',room:'',days,start,end})
const busy=[slot('09:00','10:30',[0]),slot('10:00','11:15',[2]),slot('12:00','13:00',[0]),slot('13:00','14:00',[2])]
assert.deepEqual(C.nearest(slot('10:30','11:00'),busy),slot('11:15','11:45'))
assert.deepEqual(C.nearest(slot('10:30','11:30'),busy),slot('08:00','09:00'))
assert.deepEqual(C.nearest(slot('10:30','12:00'),busy),slot('14:00','15:30'))
assert.equal(C.nearest(slot('10:30','12:00'),[slot('07:00','21:00')]),null)
assert.deepEqual(C.nearest(slot('10:00','11:00'),[slot('10:00','11:00')]),slot('09:00','10:00'))
const clock=n=>new Date(n*60000).toISOString().slice(11,16)
for(let duration=15;duration<=210;duration+=15){
 for(let start=430;start<1180;start+=27){
  const c=slot(clock(start),clock(start+duration))
  let best=null,distance=Infinity
  for(let i=480;i+duration<=1200;i++){
   const candidate=slot(clock(i),clock(i+duration))
   if(!C.checkClass(candidate,busy)&&Math.abs(i-start)<distance){
    best=candidate
    distance=Math.abs(i-start)
   }
  }
  assert.deepEqual(C.nearest(c,busy),best)
 }
}
console.log('Nearest slot matches all 392 reference searches')
