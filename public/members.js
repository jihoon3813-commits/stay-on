// Signature member experience. Every profile and member code here is a local demonstration.
const club = (() => {
  const host = $('#club');
  const landing = $('#page');
  const originalTitle = document.title;
  const sample = { name: '윤서진', plan: 2, number: 'SL  0000  0728', since: '2026. 01. 01' };
  const esc = v => convexApi.esc(v);
  let currentUser = null;
  const activeProfile = () => currentUser || sample;
  const activePlan = () => plans[typeof activeProfile().planIndex === 'number' ? activeProfile().planIndex : (activeProfile().plan ?? 0)] || plans[0];
  const activeSince = () => {
    const raw = activeProfile().createdAt || activeProfile().since || '2026. 01. 01';
    if (/^\d{4}-\d{2}-\d{2}/.test(raw)) return raw.slice(0, 10).replace(/-/g, '. ');
    return raw;
  };
  const activeNumber = () => activeProfile().memberNumber || activeProfile().number || 'SL  0000  0000';
  const formatDate = (iso) => {
    if (!iso) return '';
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return String(iso);
    return `${d.getFullYear()}.${pad(d.getMonth() + 1)}.${pad(d.getDate())}`;
  };
  let notificationsCache = [];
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
      <div class="sl-top"><span>PRIVATE MEMBER</span><span class="sl-star">✦</span><span>SINCE ${esc(activeSince().slice(0,4))}</span></div>
      <div class="sl-foil"><img src="brand/foil.svg" alt="STAY ON LOUNGE"></div>
      <div class="sl-foot"><span>${esc(activeProfile().name)}</span><b>SL　••••　${esc(activeNumber().slice(-4))}</b></div>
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
        <p>${esc(activeProfile().name)} 회원님, 반갑습니다.</p>
        <button data-action="planInfo" type="button" class="plan-line">${icon('diamond')} ${esc(activePlan()[0])}<span>멤버십 정보</span>${icon('next')}</button>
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
      <div class="club-end"><p>${convexApi.isConnected && currentUser ? esc(currentUser.email)+' 계정으로 로그인되어 있습니다.' : '체험 계정입니다. 로그아웃하거나 새로고침하면 이용 내역이 초기화됩니다.'}</p>
       ${act('logout','로그아웃','textlink')}</div></div></main>`;
  }
  function cardView(){
    return `${banner()}<main class="ticket-stage"><div class="ticket-wrap">
     <div class="ticket-head"><a href="#my" aria-label="마이페이지로 돌아가기">${icon('prev')}</a><h1 tabindex="-1">모바일 멤버십 카드</h1>
     ${command('planInfo','멤버십 정보','card')}</div>
     <div class="ticket-layout"><div class="card-half">
      ${plastic()}
      <div class="pass-details"><span>${esc(activePlan()[0])}</span>${act('showId','회원번호 보기','plain')}</div>
     </div>
     <section class="scan-half" aria-label="QR 회원증">
       <div class="qr-title">Member <i>Pass</i></div>
       <button type="button" class="qr-area" data-action="largeQR" aria-label="QR 코드 확대"><span data-qr></span>${icon('enlarge')}</button>
       ${clock()}
       <p>${convexApi.isConnected ? '현장 인증용 서버 검증 토큰 연동 전입니다.' : '시연용 QR입니다. 실제 인증에는 사용할 수 없습니다.'}</p>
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
    openDialog('회원번호',`<div class="id-block">${logo()}<strong>${esc(activeNumber())}</strong><span>${esc(activeProfile().name)}　·　${esc(activePlan()[0])}</span></div><p>${convexApi.isConnected && currentUser ? '발급된 회원번호입니다.' : '체험 계정에 부여한 예시 번호입니다.'}</p>`,'Membership No.');
  }
  function info(){
    const p=activePlan();
    openDialog('내 멤버십 정보',`
      <div class="id-block">${logo()}<strong>${esc(p[0])}</strong><span>${esc(activeProfile().name)} 회원님　·　${convexApi.isConnected && currentUser ? '정회원 계정' : '체험 계정'}</span></div>
      <dl class="club-meta"><dt>가입일</dt><dd>${esc(activeSince())}</dd><dt>회원번호</dt><dd>${esc(activeNumber())}</dd></dl>
      <h3>플랜 혜택</h3><ul class="plan-points">${p[3].map(x=>'<li>'+esc(x)+'</li>').join('')}</ul>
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
  async function saveOffer(i){
    const had=saved.has(i);
    if(had)saved.delete(i);else saved.add(i);
    if(onlySaved && $('#offers')){
      $('#offers').innerHTML=offerBody();
      if(!dlg.open) $('.collection-head h2').focus({preventScroll:true});
    }
    updateSaved();
    if(convexApi.isConnected && currentUser){
      const res=await convexApi.toggleSavedBenefit(i);
      if(!res.ok||!res.data||!res.data.success){
        if(had)saved.add(i);else saved.delete(i);
        if(onlySaved && $('#offers')) $('#offers').innerHTML=offerBody();
        updateSaved();
        return;
      }
      saved.clear();
      (res.data.items||[]).forEach(idx=>saved.add(Number(idx)));
      if(onlySaved && $('#offers')) $('#offers').innerHTML=offerBody();
      updateSaved();
    }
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
  async function records(i=0){
    const kind=i?'문의':'상담';
    const renderRecords=(list,noteText)=>openDialog('나의 이용 내역',tabs(['상담 내역','1:1 문의'],'records',i)+
      (list.length?list.map(r=>`<div class="my-record"><strong>${esc(r.topic)}</strong><span>${esc(r.meta)}</span>${r.status?`<em class="record-status">${esc(r.status)}</em>`:''}</div>`).join(''):
      `<div class="club-empty">${icon(i?'chat':'document')}<p>아직 ${kind} 내역이 없습니다.</p></div>`)+
      `<div class="actions">${act(i?'inquiry':'consult',i?'문의 작성하기':'상담 신청하기','btn dark')}${act('close','닫기','textlink')}</div>
       <small class="demo">${noteText}</small>`,'My Requests');

    if(convexApi.isConnected && currentUser){
      openDialog('나의 이용 내역',tabs(['상담 내역','1:1 문의'],'records',i)+'<p class="note">내역을 불러오는 중입니다...</p>','My Requests');
      const res=await convexApi.getMyRecords();
      if(!res.ok||!res.data||!res.data.success){
        return renderRecords([],'내역을 불러오지 못했습니다. 로그인 상태를 확인해 주세요.');
      }
      const rows=i
        ? (res.data.inquiries||[]).map(r=>({topic:r.message,meta:formatDate(r.date),status:r.status||'대기중'}))
        : (res.data.consultations||[]).map(r=>({topic:r.interestBenefit,meta:`${r.consultTime||''} · ${formatDate(r.date)}`,status:r.status||'대기중'}));
      return renderRecords(rows,'서버에 저장된 나의 최근 접수 내역입니다.');
    }

    const list=historyList.filter(r=>r.kind===kind).map(r=>({topic:r.topic,meta:`${r.time} · 시연용`,status:r.status||''}));
    return renderRecords(list,'체험 중 선택한 항목만 표시하며, 이름과 연락처는 저장하지 않습니다.');
  }
  function accountSettings(){
    const isLive = convexApi.isConnected && currentUser;
    openDialog('계정 설정',`
      <div class="club-rows">${row('planInfo','멤버십 정보','card')}${row('alert','알림함','bell')}
      ${row('legal:1','개인정보처리방침','document')}${row('share','멤버십 소개 공유','copy')}
      <a href="tel:${contact.tel}" class="club-row">${icon('phone')}<span>고객센터 ${contact.tel}</span>${icon('next')}</a>
      ${isLive?`<a href="./account-deletion.html" class="club-row">${icon('document')}<span>회원탈퇴 (계정 삭제)</span>${icon('next')}</a>`:''}</div>
      <p>${isLive?esc(currentUser.email)+' 계정으로 로그인되어 있습니다.':'체험 계정입니다. 로그아웃하거나 새로고침하면 저장한 혜택과 신청 내역이 사라집니다.'}</p>
      <div class="actions">${act('logout','로그아웃','btn dark')}${isLive?'':act('erase','체험 정보 초기화','textlink')}</div>`,'My Account');
  }
  function badge(){
    $$('.club-util [data-action="alert"]').forEach(el=>el.classList.toggle('unread',notice));
  }
  async function inbox(){
    if(convexApi.isConnected && currentUser){
      const res=await convexApi.getNotifications();
      if(res.ok&&res.data&&res.data.success){
        notificationsCache=res.data.notifications||[];
        notice=notificationsCache.some(n=>!n.isRead);
      }
      badge();
      openDialog('알림함',notificationsCache.length
        ? notificationsCache.map(n=>`<div class="notif-item${n.isRead?'':' unread'}"><strong>${esc(n.title)}</strong><p>${esc(n.body)}</p><small>${esc(formatDate(n.createdAt))}</small></div>`).join('')+
          `<div class="actions">${act('checkLast','내역 확인','btn dark')}${notice?act('read','모두 읽음','textlink'):''}</div>`
        : '<div class="club-empty">'+icon('bell')+'<p>새로운 알림이 없습니다.</p></div>','Notifications');
      return;
    }
    badge();
    const last=historyList[0];
    openDialog('알림함',notice&&last?`<h3>새 ${esc(last.kind)} 내역이 있습니다.</h3>
     <p>${esc(last.topic)} · ${esc(last.time)}</p><div class="actions">${act('checkLast','내역 확인','btn dark')}${act('read','모두 읽음','textlink')}</div>`:
     '<div class="club-empty">'+icon('bell')+'<p>새로운 알림이 없습니다.</p></div>','Notifications');
  }
  function submitted(kind,topic,time,refId=''){
    badge();
    afterLogin='my';
    const isLive=convexApi.isConnected;
    const refText=refId?`<p class="note">접수 번호: ${esc(String(refId).slice(-8).toUpperCase())}</p>`:'';
    openDialog(isLive?kind+' 접수 완료':kind+' 신청 미리보기',`<h3>${esc(topic)}</h3><p>${esc(time)}</p>${refText}<p>${isLive?'정상적으로 접수되었습니다. 담당 매니저가 확인 후 안내해 드립니다.':'체험 내역에 추가했습니다. 실제 접수나 담당자 전송은 이루어지지 않습니다.'}</p><div class="actions">${act('close','확인','btn dark')}${profile?act('checkLast','내역 확인','textlink'):act('auth','MY 멤버십','textlink')}</div>`,'Stay On Lounge');
  }
  function access(join=false,destination='my'){
    if(profile)return go(destination);
    afterLogin=destination;
    if(convexApi.isConnected){
      const formHtml = join
        ? `<form class="auth-form" data-mode="register" autocomplete="off">
            <div class="auth-grid">
              <label>이름<input name="name" required maxlength="60" placeholder="홍길동" autocomplete="off"></label>
              <label>연락처<input name="phone" type="tel" inputmode="numeric" required maxlength="13" placeholder="010-0000-0000" autocomplete="off"></label>
            </div>
            <label>이메일<input name="email" type="email" required maxlength="160" placeholder="example@email.com" autocomplete="off"></label>
            <label>비밀번호<input name="password" type="password" required minlength="8" maxlength="128" placeholder="8자 이상 입력" autocomplete="new-password" data-lpignore="true" data-1p-ignore="true"></label>
            <label>비밀번호 확인<input name="passwordConfirm" type="password" required minlength="8" maxlength="128" placeholder="비밀번호를 다시 입력" autocomplete="new-password" data-lpignore="true" data-1p-ignore="true"></label>
            <p class="form-error" role="alert" hidden></p>
            <button type="submit" class="btn dark">회원가입</button>
          </form>
          <div class="actions">${act('auth','이미 계정이 있으신가요? 로그인','textlink')}</div>`
        : `<form class="auth-form" data-mode="login" autocomplete="on">
            <label>이메일<input name="email" type="email" required maxlength="160" placeholder="example@email.com" autocomplete="email"></label>
            <label>비밀번호<input name="password" type="password" required maxlength="128" placeholder="비밀번호를 입력하세요" autocomplete="current-password"></label>
            <p class="form-error" role="alert" hidden></p>
            <button type="submit" class="btn dark">로그인</button>
          </form>
          <div class="actions">${act('join','신규 회원가입','textlink')}</div>`;
      openDialog(join?'멤버십 회원가입':'멤버십 로그인',`
        <div class="entry-art">${photo('member-card','스테이온 라운지 멤버십 카드','',true)}</div>
        ${formHtml}`,'Members Only','access-window');
      return;
    }
    openDialog(join?'멤버십 회원가입':'멤버십 로그인',`
      <div class="entry-art">${photo('member-card','스테이온 라운지 멤버십 카드','',true)}</div>
      <p>${join?'체험 회원으로 가입 후 이용할 수 있는 서비스를 살펴보세요.':'체험 계정으로 모바일 회원증과 회원 전용 혜택을 살펴보세요.'} 실제 회원 정보는 필요하지 않습니다.</p>
      ${join?'<details><summary>가입 항목 확인하기</summary><p>가입 시 이름, 이메일, 비밀번호, 연락처, 주소를 등록합니다.</p></details>':''}
      <div class="actions">${act('signin',join?'체험 회원으로 시작하기':'체험 계정으로 로그인','btn dark')}${act(join?'auth':'join',join?'로그인':'회원가입','textlink')}</div>`,'Members Only','access-window');
  }
  async function hydrateMemberData(){
    if(!convexApi.isConnected || !currentUser) return;
    const [savedRes, notifRes] = await Promise.all([
      convexApi.getSavedBenefits(),
      convexApi.getNotifications()
    ]);
    if(savedRes.ok && savedRes.data && savedRes.data.success){
      saved.clear();
      (savedRes.data.items||[]).forEach(idx=>saved.add(Number(idx)));
      updateSaved();
      if(onlySaved && $('#offers')) $('#offers').innerHTML=offerBody();
    }
    if(notifRes.ok && notifRes.data && notifRes.data.success){
      notificationsCache=notifRes.data.notifications||[];
      notice=notificationsCache.some(n=>!n.isRead);
      badge();
    }
  }
  function identity(on){
    profile=on;
    document.body.classList.toggle('is-member',Boolean(on));
    document.body.classList.toggle('is-guest',!on);
    const displayName = activeProfile().name;
    $('.login-label').textContent=on?'MY 멤버십':'로그인';
    $('.member-login').textContent=on?'마이페이지':'멤버십 로그인';
    $('.member-join').hidden=on;
    $('.member h2').textContent=on?displayName+' 회원님, 반갑습니다.':'프리미엄 회원 전용 서비스';
    $('.member p').textContent=on?'모바일 회원증과 저장한 혜택, 상담 내역을 확인하세요.':'로그인하면 나의 멤버십과 맞춤 상담 내역을 확인할 수 있습니다.';
    $('.tools .account').setAttribute('aria-label',on?'마이페이지':'로그인');
  }
  function session(on){
    if(on){
      identity(true);
      return go(afterLogin);
    }
    if(convexApi.isConnected && convexApi.getToken()){
      convexApi.logout().catch(()=>{});
      convexApi.clearToken();
    }
    currentUser=null;
    notificationsCache=[];
    identity(false);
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
    if(!profile){
      const lockedLink=e.target.closest('a[href="#why"],a[href="#scenarios"],a[href="#plans"],a[href="#compare"],a[href="#apply"],a[href="#trust"]');
      if(lockedLink){
        e.preventDefault();
        if(dlg.open)dlg.close();
        access(false,lockedLink.getAttribute('href').slice(1));
        return;
      }
      if(e.target.closest('#protectedContentWrapper')){
        e.preventDefault();
        e.stopPropagation();
        access(false,'why');
      }
    }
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
  const formatPhone = (raw) => {
    const d = String(raw || '').replace(/[^0-9]/g, '').slice(0, 11);
    if (!d) return '';
    if (d.startsWith('02')) {
      if (d.length <= 2) return d;
      if (d.length <= 5) return `${d.slice(0, 2)}-${d.slice(2)}`;
      if (d.length <= 9) return `${d.slice(0, 2)}-${d.slice(2, 5)}-${d.slice(5)}`;
      return `${d.slice(0, 2)}-${d.slice(2, 6)}-${d.slice(6, 10)}`;
    }
    if (/^(15|16|18)/.test(d)) {
      if (d.length <= 4) return d;
      return `${d.slice(0, 4)}-${d.slice(4, 8)}`;
    }
    if (d.length <= 3) return d;
    if (d.length <= 7) return `${d.slice(0, 3)}-${d.slice(3)}`;
    if (d.length === 10) return `${d.slice(0, 3)}-${d.slice(3, 6)}-${d.slice(6)}`;
    return `${d.slice(0, 3)}-${d.slice(3, 7)}-${d.slice(7)}`;
  };
  document.addEventListener('input', e => {
    const el = e.target;
    if (el && el.matches && el.matches('input[type="tel"][name="phone"]')) {
      const formatted = formatPhone(el.value);
      if (el.value !== formatted) el.value = formatted;
    }
  });
  document.addEventListener('submit', async e => {
    if (!e.target.matches('.auth-form')) return;
    e.preventDefault();
    const f = e.target;
    const mode = f.dataset.mode;
    const errEl = $('.form-error', f);
    const btn = $('button[type="submit"]', f);
    const orig = btn ? btn.textContent : '';
    const showErr = (m) => { if (errEl) { errEl.textContent = m; errEl.hidden = !m; } };
    showErr('');
    if (mode === 'register') {
      const pw = f.elements.namedItem('password').value;
      const pwConfirmEl = f.elements.namedItem('passwordConfirm');
      if (pw !== (pwConfirmEl ? pwConfirmEl.value : '')) {
        showErr('비밀번호와 비밀번호 확인이 일치하지 않습니다.');
        if (pwConfirmEl) pwConfirmEl.focus();
        return;
      }
    }
    if (btn) { btn.disabled = true; btn.textContent = '처리 중...'; }

    const res = mode === 'register'
      ? await convexApi.register({
          name: f.elements.namedItem('name').value.trim(),
          phone: formatPhone(f.elements.namedItem('phone').value),
          email: f.elements.namedItem('email').value.trim(),
          password: f.elements.namedItem('password').value,
        })
      : await convexApi.login(
          f.elements.namedItem('email').value.trim(),
          f.elements.namedItem('password').value,
        );

    if (btn) { btn.disabled = false; btn.textContent = orig; }
    if (!res.ok || !res.data || !res.data.success || !res.data.sessionToken) {
      showErr((res.data && res.data.message) || '로그인에 실패했습니다. 정보를 다시 확인해 주세요.');
      return;
    }
    convexApi.setToken(res.data.sessionToken);
    currentUser = res.data.user;
    identity(true);
    await hydrateMemberData();
    go(afterLogin);
  });
  Object.assign(actions,{newQR:renew, largeQR, showId,planInfo:info, accountSettings, listAll:()=>filter(false),listSaved:()=>filter(true),saveOffer,offer,records,checkLast,launchCard,share:shareInfo,
    read:async ()=>{
      if(convexApi.isConnected && currentUser){
        await convexApi.markAllNotificationsRead();
        notificationsCache=notificationsCache.map(n=>({...n,isRead:true}));
      }
      notice=false;badge();inbox();
    },
    join:()=>access(true,dlg.open&&dlg.classList.contains('access-window')?afterLogin:'my'),
    auth:()=>access(false,dlg.open&&dlg.classList.contains('access-window')?afterLogin:'my'),
    unlock:()=>access(false,'why'),
    unlockJoin:()=>access(true,'why'),
    menu:()=>{
      menu();
      $('.menu-list',dlg).insertAdjacentHTML('afterbegin',act('launchCard',icon('card')+'모바일 회원증','plain menu-card'));
    }});
  $('.dock [data-action="auth"]').innerHTML=icon('card')+'회원증';
  $('.dock [data-action="auth"]').dataset.action='launchCard';
  // Ensure guest state is reflected immediately on startup.
  identity(false);
  // Restore existing verified Convex session on load if present.
  if(convexApi.isConnected && convexApi.getToken()){
    convexApi.getMe().then(async res=>{
      if(res.ok && res.data && res.data.success && res.data.user){
        currentUser=res.data.user;
        identity(true);
        await hydrateMemberData();
        if(['#my','#card'].includes(location.hash)) route();
      }
    }).catch(()=>{});
  }
  // The isolated mobile design board uses fixed, fictitious data. No live accounts are loaded.
  if(!convexApi.isConnected && isPreview && window.self!==window.top)identity(true);
  route();
  return {access,session,show,inbox,submitted,share:shareInfo};
})();
