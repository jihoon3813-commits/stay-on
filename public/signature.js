
// Signature edition. Content, forms, catalogue and account previews.
const bell=`<svg class="ic" viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 25h28M4 21.5h24M5.5 21.5a10.5 10.5 0 0 1 21 0M16 11V7m-2.5 0h5M9 18a8 8 0 0 1 4-4"/></svg>`;
const deco=`<svg class="filigree" viewBox="0 0 78 14" aria-hidden="true" fill="none" stroke="currentColor"><path d="M0 7h54l5-5 5 5-5 5-5-5m6 0 5-5 5 5-5 5-5-5m10 0h8"/></svg>`;
slides.splice(0,slides.length,
 ['skyline','Private Lifestyle Membership','Stay On <em>Lounge</em>','여행과 웨딩, 가족과 반려동물을 위한 돌봄까지.<br>삶의 중요한 순간을 품격 있게 연결합니다.','멤버십 혜택 보기','benefits'],
 ['lounge','Hotels & Resorts','A Private <em>Retreat</em>','파주의 프라이빗 풀빌라부터 속초와 제주까지.<br>다음 여행에 머물 숙소를 골라보세요.','숙박 카탈로그 보기','catalog'],
 ['s1','Life Concierge','Family <em>Moments</em>','결혼식과 가족의 기념일을 앞두고 계신가요?<br>전담 매니저가 일정에 맞춰 준비를 도와드립니다.','라이프서비스 보기','scenarios']
);
function heroCopy(i){
 const [,kicker,title,sub,cta,link]=slides[i];
 return `<div class="hero-type"><div class="kicker">${deco}${label(kicker)}</div>
 <h1 lang="en">${title}</h1><p>${sub}</p>
 <div class="hero-actions">${link==='catalog'?act('catalog',cta):to(link,cta)}</div></div>`;
}
function loungeHero(){
 return `<section class="hero" id="home" data-scene="0" aria-label="멤버십 하이라이트">
 <div class="backdrops"><div class="film-shot"><picture><source media="(max-width:720px)" srcset="media/skyline-portrait.webp">
 <img src="media/skyline.webp" class="show" alt="" fetchpriority="high"></picture>
 <video class="evening" id="lounge-film" muted loop playsinline preload="none" disablepictureinpicture disableremoteplayback aria-hidden="true"></video></div>
 ${slides.slice(1).map(s=>photo(s[0],'','',true)).join('')}</div>
 <div class="wrap hero-in">
 <div class="hero-text" aria-live="polite" aria-atomic="true">${heroCopy(0)}</div>
 <div class="slidebar">${icbtn('prev','prev','이전 장면')}<span class="current">01</span>
 <div class="ticks">${slides.map((s,i)=>`<button aria-label="${s[1]} 장면" data-action="slide:${i}" aria-pressed="${!i}"></button>`).join('')}</div><span>${pad(slides.length)}</span>${icbtn('next','next','다음 장면')}
 <button type="button" class="icon-btn film-toggle" hidden aria-controls="lounge-film" aria-label="배경 영상 재생">
 <svg width="18" height="18" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
 <path class="play" d="M5 2.8v14.4L17 10z"/><path class="pause" d="M5 3h3v14H5zm7 0h3v14h-3z"/>
 </svg></button></div>
 </div></section>`;
}
function benefitPanel(i){
 const b=benefits[i];
 const imageKey=['b0','b1','cruise','memorial','b4','b5','b6'][i];
 return `<div class="gallery-photo"><div class="key-photo">${photo(imageKey,b.name,'',true)}</div></div>
 <div class="benefit-info"><div class="kicker">${deco}${label('Membership Benefits')}</div>
 <h2>${b.name}</h2><p>${b.intro}</p><p>${b.desc}</p>
 <div class="actions">${bAction(b,'btn dark')}${b.action!=='consult:0'?act('consult:'+b.topic,'상담 신청','textlink'):''}</div>
 <div class="gallery-foot"><span lang="en">${b.en}</span><div>${icbtn('privilege:'+(i-1),'prev','이전 혜택')}${icbtn('privilege:'+(i+1),'next','다음 혜택')}</div></div></div>`
}
function loungeBenefits(){
 return `<section id="benefits" aria-label="멤버십 혜택">
 <nav class="strip" aria-label="혜택별 바로가기"><div class="wrap benefit-tabs">
 ${benefits.map((b,i)=>`<button type="button" class="quick" data-action="benefit:${i}" aria-pressed="${!i}" aria-controls="benefit-story">${icon(b.key)}<span>${b.short}</span></button>`).join('')}</div></nav>
 <div class="wrap gallery"><div class="feature" id="benefit-story" aria-live="polite">${benefitPanel(0)}</div>
 <div class="services-line"><span>크루즈 · 웨딩 · 장례 · 펫장례</span>${act('service:0','4대 서비스 자세히 보기','textlink')}</div></div></section>`;
}
function loungeMembership(){
 return `<section id="why" class="block" aria-label="멤버십 소개"><div class="wrap">
 <div class="story-intro">
 <div class="meaning">${heading('Our Membership','스테이온 라운지 멤버십')}
 ${reasons.map(([title,s,p])=>`<article><h3>${title}</h3><p>${p}</p></article>`).join('')}</div>
 <div class="member"><div class="club-photo">${photo('member-card','금색 모노그램을 새긴 스테이온 라운지 멤버십 카드 디자인')}</div>
 <div class="club-info"><div><h2>프리미엄 회원 전용 서비스</h2><p>로그인하면 나의 멤버십과 맞춤 상담 내역을 확인할 수 있습니다.</p></div>
 <div class="actions">${act('auth','멤버십 로그인','btn outline member-login')}${act('join','신규 회원가입','textlink member-join')}</div></div></div>
 </div>${statrow}</div></section>`;
}
function loungePlans(){
 const tiers=[
  ['TIER I','가입 안내','맞춤 상담 안내','플랜 조건·혜택 범위 개별 확인','상담 신청하기'],
  ['TIER II','전담 설계','맞춤 상담 안내','가족 구성·이용 목적 맞춤 설계','추천 플랜 상담하기'],
  ['TIER III','VVIP 의전','개별 상담 안내','전담 컨시어지 1:1 의전 설계','프리미엄 상담하기']
 ];
 return `<section id="plans" class="block"><div class="wrap">
 <div class="plans-lead">${heading('Membership Plans','멤버십 플랜')}<p>생활에 맞는 혜택을 살펴보세요.<br>가입 금액은 상담을 통해 안내합니다.</p></div>
 <div class="plan-cards">${plans.map(([name,cat,who,items],i)=>{
  const [tier,priceLabel,priceVal,priceNote,cta]=tiers[i];
  const featured=i===1;
  const premium=i===2;
  return `<article class="plan-card${featured?' is-featured':''}${premium?' is-premium':''}">
   <div class="plan-card-top">
    <span class="plan-tier" lang="en">${tier}</span>
    ${featured?`<span class="recommend">${icon('diamond')} 추천 플랜</span>`:`<span class="plan-cat">${cat}</span>`}
   </div>
   <div class="plan-name">
    ${featured?`<span class="plan-cat">${cat}</span>`:''}
    <h3 lang="en">${name.replace(' Life',' <em>Life</em>')}</h3>
    <p>${who}</p>
   </div>
   <div class="plan-price">
    <span class="plan-price-label">${priceLabel}</span>
    <strong>${priceVal}</strong>
    <small>${priceNote}</small>
   </div>
   <div class="plan-features">
    <span class="plan-features-label">주요 포함 혜택</span>
    <ul>${items.map(t=>`<li>${t}</li>`).join('')}</ul>
   </div>
   <div class="plan-card-foot">${act('plan:'+i,cta,featured?'btn plan-btn-gold':premium?'btn plan-btn-dark':'btn plan-btn-outline')}</div>
  </article>`;
 }).join('')}</div>
 <p class="plans-footnote">모든 플랜은 구독형 멤버십이며, 선불식 할부거래 상품에 해당하지 않습니다. · 전화 상담 <a href="tel:${contact.tel}">${contact.tel}</a></p>
 </div></section>`
}

