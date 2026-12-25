
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>Array.from(r.querySelectorAll(s));
const classic = false;
const pad=n=>String(n).padStart(2,'0');
const anchor = id => "#"+id;
const other = '<a class="alternative" href="members/index.html" target="_top">모바일 회원 화면 보기</a>';
const logo=(variant='gold')=>`<img class="logo" width="408" height="105" src="brand/${variant}.svg" alt="STAY ON LOUNGE 스테이온 라운지">`;
const label=s=>`<span class="eyebrow">${s}</span>`;
const heading=(tag,title,desc='')=>`<div class="heading">${label(tag)}<h2>${title}</h2>${desc?`<p>${desc}</p>`:''}</div>`;
const nav=navigation.map(([id,title])=>`<a href="${anchor(id)}">${title}</a>`).join('');
const act=(name,txt,cl='btn')=>`<button type="button" class="${cl}" data-action="${name}">${txt}</button>`;
const icbtn=(name,ic,title)=>`<button type="button" class="icon-btn" data-action="${name}" aria-label="${title}">${icon(ic)}</button>`;
const ext=(url,txt,cl='btn')=>`<a class="${cl}" href="${url}" target="_blank" rel="noopener noreferrer">${txt}</a>`;
const to=(id,txt,cl='btn')=>`<a class="${cl}" href="${anchor(id)}">${txt}</a>`;
const photo=(key,alt='',cl='',eager=false)=>`<img class="${cl}" src="media/${key}.webp" alt="${alt}" loading="${eager?'eager':'lazy'}" decoding="async">`;
const statrow=`<div class="metrics">${stats.map(([n,t])=>`<div><b>${n}</b><span>${t}</span></div>`).join('')}</div>`;
function header(){return `<a class="skip" href="${anchor('benefits')}">본문으로 이동</a>
 <header><div class="header-in">
 <a href="${anchor('home')}" class="logo-link">${logo()}</a>
 <nav aria-label="주 메뉴">${nav}</nav>
 <div class="tools">
 
 ${act('auth',icon('person')+`<span class="login-label">${'로그인'}</span>`,'account')}
 ${act('consult',bell+'컨시어지 상담','head-cta')}
 ${icbtn('menu','menu','전체 메뉴')}
 </div></div></header>`}
function hero(){return loungeHero()}
function bAction(b,cl='btn'){
 return b.link?ext(b.link,b.cta,cl):act(b.action,b.cta,cl)
}
function benefitSection(){return loungeBenefits()}
function why(){return loungeMembership()}
function situations(){
 return `<section id="scenarios" class="block"><div class="backdrops">${scenarios.map((s,i)=>photo('s'+i,'',i?'':'show')).join('')}</div>
 <div class="wrap">${heading('Life Services','가족을 위한 컨시어지')}
 <div class="situation-list">${scenarios.map(([h,p,t],i)=>`<article class="situation ${i?'':'active'}"><h3><button data-action="situation:${i}" aria-expanded="${!i}">${h}${icon('plus')}</button></h3><div><p>${p}</p>${act('consult:'+t,'맞춤 상담하기','textlink')}</div></article>`).join('')}</div></div>
 </section>`
}
function planSection(){return loungePlans()}
function compare(){
 return `<section id="compare" class="block"><div class="wrap">
 ${heading('Plan Comparison','일반 상품과 라이프 멤버십의 차이')}
 <div class="comparison">${comparison.map(([name,a,b,c,d])=>`<article><h3>${name}</h3><div><small>일반 가입</small><strong>${a}</strong><p>${b}</p></div><div><small>스테이온 라운지</small><strong>${c}</strong><p>${d}</p></div></article>`).join('')}</div></div></section>`
}


