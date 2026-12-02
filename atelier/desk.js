(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const icon = (name, size = 18) => window.CognifyArt.icon(name, size);
  const accountKey = 'cognify.round1.v1', oldKey = 'clevimo.studio.v1', deskKey = 'clevimo.desk.v1';
  function read(key) {
    try { return JSON.parse(localStorage.getItem(key)) || {}; } catch { return {}; }
  }
  function write(key, value) {
    try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* The current visit still works. */ }
  }
  const account = read(accountKey), old = read(oldKey);
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const plan = account.confirmedLearning || account.learning || {goal:'旅行时能用英语和人打招呼', minutes:15, purpose:'travel'};
  const state = Object.assign({
    name: account.user?.name || old.nickname || '小知', birthday:old.birthday || '', avatar:'learner',
    gender:account.user?.gender || old.look?.gender || 'female', season:old.season || 'auto',
    weather:old.reduceMotion !== true, arc:true, star:true, dates:old.studiedDay ? [old.studiedDay] : [],
    priorCredit:old.firstStudy && !old.studiedDay ? 1 : 0,
    cups:Math.min(25, 18 + (Number(old.claims) || 0) + (account.claimed ? 1 : 0)), claimedOn:old.claimDay || ''
  }, read(deskKey));
  if (new URLSearchParams(location.search).has('from') && account.user) {
    state.name = account.user.name || state.name;
    state.gender = account.user.gender || state.gender;
  }
  if (!['male','female'].includes(state.gender)) state.gender = 'female';
  if (!Array.isArray(state.dates)) state.dates = [];
  const persist = () => write(deskKey, state);
  const day = () => new Date().toLocaleDateString('sv-SE');
  const count = () => new Set(state.dates).size + (state.priorCredit ? 1 : 0);
  const sceneNames = {auto:'随日期', spring:'春', summer:'夏', autumn:'秋', winter:'冬'};
  const seasonSymbols = {spring:'✿',summer:'☀',autumn:'❧',winter:'❄'};
  const lessonSets = {
    travel:{title:'旅途中的问候', words:[
      ['Welcome',['再见','欢迎','请问'],1,'刚走进旅馆，店员微笑着对你说的第一句话。'],
      ['Ticket',['车票','行李','车站'],0,'乘车前，在售票窗口买一张。'],
      ['Thank you',['对不起','没关系','谢谢你'],2,'有人帮你指路时，可以这样回应。']]},
    daily:{title:'初次见面的问候',words:[
      ['Hello',['你好','晚安','请坐'],0,'第一次见面，先打声招呼。'],
      ['Name',['朋友','名字','城市'],1,'介绍自己时，可以说“My … is”。'],
      ['Goodbye',['早上好','欢迎','再见'],2,'分别时向对方挥挥手。']]},
    work:{title:'办公室里的英语',words:[
      ['Meeting',['收件箱','会议','便条'],1,'同事们约在一起讨论工作。'],
      ['Email',['邮件','表格','桌面'],0,'在电脑上写好，再点击发送。'],
      ['Schedule',['签名','文件','日程'],2,'把本周要做的事按时间排好。']]}
  };
  const lessonSet = Object.hasOwn(lessonSets,plan.purpose) ? lessonSets[plan.purpose] : lessonSets.travel;
  let exercise = null, faceTimer, chatTimer, blinkTimer, shownSeason;
  const frames = new Map(), fxTimers = new Map();
  function setFace(face) {
    const src = 'atelier/characters/' + state.gender + '-' + face + '.webp';
    $('sprite').src = src;
    $('actor').dataset.face = face;
  }
  function loadPartner() {
    clearTimeout(faceTimer);
    for (const face of ['idle','blink','smile','surprise']) {
      const src = 'atelier/characters/' + state.gender + '-' + face + '.webp';
      if (!frames.has(src)) { const image = new Image(); image.src = src; frames.set(src, image); }
    }
    setFace('idle');
  }
  function react(face, duration = 1300) {
    clearTimeout(faceTimer); setFace(face);
    faceTimer = setTimeout(() => setFace('idle'), duration);
  }
  function blink() {
    clearTimeout(blinkTimer);
    blinkTimer = setTimeout(() => {
      if (!document.hidden && !reduced.matches && $('actor').dataset.face === 'idle') react('blink', 155);
      blink();
    }, 3900 + Math.random() * 1800);
  }
  function stopFx(id) {
    clearTimeout(fxTimers.get(id)); $(id).classList.remove('playing');
  }
  function flash(id) {
    stopFx(id);
    if (!(id === 'arc' ? state.arc : state.star)) return;
    void $(id).offsetWidth;
    $(id).classList.add('playing');
    fxTimers.set(id, setTimeout(() => stopFx(id), reduced.matches ? 720 : 1250));
  }
  function say(text) {
    clearTimeout(chatTimer); $('bubble').textContent = text; $('bubble').hidden = false;
    chatTimer = setTimeout(() => { $('bubble').hidden = true; }, 3000);
  }
  function hint() {
    const text = exercise && !exercise.done ? lessonSet.words[exercise.index][3] : lessonSet.words[0][3];
    react('surprise'); flash('hand-star'); say(exercise && !exercise.done ? '想到一个线索！' : lessonSet.words[0][0]+'！'+text);
    if (exercise && !exercise.done) $('feedback').textContent = text;
  }
  function autoSeason() {
    const m = new Date().getMonth();
    return m === 11 || m < 2 ? 'winter' : m < 5 ? 'spring' : m < 8 ? 'summer' : 'autumn';
  }
  function renderWindow() {
    const season = state.season !== 'auto' && Object.hasOwn(sceneNames,state.season) ? state.season : autoSeason();
    if (season !== shownSeason) {
      $('landscape').parentElement.style.backgroundImage = 'url("atelier/seasons/' + season + '-thumb.webp")';
      $('landscape').src = 'atelier/seasons/' + season + '.png';
      $('landscape').alt = sceneNames[season] + '日的山谷与石桥';
      shownSeason = season;
    }
    $('season-text').textContent = sceneNames[season] + '日窗景';
    document.querySelector('.season-flower').textContent = seasonSymbols[season];
    const air = $('weather-air'); air.className = season; air.replaceChildren();
    if (!state.weather || reduced.matches) return;
    const n = season === 'summer' ? 2 : season === 'winter' ? 18 : 9;
    for (let i = 0; i < n; i++) {
      const p = document.createElement('i');
      p.style.cssText = '--x:' + ((i*29+13)%99) + '%;--size:' + (3+(i%4)) + 'px;--speed:' + (season==='summer'?32+i*9:4.9+i%4) + 's;--phase:-' + (i*1.73+2.4) + 's;--drift:' + (10+(i%4)*9) + 'px;--top:' + (12+i*18) + '%';
      air.append(p);
    }
  }
  function refreshHeading() {
    $('today-date').textContent = new Date().toLocaleDateString('zh-CN',{month:'long',day:'numeric',weekday:'long'});
    $('hello').textContent = '你好，' + state.name;
    const earned = [1,3,7].filter(mark => count() >= mark).length;
    $('badge-count').textContent = '已收集 ' + earned + ' / 3 枚';
  }
  function book(opener) {
    window.ClevimoBook.open({
      name:state.name, birthday:state.birthday, avatar:state.avatar, goal:plan.goal, minutes:Number(plan.minutes) || 15, studyCount:count(),
      onSave(profile) {
        Object.assign(state,profile); persist(); refreshHeading();
        if (account.user) { account.user.name = profile.name; write(accountKey,account); }
      }
    },opener);
  }
  function renderLesson() {
    const panel = $('lesson');
    $('spread').classList.toggle('is-practicing', Boolean(exercise));
    if (!exercise) {
      const done = state.dates.includes(day());
      panel.innerHTML = '<div class="sub">'+icon('book')+'今日学习</div><h3>'+lessonSet.title+'</h3><p></p><div class="lesson-meta"><span>'+icon('clock')+'每日目标 '+(Number(plan.minutes)||15)+' 分钟</span><span>'+icon('book')+'本次 3 个词</span></div><button class="btn-main" data-do="start">'+(done?'再复习一次':'开始学习')+icon('arrow')+'</button>';
      panel.querySelector('p').textContent = plan.goal;
      return;
    }
    if (exercise.done) {
      panel.innerHTML = '<div class="sub">'+icon('check')+'练习完成</div><h3 tabindex="-1">三个词，都记住了。</h3><p>今天的学习已记进手账。</p><button class="btn-main" data-do="journal">翻开学习手账 '+icon('book')+'</button><button class="text-btn" data-do="exit">回到书桌</button>';
      return;
    }
    const [word,answers] = lessonSet.words[exercise.index];
    panel.innerHTML = '<div class="quiz-head"><span class="sub">词义练习 · '+(exercise.index+1)+' / 3</span><button class="text-btn" data-do="exit">收起练习</button></div><div class="word" tabindex="-1" lang="en">'+word+'</div><p>这个词是什么意思？</p><div class="opts">'+answers.map((answer,i)=>'<button data-answer="'+i+'">'+answer+'</button>').join('')+'</div><p class="feedback" id="feedback" role="status"></p><div class="practice-tools"><button class="text-btn" data-do="hint">'+icon('spark',15)+' 给点提示</button><button class="btn-main" data-do="next" hidden>'+(exercise.index===2?'完成学习':'下一个词')+icon('arrow',16)+'</button></div>';
  }
  function handleLesson(e) {
    const b = e.target.closest('button'); if (!b) return;
    if (b.hasAttribute('data-answer') && exercise && !exercise.answered) {
      const ok = Number(b.dataset.answer) === lessonSet.words[exercise.index][2];
      b.disabled = true; b.classList.add(ok?'correct':'missed');
      $('feedback').textContent = ok ? '答对了！' : '再想一想，也可以请伙伴给个提示。';
      if (ok) {
        exercise.answered = true; react('smile'); flash('hand-star');
        $('lesson').querySelectorAll('[data-answer]').forEach(el=>{el.disabled=true;});
        $('lesson').querySelector('[data-do=next]').hidden=false;
        $('lesson').querySelector('[data-do=next]').focus({preventScroll:true});
      }
      return;
    }
    switch (b.dataset.do) {
      case 'start': exercise={index:0,answered:false}; renderLesson();
        if (innerWidth<740) window.scrollTo(0,0);
        $('lesson').querySelector('.word').focus({preventScroll:true}); break;
      case 'hint': hint(); break;
      case 'next':
        if (!exercise || !exercise.answered || exercise.done) break;
        if (exercise.index < 2) {
          exercise.index++; exercise.answered=false; renderLesson(); $('lesson').querySelector('.word').focus({preventScroll:true});
        } else {
          exercise.done=true;
          if (!state.dates.includes(day())) {state.dates.push(day()); persist();}
          refreshHeading(); renderLesson(); react('smile',1900); flash('arc'); say('一起向前了一小步！');
          $('lesson').querySelector('h3').focus({preventScroll:true});
        } break;
      case 'exit': exercise=null; renderLesson(); $('lesson').querySelector('[data-do=start]').focus({preventScroll:true}); break;
      case 'journal': book(b); break;
    }
  }
  function controls() {
    document.querySelectorAll('[data-season]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.season===state.season)));
    document.querySelectorAll('[data-gender]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.gender===state.gender)));
    $('weather-motion').checked = state.weather; $('arc-on').checked = state.arc; $('star-on').checked = state.star;
  }
  function launch() {
    const direct = new URLSearchParams(location.search).get('view') === 'lobby';
    if (!direct && !(account.signedIn && account.completed)) { location.replace('onboarding.html'); return; }
    $('launch').hidden=true; $('world').hidden=false;
    refreshHeading(); renderWindow(); loadPartner(); blink(); renderLesson(); persist();
  }
  document.querySelectorAll('[data-icon]').forEach(tag=>{tag.innerHTML=icon(tag.dataset.icon);});
  for (const id of ['book-spot','header-book','collection']) $(id).onclick = e=>book(e.currentTarget);
  $('actor').onclick = hint;
  $('room-study').onclick = () => $('lesson').querySelector('[data-do=start]')?.click();
  $('lesson').addEventListener('click',handleLesson);
  $('season-choices').innerHTML = Object.entries(sceneNames).map(([key,val])=>'<button type="button" data-season="'+key+'">'+(key==='auto'?icon('calendar'):'<img loading="lazy" alt="" src="atelier/seasons/'+key+'-thumb.webp">')+'<span>'+val+'</span></button>').join('');
  for (const id of ['settings','weather-tag']) $(id).onclick = ()=>{controls(); $('options').showModal();};
  $('options').addEventListener('click',e=>{
    const b = e.target.closest('button');
    if (b?.dataset.season) {state.season=b.dataset.season; renderWindow(); controls(); persist();}
    if (b?.dataset.gender) {state.gender=b.dataset.gender; loadPartner(); controls(); persist();
      if (account.user) {account.user.gender=state.gender; write(accountKey,account);}
    }
  });
  for (const [id,key] of [['weather-motion','weather'],['arc-on','arc'],['star-on','star']]) $(id).onchange = e=>{
    state[key]=e.target.checked; persist();
    if (key==='weather') renderWindow(); else if (!state[key]) stopFx(key==='arc'?'arc':'hand-star');
  };
  $('coffee-spot').onclick = ()=>{
    renderCup(); $('cup-panel').showModal();
  };
  function renderCup() {
    $('cup-count').textContent=state.cups+' / 24';
    const claimed=state.claimedOn===day();
    $('claim-cup').disabled=claimed||state.cups>=25;
    $('claim-cup').textContent=claimed?'今天已领取':state.cups>=25?'咖啡已满':'领取签到咖啡';
  }
  $('claim-cup').onclick=()=>{
    if (state.claimedOn!==day() && state.cups<25) { state.cups++; state.claimedOn=day(); persist(); renderCup(); }
  };
  $('leave-account').onclick=()=>{account.signedIn=false;write(accountKey,account);location.replace('onboarding.html');};
  if (reduced.addEventListener) reduced.addEventListener('change',()=>{if (!$('world').hidden) renderWindow();});
  document.addEventListener('visibilitychange',()=>{if (!document.hidden && !$('world').hidden) {refreshHeading();renderWindow();if(!exercise) renderLesson();}});
  const direct = new URLSearchParams(location.search).get('view')==='lobby';
  if (direct || reduced.matches) launch();
  else {
    $('launch').hidden=false; const timer=setTimeout(launch,1050);
    $('skip-launch').onclick=()=>{clearTimeout(timer);launch();};
  }
})();
