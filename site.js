const $=s=>document.querySelector(s), modal=$('dialog'), job=$('#job')
const services=[
 ['AC repair','Poor cooling, leaks or strange noises.','Not cooling','Water leak','Noisy unit'],
 ['AC servicing','Routine care for your AC.','Routine service','Low airflow','Unpleasant smell'],
 ['Split AC installation','For your home or office.','New AC','Existing AC'],
 ['Refrigerator repair','LG, Samsung and Whirlpool fridges.','Not cooling','Ice buildup','Water leak'],
 ['Geyser repair','Bajaj, Kenstar and V‑Guard heaters.','No hot water','Water leak','No power'],
 ['Microwave repair','Heating or power issues.','Not heating','Stops mid-cycle','No power']]
const filters=[...document.querySelectorAll('.filters button')]
for(const [i,[name,desc]] of services.entries()){
 const card=document.createElement('button')
 card.className='service book'
 card.dataset.job=name
 card.setAttribute('aria-label','Book '+name)
 card.innerHTML='<span class="scene" style="--x:'+([1.1,50,99][i%3])+'%;--y:'+(i<3?4:96)+'%"></span><span class="caption"><span class="service-name">'+name+'</span><span class="description">'+desc+'</span></span><span class="cut" aria-hidden="true"><span class="reserve"><svg viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="16" rx="3"/><path d="M7 3v4m10-4v4M3 10h18M8 15l3 3 5-5"/></svg>Book</span></span>'
 $('.grid').append(card)
 job.add(new Option(name,name))
 const shortcut=document.createElement('button')
 shortcut.className='book'
 shortcut.dataset.job=name
 shortcut.textContent=name
 document.querySelector('#foot-services').append(shortcut)
}
filters.forEach((filter,i)=>filter.onclick=()=>{
 filters.forEach(f=>f.setAttribute('aria-pressed',String(f===filter)))
 document.querySelectorAll('.service').forEach((item,n)=>item.hidden=i===1?n>=3:i===2?n<3:false)
})
function choices(){
 const wrap=$('#choices')
 wrap.replaceChildren()
 for(const option of services[job.selectedIndex].slice(2)){
  const button=document.createElement('button')
  button.textContent=option
  button.setAttribute('aria-pressed','false')
  button.onclick=()=>{
   const active=button.getAttribute('aria-pressed')==='true'
   if(job.selectedIndex===2)wrap.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed','false'))
   button.setAttribute('aria-pressed',String(!active))
   update()
  }
  wrap.append(button)
 }
 update()
}
job.onchange=choices
function update(){
 const msg=['Hello Tip Top Cool Service, I would like to book a service.',job.value,[...document.querySelectorAll('#choices [aria-pressed=true]')].map(b=>b.textContent).join(', '),$('#area').value.trim(),$('#issue').value.trim(),'Please confirm availability and charges.'].filter(Boolean).join('\n')
 $('#send').href='https://wa.me/918917356321?text='+encodeURIComponent(msg)
}
modal.oninput=update
document.querySelectorAll('.book').forEach(btn=>btn.onclick=()=>{
 job.value=btn.dataset.job||job.value
 update()
 choices(); modal.showModal()
})
$('#close').onclick=()=>modal.close()
modal.onclick=e=>{if(e.target===modal&&!modal.matches(':hover'))modal.close()}
function menu(open){
 $('nav').classList.toggle('show',open)
 $('#menu').setAttribute('aria-expanded',open)
 if(open) $("nav a").focus({preventScroll:true})
}
$('#menu').onclick=()=>menu(!$('nav').classList.contains('show'))
$('nav').onclick=()=>menu(false)
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&document.querySelector('nav.show')){menu(false);document.querySelector('#menu').focus()}})



const reader=$('.reader'), deck=$('.deck'), sheets=[...deck.children]
let current=0, startX
function showReview(step){
 deck.querySelector('.outgoing')?.remove()
 const outgoing=step?sheets[current].cloneNode(true):null
 sheets.forEach(s=>s.getAnimations().forEach(a=>a.cancel()))
 current=(current+step+sheets.length)%sheets.length
 sheets.forEach((sheet,i)=>{
  sheet.dataset.pos=(i-current+sheets.length)%sheets.length
  sheet.setAttribute('aria-hidden',String(i!==current))
 })
 scheduleReview()
 $('.turn output').textContent=(current+1)+' / '+sheets.length
 if(!step)return
 outgoing.classList.add('outgoing')
 for(const key of ['--wash','--edge','--type','--accent'])outgoing.style.setProperty(key,getComputedStyle(sheets[(current-step+sheets.length)%sheets.length]).getPropertyValue(key))
 outgoing.setAttribute('aria-hidden','true')
 deck.append(outgoing)
 const timing={duration:420,easing:'cubic-bezier(.45,0,.15,1)',fill:'both'}
 const slide=outgoing.animate([
  {transform:'none',opacity:1},
  {transform:'translateX('+(-step*32)+'%) rotate('+(-step*4)+'deg)',opacity:1,offset:.48},
  {transform:'translateX('+(-step*93)+'%) rotate('+(-step*9)+'deg)',opacity:0}
 ],timing)
 slide.onfinish=()=>outgoing.remove()
 sheets[current].animate([
  {transform:'translateX('+(step*17)+'%) rotate('+(step*4)+'deg) scale(.94)',opacity:.6},
  {transform:'none',opacity:1}
 ],{duration:400,easing:'cubic-bezier(.3,.05,.18,1)'})
}
$('.turn button:first-child').onclick=()=>showReview(-1)
$('.turn button:last-child').onclick=()=>showReview(1)
reader.onkeydown=e=>{if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();showReview(e.key==='ArrowLeft'?-1:1)}}
deck.onpointerdown=e=>{startX=e.clientX;deck.setPointerCapture(e.pointerId)}
deck.onpointercancel=()=>startX=undefined
deck.onpointerup=e=>{const delta=e.clientX-startX;if(Math.abs(delta)>36)showReview(delta<0?1:-1);startX=undefined}


