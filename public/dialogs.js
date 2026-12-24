
const dlg=$('#dialog');
let profile=false,historyList=[],notice=false,catIndex=0,magnify=1;
function openDialog(title,inner,tag='',type=''){
 dlg.className=type;
 dlg.innerHTML=`<div class="d-head">${tag?label(tag):''}<h2 id="title">${title}</h2>${icbtn('close','close','닫기')}</div><div class="d-content">${inner}</div>`;
 if(!dlg.open){dlg.showModal();document.body.classList.add('locked')}
 dlg.scrollTop=0;
 $('.d-head button',dlg).focus({preventScroll:true});
}
dlg.addEventListener('close',()=>{
 document.body.classList.remove('locked');
 if(dlg.classList.contains('catalog-embed')){dlg.innerHTML='';dlg.className='';}
});
dlg.addEventListener('click',event=>{
 if(event.target!==dlg)return;
 const r=dlg.getBoundingClientRect();
 if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom)dlg.close();
});
const tabs=(items,key,i)=>`<div class="tabs">${items.map((t,j)=>`<button data-action="${key}:${j}" aria-pressed="${i===j}">${t}</button>`).join('')}</div>`;
function detail(i){
 const s=services[i];
 openDialog('4대 핵심 서비스',tabs(['크루즈','웨딩','장례','펫장례'],'service',i)+`
 ${photo((['cruise','i4','memorial','i6'])[i],'','detail-cover',true)}<h3>${serviceTitles[i]}</h3>
 <table><tbody>${s.map(([a,b])=>b?`<tr><th scope="row">${a}</th><td>${b}</td></tr>`:`<tr><th class="category" colspan="2">${a}</th></tr>`).join('')}</tbody></table>
 <p class="note">${serviceNotes[i]}</p><div class="actions">${act('consult:'+i,'이 서비스 상담하기','btn dark')}${[0,2].includes(i)?bAction(benefits[i===0?2:3],'textlink'):''}</div>`,'Core Services','wide');
}
function legal(i){
 openDialog('약관 및 정책',tabs(policies.map(p=>p[0]),'legal',i)+policies[i].slice(1).map(([a,b])=>`<h3>${a}</h3><p>${b}</p>`).join(''),'Policies','wide');
}
function catalog(i=0){
 catIndex=((Number(i)||0)%13+13)%13;magnify=1;
 const page=catIndex+1;
 dlg.className='catalog catalog-embed';
 dlg.innerHTML=`<iframe class="catalog-frame" src="./catalog.html?embed=1#page=${page}" title="스테이온 라운지 호텔&amp;리조트 E-카탈로그" allow="fullscreen"></iframe>`;
 if(!dlg.open){dlg.showModal();document.body.classList.add('locked')}
 dlg.scrollTop=0;
}
function zoom(amount){
 magnify=Math.min(4,Math.max(1,magnify+amount));const img=$('.viewer img');if(img){img.style.width=magnify*100+'%';img.style.maxHeight=magnify===1?'':'none';}
}
addEventListener('message',event=>{
 if(event.data&&event.data.type==='catalog-close'&&dlg.open&&dlg.classList.contains('catalog-embed')){
   if(event.origin&&location.origin&&event.origin!==location.origin&&location.origin!=='null')return;
   dlg.close();
 }
});
function menu(){
 openDialog(brand,`<nav class="menu-list">${nav}${act('service:0','4대 서비스 상세 안내','plain')}${act('catalog','호텔 & 리조트 카탈로그','plain')}${ext(contact.mall,'회원 전용 쇼핑몰','plain')}${act('inquiry','1:1 문의하기','plain')}</nav>
 <div class="actions">${act('auth',profile?'MY 멤버십':'로그인 / 회원가입','btn dark')}${act('consult','혜택 상담하기')}</div>
 <div class="menu-footer"><a href="tel:${contact.tel}">고객센터 ${contact.tel}</a>${other}</div>`,'Stay On Lounge','menu-window');
}
function announcement(){
 openDialog('제휴 및 문자 상담 안내',`<div class="notice-item">${icon('sms')}<h3>전화 연결이 지연될 때</h3><p>문자로 궁금한 점을 남겨주시면 담당자가 확인 후 안내합니다.</p><a class="btn dark" href="sms:${contact.sms}">문자 문의 ${contact.sms}</a></div>
 <div class="notice-item">${icon('gift')}<h3>대노복지사업단(유어라이프) 공식 제휴</h3><p>제휴 서비스와 혜택, 이용 가능한 조건을 상담받으실 수 있습니다.</p>${act('consult:4','제휴 혜택 상담하기','textlink')}</div>`,'Notices');
}
function consult(topic=-1,plan=-1){
 openDialog('혜택 상담 신청하기',form(false,topic,plan),'Consultation','wide');
}
function account(join=false){return club.access(join)}
function setUser(value){return club.session(value)}
function myPage(i=0){return club.show(i)}
function notifications(){return club.inbox()}
function share(){return club.share()}
function setFormError(formEl, message) {
 const errEl = $('.form-error', formEl);
 if (!errEl) return;
 errEl.textContent = message || '';
 errEl.hidden = !message;
}
document.addEventListener('submit', async e=>{
 if(!e.target.matches('.consult-form'))return;
 e.preventDefault();
 const f=e.target;
 const get=name=>f.elements.namedItem(name);
 setFormError(f, '');
 const nameVal=get('name').value.trim();
 const phoneVal=get('phone').value.trim();
 if(!nameVal){get('name').setCustomValidity('성함을 입력해 주세요.');get('name').reportValidity();return}
 if(!/^0[0-9]{8,10}$|^1[0-9]{7}$/.test(phoneVal.replace(/[\s-]/g,''))){
   get('phone').setCustomValidity('연락처를 확인해 주세요.');get('phone').reportValidity();return;
 }
 if(get('msg')&&!get('msg').value.trim()){get('msg').setCustomValidity('문의 내용을 입력해 주세요.');get('msg').reportValidity();return}
 const kind=f.dataset.kind;
 const isInquiry=kind==='문의';
 const planIdx=Number(f.dataset.plan);
 const planLabel=planIdx>=0&&plans[planIdx]?plans[planIdx][0]:undefined;
 const topic=plans[planIdx]?.[0]||topics[get('topic')?.value]||'1:1 문의';
 const time=times[get('time')?.value]||'문의 작성';
 const submitBtn=$('button[type="submit"]',f);
 const origText=submitBtn?submitBtn.textContent:'';
 const nowIso=new Date().toISOString();

 if(convexApi.isConnected){
   if(submitBtn){submitBtn.disabled=true;submitBtn.textContent='접수 중...';}
   const res=isInquiry
     ? await convexApi.submitInquiry({userName:nameVal,userPhone:phoneVal,message:get('msg').value.trim(),date:nowIso})
     : await convexApi.submitConsultation({userName:nameVal,userPhone:phoneVal,interestBenefit:topic,planName:planLabel,consultTime:time,date:nowIso});
   if(submitBtn){submitBtn.disabled=false;submitBtn.textContent=origText;}
   if(!res.ok||!res.data||!res.data.success){
     setFormError(f,(res.data&&res.data.message)||'접수 중 오류가 발생했습니다. 잠시 후 다시 시도해 주세요.');
     return;
   }
   historyList.unshift({id:res.data.id||'',kind,topic,time,date:nowIso,status:'대기중'});
   if(profile)notice=true;
   f.reset();
   return club.submitted(kind,topic,time,res.data.id||'');
 }

 historyList.unshift({kind,topic,time});notice=true;f.reset();
 return club.submitted(kind,topic,time);
});
document.addEventListener('input',e=>{if(e.target.matches('input,textarea'))e.target.setCustomValidity('')});

