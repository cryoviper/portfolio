(() => {
  const $ = id => document.getElementById(id)
  const values = [435,623,510,691,756,572,630,746,978,853,710,889,1102,929]
  function chart(days) {
    const clicks = values.slice(-days)
    $('period').textContent = 'Last '+days+' days ⇄'
    $('clicks').textContent = clicks.reduce((a,b)=>a+b,0).toLocaleString('en-US')
    const step = 500/(days-1)
    const y = i=>125-clicks[i]/10
    let path='M0 '+y(0)
    for(let i=1;i<days;i++){
      const mid=step*(i-.5)
      path+=' C'+[mid,y(i-1),mid,y(i),i*step,y(i)].join(' ')
    }
    $('curve').setAttribute('d',path)
    $('area').setAttribute('d',path+' L500 100 H0 Z')
    document.querySelector('.dates').innerHTML = clicks.map((_,i)=>(i===days-1||i%(days===14?3:2)===0&&i<days-2)?'<span>Jun '+(15-days+i)+'</span>':'').join('')
  }
  let days=14
  chart(days)
  $('period').onclick=()=>chart(days=days===14?7:14)
  const week=document.querySelector('.week')
  week.innerHTML=['','Mon','Tue','Wed','Thu','Fri'].map(d=>'<b>'+d+'</b>').join('')
  for(let h=8;h<16;h+=2) week.insertAdjacentHTML('beforeend','<small style="grid-row:'+(h-6)+'">'+h+':00</small>')
  function event(day,label,start,hours,shade){
    const el=document.createElement('span')
    el.textContent=label
    el.style.cssText='left:calc(7% + '+(18.6*day)+'% + 2px);top:'+(12.5+10.9375*(start-8))+'%;height:'+hours*10.9375+'%;background:'+shade
    week.append(el)
  }
  function schedule(){
    week.querySelectorAll('span').forEach(n=>n.remove())
    for(const [i,t] of [...document.querySelectorAll('#tracks>div')].entries()){
      for(const block of t.querySelectorAll('span')){
        const lab=block.classList.contains('lab')
        event(i*2,lab?'Lab':block.style.left==='50%'?'Math':'CS',8+parseFloat(block.style.left)*.08,parseFloat(block.style.width)*.08,lab?'#bbefa9':'#d6c2fa')
      }
    }
    event(1,'Web',11,1.5,'#ffdab5')
    event(3,'Web',11,1.5,'#ffdab5')
    event(4,'CS',9,1.5,'#d6c2fa')
  }
  schedule()
  $('lengths').addEventListener('click',schedule)
  document.querySelector('.browse').onclick=()=>{$('more').open=true}
  if(location.hash==='#more') $('more').open=true
})()
