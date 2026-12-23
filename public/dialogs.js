
const dlg=$('#dialog');
let profile=false,historyList=[],notice=false,catIndex=0,magnify=1;
function openDialog(title,inner,tag='',type=''){
 dlg.className=type;
 dlg.innerHTML=`<div class="d-head">${tag?label(tag):''}<h2 id="title">${title}</h2>${icbtn('close','close','닫기')}</div><div class="d-content">${inner}</div>`;
 if(!dlg.open){dlg.showModal();document.body.classList.add('locked')}
 dlg.scrollTop=0;
 $('.d-head button',dlg).focus({preventScroll:true});
}
dlg.addEventListener('close',()=>document.body.classList.remove('locked'));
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
function catalog(i){
 catIndex=(i+13)%13;magnify=1;
 openDialog('호텔 & 리조트 카탈로그',`<div class="viewer-tools">${icbtn('catprev','prev','이전 쪽')}
 <select aria-label="카탈로그 페이지" id="catalog-index">${catalogNames.map((s,j)=>`<option value="${j}" ${catIndex===j?'selected':''}>${pad(j+1)} / 13　${s}</option>`).join('')}</select>${icbtn('catnext','next','다음 쪽')}
 <div>${icbtn('zoomout','minus','축소')}${icbtn('zoomin','plus','확대')}</div></div>
 <div class="viewer"><img src="catalog/cat${pad(catIndex+1)}.webp" alt="${catalogNames[catIndex]}"></div>
 <p class="note">제휴사 원본 자료입니다. 확대하면 좌우로 이동해 보실 수 있습니다.</p>`,'Partner Collection','catalog');
 $('#catalog-index').onchange=event=>catalog(Number(event.target.value));
}
function zoom(amount){
 magnify=Math.min(4,Math.max(1,magnify+amount));const img=$('.viewer img');img.style.width=magnify*100+'%';img.style.maxHeight=magnify===1?'':'none';
}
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
document.addEventListener('submit',e=>{
 if(!e.target.matches('.consult-form'))return;
 e.preventDefault();
 const f=e.target;
 const get=name=>f.elements.namedItem(name);
 if(!/^0[0-9]{8,10}$|^1[0-9]{7}$/.test(get('phone').value.replace(/[\s-]/g,''))){
   get('phone').setCustomValidity('연락처를 확인해 주세요.');get('phone').reportValidity();return;
 }
 if(get('msg')&&!get('msg').value.trim()){get('msg').setCustomValidity('문의 내용을 입력해 주세요.');get('msg').reportValidity();return}
 const kind=f.dataset.kind;
 const topic=plans[f.dataset.plan]?.[0]||topics[get('topic')?.value]||'1:1 문의';
 const time=times[get('time')?.value]||'문의 작성';
 historyList.unshift({kind,topic,time});notice=true;f.reset();
 return club.submitted(kind,topic,time);
});
document.addEventListener('input',e=>{if(e.target.matches('input,textarea'))e.target.setCustomValidity('')});

