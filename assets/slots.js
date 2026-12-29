(() => {
  const C = Calendar
  const busy = [
    {days:[0], start:'09:00', end:'10:30'},
    {days:[2], start:'10:00', end:'11:15'},
    {days:[0], start:'12:00', end:'13:00'},
    {days:[2], start:'13:00', end:'14:00'}
  ]
  const buttons = document.querySelectorAll('#lengths button')
  function show(button) {
    buttons.forEach(b => b.setAttribute('aria-pressed',String(b===button)))
    const end = {30:'11:00',60:'11:30',90:'12:00'}[parseInt(button.textContent,10)]
    const lab = C.nearest({subject:'Lab',room:'',days:[0,2],start:'10:30',end},busy)
    const tracks = document.getElementById('tracks')
    tracks.replaceChildren()
    for(const day of lab.days) {
      const row = document.createElement('div')
      row.textContent = C.days[day]
      const track = document.createElement('div')
      for(const item of [...busy,lab].filter(c=>c.days.includes(day))) {
        const block = document.createElement('span')
        block.className = item===lab ? 'lab' : 'busy'
        block.title = (item===lab?'Lab ':'Class ')+item.start+'–'+item.end
        block.setAttribute('role','img')
        block.setAttribute('aria-label',block.title)
        block.style.left = (C.minutes(item.start)-480)/4.8+'%'
        block.style.width = (C.minutes(item.end)-C.minutes(item.start))/4.8+'%'
        track.append(block)
      }
      row.append(track)
      tracks.append(row)
    }
    document.getElementById('window-result').textContent =
      '10:30 clashes on Wed. Try '+lab.start+'–'+lab.end+' on both days.'
  }
  buttons.forEach(b=>b.addEventListener('click',()=>show(b)))
  show(buttons[1])
})()
