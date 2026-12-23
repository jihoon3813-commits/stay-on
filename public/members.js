// Signature member experience. Every profile and member code here is a local demonstration.
const club = (() => {
  const host = $('#club');
  const landing = $('#page');
  const originalTitle = document.title;
  const sample = { name: '윤서진', plan: 2, number: 'SL  0000  0728', since: '2026. 01. 01' };
  const plan = plans[sample.plan];
  const isPreview = new URLSearchParams(location.search).get('preview') === 'sample';
  const saved = new Set();
  const images = ['b0','b1','cruise','memorial','b4','b5','b6'];
  let timer = null, view = '', afterLogin = 'my', deadline = 0, lastCode = '';
  let onlySaved = false;
  const actionsSVG = {
    qr:'M5 5h11v11H5ZM24 5h11v11H24ZM5 24h11v11H5ZM9 10.5h3m16 0h3m-22 19h3M24 24h4v5h7m-11 0v6h4m7 0v-1m0-10v-1',
    card:'M3 8h34v24H3ZM3 15h34M9 25h9m9 0h3',
    mark:'M10 5h20v30L20 28l-10 7z',
    again:'M35 18A15 15 0 1 0 32 29M35 6v12H24',
    enlarge:'M5 15V5h10m10 0h10v10m0 10v10H25m-10 0H5V25',
    copy:'M14 14h20v21H14zM7 27H5V5h21v3',
    mini:'M5 5h30v30H5zM13 20h14'
  };
  Object.assign(strokes, actionsSVG);
  const command = (name, title, symbol, cls = '') =>
    `<button type="button" data-action="${name}" class="club-icon ${cls}" aria-label="${title}" title="${title}">${icon(symbol)}</button>`;
  const homeLink = '<a class="club-home" href="#home" aria-label="홈으로 돌아가기">'+logo()+'</a>';
  const labelLine = text => `<div class="club-label">${deco}${label(text)}</div>`;
  function plastic() {
    return `<div class="sl-card" aria-label="스테이온 라운지 멤버십 카드">
      <svg class="sl-line" viewBox="0 0 600 364" preserveAspectRatio="none" aria-hidden="true" fill="none" stroke="currentColor">
        <defs>
          <path id="trim" d="M20 52V20h32m-32 18h18V20m-9 0v9h-9m0 18h9V29h18v-9"/>
        </defs>
        <path d="M20 56V308m560 0V56M56 20H544M56 344H544" opacity=".82"/>
        <use href="#trim"/><use href="#trim" transform="translate(600 0) scale(-1 1)"/>
        <use href="#trim" transform="translate(0 364) scale(1 -1)"/>
        <use href="#trim" transform="translate(600 364) scale(-1 -1)"/>
      </svg>
      <div class="sl-top"><span>PRIVATE MEMBER</span><span class="sl-star">✦</span><span>SINCE ${sample.since.slice(0,4)}</span></div>
      <div class="sl-foil"><img src="brand/foil.svg" alt="STAY ON LOUNGE"></div>
      <div class="sl-foot"><span>${sample.name}</span><b>SL　••••　${sample.number.slice(-4)}</b></div>
    </div>`;
  }
  function banner() {
    return `<div class="club-bar"><div class="club-width">
     ${homeLink}<div class="club-util">
     <a href="#home" class="club-tohome">홈으로</a>
     ${command('alert','알림함','bell',notice?'unread':'')}
     ${command('accountSettings','계정 설정','person')}</div></div></div>`;
  }
  function welcome() {
    return `<div class="club-stage"><div class="club-width club-hero">
      <div class="salute">
        ${labelLine('Members Only')}
        <h1 tabindex="-1" lang="en">My <em>Lounge</em></h1>
        <p>${sample.name} 회원님, 반갑습니다.</p>
        <button data-action="planInfo" type="button" class="plan-line">${icon('diamond')} ${plan[0]}<span>멤버십 정보</span>${icon('next')}</button>
      </div>
      <div class="wallet">
        <a href="#card" aria-label="모바일 멤버십 카드 열기">${plastic()}</a>
        <a href="#card" class="pass-link">${icon('qr')} QR 회원증 보기</a>
      </div>
    </div></div>`;
  }
  function options() {
    return `<nav aria-label="회원 바로가기" class="club-short">
       ${[['listAll','gift','내 혜택'],['listSaved','mark','저장한 혜택'],['records:0','document','상담 내역'],['records:1','chat','1:1 문의']].map(([action,key,name])=>
        act(action,icon(key)+'<span>'+name+'</span>','club-short-item')).join('')}
    </nav>`;
  }
  function tile(i) {
    const b = benefits[i], marked = saved.has(i);
    return `<article class="offer">
      <button type="button" class="offer-info" data-action="offer:${i}">${photo(images[i],'','',false)}
        <span><small lang="en">${b.en}</small><strong>${b.name}</strong></span>
      </button>
      <button type="button" class="flag" data-action="saveOffer:${i}" aria-label="${b.name} 저장" aria-pressed="${marked}">${icon('mark')}</button>
    </article>`;
  }
  function offerBody(){
    const ids=benefits.map((_,i)=>i).filter(i=>!onlySaved||saved.has(i));
    return ids.length?`<div class="offers">${ids.map(tile).join('')}</div>`:
      `<div class="club-empty">${icon('mark')}<p>관심 있는 혜택의 북마크를 누르면<br>이곳에서 다시 볼 수 있습니다.</p>${act('listAll','전체 혜택 보기','textlink')}</div>`;
  }
  function offerList(){
    return `<section class="club-collection" aria-label="멤버십 혜택"><div class="collection-head">
      <h2 tabindex="-1">멤버십 혜택</h2><div class="club-filters">
      <button data-action="listAll" aria-pressed="${!onlySaved}">전체</button>
      <button data-action="listSaved" aria-pressed="${onlySaved}">저장 <span data-count>${saved.size}</span></button></div>
    </div><div id="offers">${offerBody()}</div></section>`;
  }
  function concierge(){
    return `<section class="member-help">
      <div class="club-service">${bell}<h2>컨시어지 상담</h2><p>여행 일정과 가족 행사에 필요한<br>회원 혜택을 안내해 드립니다.</p>
      ${act('consult','상담 신청하기','club-gold')}</div>
      <div class="club-rows">
       ${row('catalog','호텔 & 리조트 카탈로그','hotel')}
       ${row('planInfo','내 멤버십 정보','card')}
       ${row('accountSettings','계정 설정','person')}
      </div>
    </section>`;
  }
  const row = (a,text,key) => act(a,icon(key)+'<span>'+text+'</span>'+icon('next'),'club-row');
  function mainView(){
    return `${banner()}<main>${welcome()}<div class="club-width">
      ${options()}
      <div class="club-inner">${offerList()}${concierge()}</div>
      <div class="club-end"><p>체험 계정입니다. 로그아웃하거나 새로고침하면 이용 내역이 초기화됩니다.</p>
       ${act('logout','로그아웃','textlink')}</div></div></main>`;
  }
  function cardView(){
    return `${banner()}<main class="ticket-stage"><div class="ticket-wrap">
     <div class="ticket-head"><a href="#my" aria-label="마이페이지로 돌아가기">${icon('prev')}</a><h1 tabindex="-1">모바일 멤버십 카드</h1>
     ${command('planInfo','멤버십 정보','card')}</div>
     <div class="ticket-layout"><div class="card-half">
      ${plastic()}
      <div class="pass-details"><span>${plan[0]}</span>${act('showId','회원번호 보기','plain')}</div>
     </div>
     <section class="scan-half" aria-label="QR 회원증">
       <div class="qr-title">Member <i>Pass</i></div>
       <button type="button" class="qr-area" data-action="largeQR" aria-label="QR 코드 확대"><span data-qr></span>${icon('enlarge')}</button>
       ${clock()}
       <p>시연용 QR입니다. 실제 인증에는 사용할 수 없습니다.</p>
     </section></div>
     <div class="ticket-links"><a href="#my">마이페이지</a>${act('planInfo','이용 혜택','plain')}</div>
    </div></main>`;
  }
  function clock(){
    return `<div class="qr-controls"><span>자동 갱신까지</span><b data-clock>60초</b>${command('newQR','QR 코드 새로고침','again')}</div>`;
  }
  function paint(){
    $$('[data-qr]').forEach(el=>el.innerHTML=lastCode);
  }
  function renew(){
    if(view!=='card'||!profile)return;
    const start = Date.now();
    deadline = start + 60000;
    const code = qrcode(0,'M');
    // Nonredeemable sample, without any name, membership number, URL or credential.
    code.addData('STAY ON LOUNGE / DEMO ONLY / '+start);
    code.make();
    lastCode = code.createSvgTag({cellSize:5,margin:20,scalable:true});
    paint();
    tick();
  }
  function tick(){
    if(!profile || view!=='card' || document.hidden) return;
    const left=Math.ceil((deadline-Date.now())/1000);
    if(left<=0)return renew();
    $$('[data-clock]').forEach(el=>el.textContent=left+'초');
  }
  function largeQR(){
    openDialog('QR 회원증',`<div class="big-qr"><div data-qr></div>${clock()}<p>시연용이며 실제 회원 확인에는 사용할 수 없습니다.</p></div>`,'Member Pass','qr-dialog');
    paint();tick();
  }
  function showId(){
    openDialog('회원번호',`<div class="id-block">${logo()}<strong>${sample.number}</strong><span>${sample.name}　·　${plan[0]}</span></div><p>체험 계정에 부여한 예시 번호입니다.</p>`,'Membership No.');
  }
  function info(){
    openDialog('내 멤버십 정보',`
      <div class="id-block">${logo()}<strong>${plan[0]}</strong><span>${sample.name} 회원님　·　체험 계정</span></div>
      <dl class="club-meta"><dt>가입일</dt><dd>${sample.since}</dd><dt>회원번호</dt><dd>${sample.number}</dd></dl>
      <h3>플랜 혜택</h3><ul class="plan-points">${plan[3].map(x=>'<li>'+x+'</li>').join('')}</ul>
      <div class="actions">${view==='card'?'<a class="btn dark" href="#my">마이페이지</a>':'<a class="btn dark" href="#card">QR 회원증 보기</a>'}${act('consult:4','플랜 상담','textlink')}</div>`,'Membership');
  }
  function updateSaved(){
    $$('[data-count]').forEach(el=>el.textContent=saved.size);
    $$('[data-action^="saveOffer:"]').forEach(el=>{
      const val=saved.has(Number(el.dataset.action.split(':')[1]));
      el.setAttribute('aria-pressed',val);
      if(el.matches('.save-detail')) el.innerHTML=icon('mark')+(val?'저장 해제':'혜택 저장');
    });
  }
  function saveOffer(i){
    if(saved.has(i))saved.delete(i);else saved.add(i);
    if(onlySaved && $('#offers')){
      $('#offers').innerHTML=offerBody();
      if(!dlg.open) $('.collection-head h2').focus({preventScroll:true});
    }
    updateSaved();
  }
  function filter(savedOnly){
    onlySaved=savedOnly;
    const area=$('.club-collection');
    $$('.club-filters button').forEach((el,i)=>el.setAttribute('aria-pressed',!!i===onlySaved));
    $('#offers').innerHTML=offerBody();
    if(area.getBoundingClientRect().top>120 || area.getBoundingClientRect().top<0)
      area.scrollIntoView({block:'start'});
    $('h2',area).focus({preventScroll:true});
  }
  function offer(i){
    const b=benefits[i];
    openDialog(b.name,`${photo(images[i],b.short,'detail-cover',true)}
      <p>${b.intro}</p><p>${b.desc}</p><div class="actions">${bAction(b,'btn dark')}
      <button type="button" class="save-detail" aria-pressed="${saved.has(i)}" data-action="saveOffer:${i}"></button>
      ${b.action==='consult:0'?'':act('consult:'+b.topic,'상담 신청','textlink')}</div>`,b.en);
    updateSaved();
  }
  function records(i=0){
    const kind=i?'문의':'상담';
    const list=historyList.filter(r=>r.kind===kind);
    openDialog('나의 이용 내역',tabs(['상담 내역','1:1 문의'],'records',i)+
      (list.length?list.map(r=>`<div class="my-record"><strong>${r.topic}</strong><span>${r.time} · 시연용</span></div>`).join(''):
      `<div class="club-empty">${icon(i?'chat':'document')}<p>아직 ${kind} 내역이 없습니다.</p></div>`)+
      `<div class="actions">${act(i?'inquiry':'consult',i?'문의 작성하기':'상담 신청하기','btn dark')}${act('close','닫기','textlink')}</div>
       <small class="demo">체험 중 선택한 항목만 표시하며, 이름과 연락처는 저장하지 않습니다.</small>`,'My Requests');
  }
  function accountSettings(){
    openDialog('계정 설정',`
      <div class="club-rows">${row('planInfo','멤버십 정보','card')}${row('alert','알림함','bell')}
      ${row('legal:1','개인정보처리방침','document')}${row('share','멤버십 소개 공유','copy')}
      <a href="tel:${contact.tel}" class="club-row">${icon('phone')}<span>고객센터 ${contact.tel}</span>${icon('next')}</a></div>
      <p>체험 계정입니다. 로그아웃하거나 새로고침하면 저장한 혜택과 신청 내역이 사라집니다.</p>
      <div class="actions">${act('logout','로그아웃','btn dark')}${act('erase','체험 정보 초기화','textlink')}</div>`,'My Account');
  }
  function badge(){
    $$('.club-util [data-action="alert"]').forEach(el=>el.classList.toggle('unread',notice));
  }
  function inbox(){
    badge();
    const last=historyList[0];
    openDialog('알림함',notice&&last?`<h3>새 ${last.kind} 내역이 있습니다.</h3>
     <p>${last.topic} · ${last.time}</p><div class="actions">${act('checkLast','내역 확인','btn dark')}${act('read','모두 읽음','textlink')}</div>`:
     '<div class="club-empty">'+icon('bell')+'<p>새로운 알림이 없습니다.</p></div>','Notifications');
  }
  function submitted(kind,topic,time){
    badge();
    afterLogin='my';
    openDialog(kind+' 신청 미리보기',`<h3>${topic}</h3><p>${time}</p><p>체험 내역에 추가했습니다. 실제 접수나 담당자 전송은 이루어지지 않습니다.</p><div class="actions">${act('close','확인','btn dark')}${profile?act('checkLast','내역 확인','textlink'):act('auth','MY 멤버십','textlink')}</div>`,'Stay On Lounge');
  }
  function access(join=false,destination='my'){
    if(profile)return go(destination);
    afterLogin=destination;
    openDialog(join?'멤버십 회원가입':'멤버십 로그인',`
      <div class="entry-art">${photo('member-card','스테이온 라운지 멤버십 카드','',true)}</div>
      <p>${join?'체험 회원으로 가입 후 이용할 수 있는 서비스를 살펴보세요.':'체험 계정으로 모바일 회원증과 회원 전용 혜택을 살펴보세요.'} 실제 회원 정보는 필요하지 않습니다.</p>
      ${join?'<details><summary>가입 항목 확인하기</summary><p>가입 시 이름, 이메일, 비밀번호, 연락처, 주소를 등록합니다.</p></details>':''}
      <div class="actions">${act('signin',join?'체험 회원으로 시작하기':'체험 계정으로 로그인','btn dark')}${act(join?'auth':'join',join?'로그인':'회원가입','textlink')}</div>`,'Members Only','access-window');
  }
  function identity(on){
    profile=on;
    $('.login-label').textContent=on?'MY 멤버십':'로그인';
    $('.member-login').textContent=on?'마이페이지':'멤버십 로그인';
    $('.member-join').hidden=on;
    $('.member h2').textContent=on?sample.name+' 회원님, 반갑습니다.':'프리미엄 회원 전용 서비스';
    $('.member p').textContent=on?'모바일 회원증과 저장한 혜택, 상담 내역을 확인하세요.':'로그인하면 나의 멤버십과 맞춤 상담 내역을 확인할 수 있습니다.';
    $('.tools .account').setAttribute('aria-label',on?'마이페이지':'로그인');
  }
  function session(on){
    identity(on);
    if(on)return go(afterLogin);
    historyList=[];notice=false;saved.clear();onlySaved=false;afterLogin='my';
    if(dlg.open)dlg.close();
    if(view||['#card','#my'].includes(location.hash)){
      history.replaceState(null,'',location.pathname+'#home'); route();
    }
  }
  function go(id){
    if(dlg.open)dlg.close();
    if(location.hash==='#'+id)route();
    else location.hash=id;
  }
  function show(i=0){
    if(!profile)return access();
    if(i===2)accountSettings();
    else if(i===1)records(1);
    else go('my');
  }
  function route(){
    const next=location.hash.slice(1);
    const active=next==='my'||next==='card';
    if(!view&&!active)return;
    clearInterval(timer);timer=null;lastCode='';deadline=0;
    if(dlg.open)dlg.close();
    if(active&&!profile){
      access(false,next);
      return;
    }
    const old=view;
    view=active?next:'';
    host.hidden=!active;
    landing.hidden=active;
    document.body.classList.toggle('member-mode',active);
    document.title = active ? (next==='card'?'모바일 회원증':'마이페이지')+' | STAY ON LOUNGE' : originalTitle;
    host.innerHTML=active?(next==='card'?cardView():mainView()):'';
    if(active){
      window.scrollTo({top:0,behavior:'instant'});
      $('h1',host).focus({preventScroll:true});
      if(next==='card'){renew();timer=setInterval(tick,500)}
    }else if(old){
      (document.getElementById(next)||$('#home')).scrollIntoView({behavior:'instant'});
      updateHeader();
    }
  }
  addEventListener('hashchange',route);
  document.addEventListener('visibilitychange',()=>{if(view==='card')tick()});
  dlg.addEventListener('close',()=>{
    if(!profile && ['#my','#card'].includes(location.hash)&&!dlg.open)
      history.replaceState(null,'',location.pathname+'#home');
  });
  document.addEventListener('click',e=>{
    const link=e.target.closest('a[href="#my"],a[href="#card"]');
    if(link&&dlg.open)dlg.close();
  });
  const checkLast=()=>{
    notice=false;badge();
    records(historyList[0]?.kind==='문의'?1:0);
  };
  const launchCard=()=>access(false,'card');
  const shareInfo=()=>{
    if(location.protocol==='file:')return openDialog('멤버십 소개 공유','<p>웹 주소에서 열면 링크를 복사할 수 있습니다.</p>','Stay On Lounge');
    const address=location.protocol==='file:'?'':location.origin+location.pathname;
    openDialog('멤버십 소개 공유','<p>멤버십 소개 페이지 주소만 공유합니다. 비공개 사이트는 접근 권한이 필요합니다.</p><input id="copyAddress" aria-label="멤버십 소개 주소" readonly><div class="actions">'+act('copy','주소 복사','btn dark')+'</div>','Stay On Lounge');
    $('#copyAddress').value=address;
  };
  Object.assign(actions,{newQR:renew, largeQR, showId,planInfo:info, accountSettings, listAll:()=>filter(false),listSaved:()=>filter(true),saveOffer,offer,records,checkLast,launchCard,share:shareInfo,
    read:()=>{notice=false;badge();inbox()},
    join:()=>access(true,dlg.open&&dlg.classList.contains('access-window')?afterLogin:'my'),
    auth:()=>access(false,dlg.open&&dlg.classList.contains('access-window')?afterLogin:'my'),
    menu:()=>{
      menu();
      $('.menu-list',dlg).insertAdjacentHTML('afterbegin',act('launchCard',icon('card')+'모바일 회원증','plain menu-card'));
    }});
  $('.dock [data-action="auth"]').innerHTML=icon('card')+'회원증';
  $('.dock [data-action="auth"]').dataset.action='launchCard';
  // The isolated mobile design board uses fixed, fictitious data. No live accounts are loaded.
  if(isPreview&&window.self!==window.top)identity(true);
  route();
  return {access,session,show,inbox,submitted,share:shareInfo};
})();