const auto=document.createElement('button')
auto.className='auto'
$('.turn').append(auto)
const motion=matchMedia('(prefers-reduced-motion: reduce)')
let paused=false, visible=false, timer
function scheduleReview(){
 clearTimeout(timer)
 const running=visible&&!paused&&!document.hidden&&!modal.open
 deck.setAttribute('aria-live',running?'off':'polite')
 $('.turn output').setAttribute('aria-live',running?'off':'polite')
 if(running)timer=setTimeout(()=>showReview(1),3000)
}
function setPaused(value){
 paused=value
 auto.setAttribute('aria-label',paused?'Play reviews':'Pause reviews')
 auto.innerHTML='<svg viewBox="0 0 20 20"><path d="'+(paused?'M5 2L18 10 5 18Z':'M4 2h4v16H4ZM12 2h4v16h-4Z')+'"/></svg>'
 scheduleReview()
}
auto.onclick=()=>setPaused(!paused)

document.addEventListener('visibilitychange',scheduleReview)
modal.addEventListener('close',scheduleReview)
new MutationObserver(scheduleReview).observe(modal,{attributes:true,attributeFilter:['open']})
new IntersectionObserver(([entry])=>{visible=entry.intersectionRatio>=.5;scheduleReview()},{threshold:[0,.5]}).observe(deck)
setPaused(paused)
showReview(0)




const rateService=$('#rated-service'),picker=$('#rating-picker'),rateForm=$('#review-form')
services.forEach(([name],i)=>{
 const label=document.createElement('label')
 const radio=document.createElement('input')
 radio.type='radio'
 radio.name='ratedJob'
 radio.value=name
 radio.setAttribute('aria-label',name)
 radio.required=true
 const thumbnail=document.createElement('span')
 thumbnail.className='service-thumb'
 thumbnail.style.backgroundPosition=[1,50,99][i%3]+'% '+(i<3?3:97)+'%'
 label.append(radio,thumbnail,document.createTextNode(name))
 rateService.append(label)
})
for(let n=1;n<=5;n++){
 const label=document.createElement('label')
 label.innerHTML='<input type="radio" required name="score" value="'+n+'" aria-label="'+n+' out of 5">'
 const star=$('.review-stars svg').cloneNode(true)
 star.setAttribute('aria-hidden','true')
 label.append(star)
 picker.append(label)
}
rateForm.onchange=()=>{
 const score=Number(rateForm.elements.score.value)
 Array.from(picker.children).forEach((el,i)=>el.classList.toggle('lit',i<score))
 $('#your-score').textContent=score?score+' / 5':''
 $('#copy-rating').hidden=!(score&&rateForm.elements.ratedJob.value)
 $('#copy-result').textContent=''
}
$('#copy-rating').onclick=async()=>{
 const value=rateForm.elements.ratedJob.value+' — '+rateForm.elements.score.value+'/5'
 try{await navigator.clipboard.writeText(value);$('#copy-result').textContent='Copied for your Justdial review.'}
 catch{$('#copy-result').textContent=value}
}
rateForm.onsubmit=e=>{e.preventDefault();$('#jd-start').click()}
const profileURL=$('.profile>a').href,shareText='Tip Top Cool Service | Appliance repair in Bhubaneswar'
$('#share-wa').href='https://wa.me/?text='+encodeURIComponent(shareText+'\n'+profileURL)
const shareStatus=$('#share-status'),publicLink=$('#public-link')
publicLink.value=profileURL
$('#share-options').ontoggle=()=>{shareStatus.textContent='';publicLink.hidden=true}
$('#copy-profile').onclick=async()=>{
 try{await navigator.clipboard.writeText(profileURL);shareStatus.textContent='Profile link copied.'}
 catch{publicLink.hidden=false;publicLink.select();shareStatus.textContent='Select and copy the link above.'}
}
if(navigator.share){
 $('#native-share').hidden=false
 $('#native-share').onclick=async()=>{
  try{await navigator.share({title:'Tip Top Cool Service',text:shareText,url:profileURL})}
  catch(e){if(e.name!=='AbortError')shareStatus.textContent='Use WhatsApp or copy the profile link.'}
 }
}





document.addEventListener('pointerdown',e=>{
 if(document.querySelector('nav.show')&&!e.target.closest('nav,#menu'))menu(false)
})
document.addEventListener('focusin',e=>{
 if(document.querySelector('nav.show')&&!e.target.closest('nav,#menu,dialog'))menu(false)
})
matchMedia('(max-width:760px)').addEventListener('change',()=>menu(false))