function form(inquiry=false,topic=-1,plan=-1){
 const opts=(arr,select)=>arr.map((s,i)=>`<option value="${i}" ${i===select?'selected':''}>${s}</option>`).join('');
 return `<form class="consult-form" data-kind="${inquiry?'문의':'상담'}" data-plan="${plan}" autocomplete="off">
 ${plan>=0?`<strong>${plans[plan][0]} · ${plans[plan][1]}</strong>`:''}
 <div class="form-grid">
 <label>이름<input name="name" autocomplete="off" placeholder="성함" required pattern=".*\\S.*" maxlength="40"></label>
 <label>연락처<input name="phone" type="tel" inputmode="tel" placeholder="010-0000-0000" required maxlength="15" pattern="[0-9\\- ]{8,15}" title="연락처를 숫자와 하이픈으로 입력하세요."></label>
 ${inquiry?'<label class="message">문의 내용<textarea name="msg" rows="4" required maxlength="1000" placeholder="문의하실 내용을 적어주세요."></textarea></label>':`<label>관심 혜택<select name="topic" required><option value="">관심 분야 선택</option>${opts(topics,topic)}</select></label>
 <label>상담 가능 시간<select name="time" required><option value="">시간대 선택</option>${opts(times,-1)}</select></label>`}
 </div>
 <details><summary>개인정보 수집 및 이용 안내 (필수)</summary>
 <p>${inquiry?'문의 답변을 위해 성명, 연락처와 문의 내용':'멤버십 상담을 위해 성명, 연락처, 관심 혜택과 희망 시간'}을 수집합니다. ${inquiry?'문의 처리':'상담'} 완료 후 6개월간 보관하고 파기 요청 시 즉시 삭제합니다.</p></details>
 <label class="consent"><input type="checkbox" required>개인정보 수집 및 이용에 동의합니다. (필수)</label>
 <button class="btn" type="submit">${inquiry?'문의 제출하기':'혜택 상담 신청하기'}</button>
 <p class="form-error" role="alert" hidden></p>
 <small class="demo">${convexApi.isConnected?'입력하신 정보는 상담·문의 접수 목적으로만 안전하게 저장됩니다.':'미리보기용 양식입니다. 입력한 정보는 외부로 전송되지 않습니다.'}</small>
 </form>`
}
function apply(){
 return `<section class="block" id="apply"><div class="wrap">
 <div>${heading('Private Concierge','어떤 순간을<br>준비하고 계신가요?','관심 있는 서비스와 통화하기 편한 시간을 선택해 주세요.')}
 <div class="apply-info"><a href="tel:${contact.tel}">${contact.tel}</a><p>평일 09:00 – 18:00</p></div></div>
 ${form()}</div></section>`
}
function support(){
 return `<section id="trust" class="block"><div class="wrap">
 ${heading('Guest Relations',classic?'가입부터 이용까지 투명하게 안내합니다':'고객센터')}
 <div class="guidance">${guidance.map(([k,t,p])=>`<article>${icon(k)}<h3>${t}</h3><p>${p}</p></article>`).join('')}</div>
 <div class="faq"><div><h2>자주 묻는 질문</h2>${act('inquiry','1:1 문의하기','textlink')}</div><div>
 ${faqs.map(([q,a])=>`<details name="faqgroup"><summary>${q}${icon('plus')}</summary><p>${a}</p></details>`).join('')}
 </div></div>
 <div class="support-bar">${act('announcement','제휴 및 문자 상담 안내','textlink')}<a href="sms:${contact.sms}">${icon('sms')}문자 문의 ${contact.sms}</a><a href="tel:${contact.tel}">${icon('phone')}전화 상담 ${contact.tel}</a></div>
 </div></section>`
}
function footer(){
 return `<footer><div class="wrap">
 <div class="footer-top">${logo()}<div>${policies.map(([p],i)=>act('legal:'+i,p,'plain')).join('')}</div></div>
 <div class="footer-info"><div><p>주식회사 드림스테이　 대표자 이준영　 사업자등록번호 513-87-00720　 법인등록번호 200111-0489695</p>
 <p>개업연월일 2017년 03월 20일　 서울특별시 강서구 양천로47길 40, 7층 709호(마곡동, 놀라움지식산업센터)</p>
 <p>고객센터 <a href="tel:${contact.tel}">${contact.tel}</a>　평일 09:00 ~ 18:00</p>
 <p>본 서비스는 프리미엄 멤버십 구독 서비스이며, 선불식 할부거래 상품이 아닙니다.</p></div>
 <div>${ext(contact.mall,'회원 전용 쇼핑몰','textlink')}${act('catalog','제휴사 카탈로그','textlink')}</div></div>
 <div class="copyright"><span>© STAY ON LOUNGE</span><div style="display:flex;gap:18px;align-items:center">${other}<a class="alternative" href="admin.html" target="_blank" rel="noopener noreferrer">Admin</a></div></div>
 </div></footer>`
}
function quickbar(){
 return `<aside aria-label="빠른 메뉴">${ext(contact.mall,icon('bag')+'전용 쇼핑몰','plain')}<a href="tel:${contact.tel}">${icon('phone')}전화 상담</a>
 <a href="sms:${contact.sms}">${icon('sms')}<span>실시간 문자 문의<small>${contact.sms}</small></span></a>${act('consult',icon('chat')+'상담 문의','plain')}</aside>
 <nav class="dock" aria-label="모바일 하단 메뉴">${to('home',icon('home')+'홈','plain')}${to('benefits',icon('grid')+'서비스','plain')}${act('consult',icon('chat')+'상담','plain')}${act('alert',icon('bell')+'알림','plain')}${act('auth',icon('person')+'MY','plain')}</nav>`
}
function memberLockBanner(){
 return `<section id="memberLockBanner" class="member-lock-banner" aria-label="회원 전용 안내">
 <div class="member-lock-container">
 <div class="lock-card">
 <div class="lock-icon-wrap" aria-hidden="true">
 <svg viewBox="0 0 24 24" width="32" height="32" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">
 <rect x="4" y="11" width="16" height="10" rx="2"></rect>
 <path d="M8 11V7a4 4 0 0 1 8 0v4"></path>
 </svg>
 </div>
 <span class="lock-badge" lang="en">STAY ON LOUNGE · MEMBERS ONLY</span>
 <h2 class="lock-heading">스테이온 라운지 프리미엄 회원 전용 서비스입니다</h2>
 <p class="lock-subtext">상세 멤버십 소개, 라이프서비스, 플랜 비교 및 맞춤 상담 서비스는 <strong>로그인 후</strong> 자유롭게 열람 및 이용하실 수 있습니다.</p>
 <div class="lock-btn-wrap">
 ${act('unlock','로그인하여 전체 메뉴 보기','btn lock-btn-gold')}
 ${act('unlockJoin','신규 회원가입','btn lock-btn-outline')}
 </div>
 </div>
 </div>
 </section>`
}
$('#page').innerHTML=header()+`<main>${hero()}${benefitSection()}${memberLockBanner()}<div id="protectedContentWrapper" class="protected-content-wrapper">${why()}${situations()}${planSection()}${compare()}${apply()}${support()}</div></main>`+footer()+quickbar();

