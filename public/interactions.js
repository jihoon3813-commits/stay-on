
let currentSlide=0;
function slide(i){
 if(classic)return;
 currentSlide=(i+slides.length)%slides.length;
 $$('.hero .backdrops img').forEach((img,j)=>img.classList.toggle('show',currentSlide===j));
 $$('.ticks button').forEach((b,j)=>b.setAttribute('aria-pressed',currentSlide===j));
 $('.hero .current').textContent=pad(currentSlide+1);
 $('.hero-text').innerHTML=heroCopy(currentSlide);
 $('.hero').dataset.scene=currentSlide;
}
function switchPanel(i){
 $$('.panel').forEach((p,j)=>{p.classList.toggle('on',i===j);$('.panel-hit',p).setAttribute('aria-expanded',i===j)});
}
function benefit(i,fromStrip){
 $$('.benefit-tabs button').forEach((b,j)=>b.setAttribute('aria-pressed',i===j));
 $('.feature').innerHTML=benefitPanel(i);
 const tab=$('.benefit-tabs button[aria-pressed=true]');
 tab.parentElement.scrollLeft=tab.offsetLeft+tab.offsetWidth/2-tab.parentElement.clientWidth/2;
 if(fromStrip||$('#benefits').getBoundingClientRect().top < -50)$('#benefits').scrollIntoView({block:'start'});
}
function situation(i){
 $$('.situation').forEach((p,j)=>{p.classList.toggle('active',i===j);$('h3 button',p).setAttribute('aria-expanded',i===j)});
 $$('#scenarios .backdrops img').forEach((img,j)=>img.classList.toggle('show',i===j));
}
const actions={
 prev:()=>slide(currentSlide-1),next:()=>slide(currentSlide+1),slide,
 privilege:i=>benefit((i+benefits.length)%benefits.length,true),benefit,panel:switchPanel,situation,menu,close:()=>dlg.close(),catalog:()=>catalog(0),
 catprev:()=>catalog(catIndex-1),catnext:()=>catalog(catIndex+1),zoomin:()=>zoom(.5),zoomout:()=>zoom(-.5),
 service:detail,consult,plan:i=>consult(4,i),legal,announcement,
 inquiry:()=>openDialog('1:1 문의하기',form(true),'Private Inquiry','wide'),
 auth:()=>account(false),join:()=>account(true),signin:()=>setUser(true),logout:()=>setUser(false),my:myPage,share,
 copy:async()=>{const input=$('#copyAddress');input.select();try{await navigator.clipboard.writeText(input.value);$('[data-action=copy]').textContent='복사 완료'}catch{$('[data-action=copy]').textContent='선택한 주소를 복사해 주세요'}},
 erase:()=>openDialog('체험 정보 초기화','<p>이 화면에서 만든 신청 내역과 로그인 상태가 삭제됩니다.</p><div class="actions">'+act('my:2','취소','textlink')+act('reset','초기화','btn dark')+'</div>','My Membership'),
 reset:()=>{historyList=[];notice=false;setUser(false)},alert:notifications,read:()=>{notice=false;notifications()}
};
document.addEventListener('click',e=>{
 const trigger=e.target.closest('[data-action]');
 if(!trigger){if(e.target.closest('dialog a[href*="#"]'))dlg.close();return}
 const [name,idx]=trigger.dataset.action.split(':');
 const num=idx===undefined?undefined:Number(idx);
 if(name==='benefit')return benefit(num,trigger.matches('.quick'));
 if(name==='panel'&&trigger.getAttribute('aria-expanded')==='true'){
   const b=benefits[num];if(b.link){$('.panel.on .panel-detail a').click();return}
   $('.panel.on .panel-detail button').click();return;
 }
 actions[name]?.(num);
});
$$('.panel').forEach((p,i)=>p.addEventListener('pointerenter',e=>{
 if(e.pointerType==='mouse'&&matchMedia('(min-width:901px)').matches)switchPanel(i)
}));
function updateHeader(){
 const past=scrollY>40;
 $('header').classList.toggle('scrolled',past);
 document.body.classList.toggle('reading',scrollY>$('.hero').offsetHeight*.72);
 const area=$('#benefits').getBoundingClientRect();
 document.body.classList.toggle('viewing-panels',area.top<innerHeight*.6&&area.bottom>innerHeight*.3);
 let link='';
 for(const [id]of navigation){const r=$('#'+id).getBoundingClientRect();if(r.top<180&&r.bottom>=180)link=id}
 $$('header nav a').forEach(a=>a.classList.toggle('here',a.hash==='#'+link));
}
let ticking=false;
addEventListener('scroll',()=>{if(!ticking){ticking=true;requestAnimationFrame(()=>{updateHeader();ticking=false})}},{passive:true});
addEventListener('load',()=>{if(location.hash){const el=document.getElementById(location.hash.slice(1));if(el)el.scrollIntoView({behavior:'instant'})}updateHeader()});
addEventListener('keydown',e=>{
 if(e.target.matches('input,textarea,select'))return;
 const diff=e.key==='ArrowLeft'?-1:e.key==='ArrowRight'?1:0;
 if(!diff)return;
 if(dlg.open){if(dlg.classList.contains('catalog')&&!dlg.classList.contains('catalog-embed')&&magnify===1)catalog(catIndex+diff)}
 else if(e.target.closest('.benefit-tabs')){const b=$$('.benefit-tabs button'),i=(b.indexOf(e.target)+diff+b.length)%b.length;benefit(i);b[i].focus()}
 else if(!classic&&!$("#page").hidden&&scrollY<100)slide(currentSlide+diff);
});
function swipe(target,cb){
 let x,y;target.addEventListener('touchstart',e=>{x=e.touches[0].clientX;y=e.touches[0].clientY},{passive:true});
 target.addEventListener('touchend',e=>{const dx=x-e.changedTouches[0].clientX,dy=y-e.changedTouches[0].clientY;if(Math.abs(dx)>60&&Math.abs(dx)>Math.abs(dy)*1.6)cb(Math.sign(dx))},{passive:true})
}
if(!classic)swipe($('.hero'),diff=>slide(currentSlide+diff));
swipe(dlg,diff=>{if(dlg.classList.contains('catalog')&&!dlg.classList.contains('catalog-embed')&&magnify===1)catalog(catIndex+diff)});

