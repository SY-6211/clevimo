(function () {
  'use strict';
  const STORAGE_KEY = 'cognify.round1.v1';
  const DEFAULT = {
    version: 1, signedIn: false, completed: false, current: 'auth',
    user: { name: '', gender: 'female', email: 'demo@cognify.test' },
    learning: { purpose: 'travel', goal: '能在旅行时完成基本英语交流', level: 'beginner', minutes: 15, days: 5, weeks: 12 },
    introSeen: false, welcomeSeen: false, outfit: 'default', claimed: false, confirmedLearning: null,
    seasonMode: 'auto', season: 'autumn'
  };
  const PURPOSES = { travel: '旅行交流', daily: '日常沟通', work: '工作应用' };
  const LEVELS = { beginner: '从基础开始', basic: '认识一些单词', intermediate: '可以简单交流' };
  let state = load();
  let ui = { screen: state.signedIn ? (state.completed ? 'lobby' : state.current) : 'auth', authTab: 'register', code: '', errors: {}, busy: false, modal: null, storyIndex: 0, structure: false, tab: 'home', lobbyPage: 0, swipeX: null, pointerDrag: null, ignoreClickUntil: 0, draftOutfit: state.outfit };
  let toastTimer;
  let flowTimer;
  let returnFocus;
  let returnAction;
  let userBackup;
  const screen = document.getElementById('screen');
  const modalRoot = document.getElementById('modal-root');
  const icon = (name, size) => window.CognifyArt.icon(name, size || 22);
  const avatar = (gender, variant) => animeSprite(gender || state.user.gender, variant || 'full');
  const esc = (value) => String(value == null ? '' : value).replace(/[&<>"']/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]));

  function load() {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
      if (!saved || saved.version !== 1) return structuredClone(DEFAULT);
      const allowed = ['auth', 'avatar', 'learn', 'plan', 'lobby'];
      const s = { ...structuredClone(DEFAULT), ...saved, user: { ...DEFAULT.user, ...saved.user }, learning: { ...DEFAULT.learning, ...saved.learning } };
      if (!allowed.includes(s.current)) s.current = 'auth';
      if (!['female', 'male'].includes(s.user.gender)) s.user.gender = 'female';
      if (!['auto', 'manual'].includes(s.seasonMode)) s.seasonMode = 'auto';
      if (!['spring', 'summer', 'autumn', 'winter'].includes(s.season)) s.season = 'autumn';
      return s;
    } catch (_) { return structuredClone(DEFAULT); }
  }
  function save() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch (_) { /* Prototype remains usable with storage disabled. */ }
  }
  function activeLearning() { return state.confirmedLearning || state.learning; }
  function schedule(callback, delay) {
    clearTimeout(flowTimer);
    flowTimer = setTimeout(() => { flowTimer = null; callback(); }, delay);
  }
  function navigate(view, focus) {
    clearTimeout(flowTimer);
    ui.screen = view; ui.errors = {}; ui.busy = false;
    if (view !== 'lobby') ui.structure = false;
    if (view !== 'auth') state.current = view;
    save(); render();
    window.scrollTo({ top: 0, behavior: 'instant' });
    if (focus !== false) requestAnimationFrame(() => { const title = screen.querySelector('h1'); if (title) title.focus({ preventScroll: true }); });
  }
  function toast(text) {
    const el = document.getElementById('toast');
    el.textContent = text; el.hidden = false;
    clearTimeout(toastTimer); toastTimer = setTimeout(() => { el.hidden = true; }, 2800);
  }
  function stepHeader(step, back) {
    return `<div class="step-header">${back ? `<button class="back-button icon-button" data-action="back" aria-label="返回上一步">${icon('back')}</button>` : '<span></span>'}<div class="step-copy"><span class="step-label">初次见面 · ${step} / 4</span><div class="step-dots" aria-label="第 ${step} 步，共四步">${[1, 2, 3, 4].map(n => `<i class="${n === step ? 'active' : n < step ? 'done' : ''}"></i>`).join('')}</div></div><button class="text-button" data-action="help" aria-label="原型说明">${icon('help', 20)}</button></div>`;
  }
  function errorFor(field) { return ui.errors[field] ? `<span id="error-${field}" class="field-error" role="alert">${esc(ui.errors[field])}</span>` : ''; }
  function invalid(field) { return ui.errors[field] ? ` aria-invalid="true" aria-describedby="error-${field}"` : ''; }
  function footer(text) { return `<p class="demo-note">${icon('lock', 15)}${text}</p>`; }
  function dialogue(text) { return `<div class="mini-dialogue"><div class="mini-avatar">${avatar(state.user.gender, 'bust')}</div><p class="dialogue-text">${text}</p></div>`; }

  function authScreen() {
    const register = ui.authTab === 'register';
    return `<section class="screen onboarding auth-screen">
      <div class="auth-hero"><div class="hero-decoration">${icon('spark', 27)}</div><div class="avatar-preview">${avatar('female')}</div><div class="hero-copy"><span class="eyebrow">学习，也是一场有伙伴的冒险</span><h1 class="screen-title" tabindex="-1">每天一点，<br>一起向前。</h1><p class="screen-copy">从一个小目标开始，<br>遇见陪你成长的学习伙伴。</p></div></div>
      <div class="auth-tabs" role="tablist" aria-label="账号入口"><button role="tab" id="register-tab" aria-controls="auth-form" aria-selected="${register}" class="${register ? 'active' : ''}" data-action="auth-register">创建账号</button><button role="tab" id="login-tab" aria-controls="auth-form" aria-selected="${!register}" class="${!register ? 'active' : ''}" data-action="auth-login">已有账号</button></div>
      <form id="auth-form" class="form-stack" novalidate aria-labelledby="${register ? 'register-tab' : 'login-tab'}">
        <label class="field"><span class="field-label">示例邮箱</span><span class="input-with-icon">${icon('mail', 20)}<input id="email" name="email" type="email" inputmode="email" autocomplete="off" value="${esc(state.user.email)}" placeholder="demo@cognify.test"${invalid('email')}></span>${errorFor('email')}</label>
        <div class="field"><span class="field-label"><label for="code">演示验证码</label><button type="button" class="text-button" data-action="fill-code">填入示例</button></span><input id="code" name="code" type="text" inputmode="numeric" autocomplete="off" maxlength="6" value="${esc(ui.code)}" placeholder="请输入 123456"${invalid('code')}>${errorFor('code')}</div>
        <button class="primary-button" type="submit" ${ui.busy ? 'disabled' : ''}>${ui.busy ? '正在进入…' : register ? '创建示例账号，开始旅程' : '登录示例账号'}</button>
      </form>
      <button class="secondary-button demo-enter" data-action="demo-enter">一键体验示例账号</button>
      <div class="auth-benefits"><span>${icon('book', 17)}每日小目标</span><span>${icon('heart', 17)}伙伴陪伴</span><span>${icon('game', 17)}边学边探索</span></div>
      <p class="legal-note">仅演示交互流程，请勿填写真实账号信息。<br>不会发送邮件，也不会创建真实账号。</p>
    </section>`;
  }
  function avatarScreen() {
    return `<section class="screen onboarding">${stepHeader(2, true)}
      <span class="eyebrow">认识你的伙伴</span><h1 class="screen-title" tabindex="-1">这段旅程，<br>想以什么模样开始？</h1><p class="screen-copy">选择喜欢的虚拟形象，之后也能更换。</p>
      <div class="avatar-grid" role="group" aria-label="选择虚拟形象">${['female', 'male'].map(g => `<button type="button" class="avatar-option ${state.user.gender === g ? 'active' : ''}" data-action="gender" data-value="${g}" aria-pressed="${state.user.gender === g}"><div class="avatar-art">${avatar(g)}</div><span class="avatar-option-label">${g === 'female' ? '女角色' : '男角色'}<span class="selection-check">${icon('check', 16)}</span></span></button>`).join('')}</div>
      <p class="art-note">两位伙伴都能穿上同一套制服、探索装和恐龙装。</p>
      <form id="avatar-form" class="form-stack" novalidate><label class="field nickname-card"><span class="field-label">希望我怎么称呼你？</span><input id="nickname" name="nickname" type="text" autocomplete="nickname" maxlength="12" value="${esc(state.user.name)}" placeholder="例如：小知"${invalid('nickname')}><span class="field-hint">1–12 个字，不必使用真实姓名。</span>${errorFor('nickname')}</label>
      <button class="primary-button" type="submit">选好了，继续</button></form>
      ${footer('虚拟形象选择与用户真实性别无关。')}
    </section>`;
  }
  function learningScreen() {
    return `<section class="screen onboarding">${stepHeader(3, true)}
      <span class="eyebrow">先定一个小目标</span><h1 class="screen-title" tabindex="-1">${esc(state.user.name || '小知')}，<br>这次想学到什么？</h1><p class="screen-copy">先从英语开始。未来这里会加入更多科目。</p>
      <form id="learning-form" class="form-stack" novalidate>
        <div class="subject-chip">${icon('book', 19)}英语学习<span>当前开放</span></div>
        <div class="field"><span class="field-label">你最想在哪种场景用到英语？</span><div class="choice-grid" role="group" aria-label="学习场景">${Object.entries(PURPOSES).map(([key, text]) => `<button type="button" class="choice ${state.learning.purpose === key ? 'active' : ''}" data-action="purpose" data-value="${key}" aria-pressed="${state.learning.purpose === key}"><span class="choice-title">${icon(key === 'travel' ? 'map' : key === 'daily' ? 'heart' : 'bag', 20)}${text}</span></button>`).join('')}</div></div>
        <label class="field"><span class="field-label">用一句话描述目标</span><textarea id="goal" name="goal" maxlength="100" rows="2" placeholder="例如：能在旅行时完成基本英语交流"${invalid('goal')}>${esc(state.learning.goal)}</textarea>${errorFor('goal')}</label>
        <div class="field"><span class="field-label">目前的英语程度</span><div class="level-options" role="group" aria-label="英语程度">${Object.entries(LEVELS).map(([key, text]) => `<button type="button" class="option ${state.learning.level === key ? 'active' : ''}" data-action="level" data-value="${key}" aria-pressed="${state.learning.level === key}">${text}${state.learning.level === key ? icon('check', 18) : ''}</button>`).join('')}</div></div>
        <div class="field"><span class="field-label">每天留多少时间？</span><div class="option-row" role="group" aria-label="每日学习时间">${[10, 15, 30].map(n => `<button type="button" class="option ${state.learning.minutes === n ? 'active' : ''}" data-action="minutes" data-value="${n}" aria-pressed="${state.learning.minutes === n}">${n} 分钟</button>`).join('')}</div></div>
        <div class="field"><span class="field-label">每周计划学习几天？</span><div class="option-row" role="group" aria-label="每周学习天数">${[3, 5, 7].map(n => `<button type="button" class="option ${state.learning.days === n ? 'active' : ''}" data-action="days" data-value="${n}" aria-pressed="${state.learning.days === n}">${n} 天</button>`).join('')}</div></div>
        <button class="primary-button" type="submit" ${ui.busy ? 'disabled' : ''}>${ui.busy ? '正在整理示例计划…' : '看看我的学习计划'}</button>
      </form>${footer('当前为模板示例，尚未连接 Agent。')}
    </section>`;
  }
  function planData() {
    const setting = ui.screen === 'lobby' ? activeLearning() : state.learning;
    const minutes = setting.minutes;
    const words = minutes === 10 ? 5 : minutes === 15 ? 8 : 12;
    const first = Math.round(minutes * 0.3), second = Math.round(minutes * 0.3);
    return { words, total: words * setting.days * 12, segments: [first, second, minutes - first - second] };
  }
  function planScreen() {
    const p = planData();
    return `<section class="screen onboarding">${stepHeader(4, true)}
      <span class="eyebrow">一步一步，就会到达</span><h1 class="screen-title" tabindex="-1">这份小计划，<br>从今天开始。</h1><p class="screen-copy">先看看是否适合你，随时可以回去调整。</p>
      <div class="plan-header"><span class="plan-chip">${icon('spark', 16)}12 周示例计划</span><h2>${esc(state.learning.goal)}</h2><p>${esc(PURPOSES[state.learning.purpose])} · ${esc(LEVELS[state.learning.level])}</p></div>
      <div class="summary-card"><div class="summary-row"><span>每天</span><span class="summary-value">${state.learning.minutes}<small> 分钟</small></span></div><div class="summary-row"><span>每周</span><span class="summary-value">${state.learning.days}<small> 天</small></span></div><div class="summary-row"><span>每日新词示例</span><span class="summary-value">${p.words}<small> 个</small></span></div></div>
      <div class="section-heading"><h2>每天的三个小步骤</h2><span>共 ${state.learning.minutes} 分钟</span></div>
      <div class="schedule-list">${[['book', '认识新词', '先认识，再理解'], ['refresh', '复习回想', '把学过的内容记牢'], ['game', '情境应用', '在小挑战里用出来']].map((item, i) => `<div class="schedule-item"><span class="schedule-icon tone-${i}">${icon(item[0])}</span><div class="schedule-copy"><strong>${item[1]}</strong><span>${item[2]}</span></div><span class="schedule-duration">${p.segments[i]} 分钟</span></div>`).join('')}</div>
      <div class="section-heading"><h2>看得见的里程碑</h2><span>按本次设置展示</span></div><div class="milestone-list">${[4, 8, 12].map((week, i) => `<div class="milestone"><span class="milestone-dot">${icon(i === 2 ? 'trophy' : 'check', 15)}</span><div class="milestone-info"><strong>第 ${week} 周</strong><span>累计接触约 ${p.words * state.learning.days * week} 个新词</span></div></div>`).join('')}</div>
      ${dialogue('偶尔忙一点也没关系。之后可以调整计划，继续向前就好。')}
      <div class="screen-footer"><button class="primary-button" data-action="accept-plan" ${ui.busy ? 'disabled' : ''}>${ui.busy ? '正在保存示例设置…' : '接受计划，进入大厅'}</button><button class="text-button" data-action="edit-plan">调整我的设置</button></div>
      ${footer('示例数值用于验证界面，不代表正式学习成效。')}
    </section>`;
  }
  function nav() {
    return `<nav class="bottom-nav" aria-label="主导航">${[['home', 'home', '大厅'], ['learn', 'book', '学习'], ['games', 'game', '游戏'], ['collection', 'bag', '收藏'], ['profile', 'user', '我的']].map(([tab, ico, name]) => `<button class="${ui.tab === tab ? 'active' : ''}" data-action="nav" data-value="${tab}" ${ui.tab === tab ? 'aria-current="page"' : ''}>${icon(ico, 23)}<span class="nav-label">${name}</span></button>`).join('')}</nav>`;
  }
  const SEASONS = {
    spring: { name: '春', title: '春日新绿', hint: '窗外开花，今天也长进一点。' },
    summer: { name: '夏', title: '盛夏晴窗', hint: '把今天的小目标，慢慢变成自己的本领。' },
    autumn: { name: '秋', title: '秋日暖光', hint: '窗外换了颜色，我们也在一点点进步。' },
    winter: { name: '冬', title: '冬日暖室', hint: '外面有些冷，在这里安心学一点。' }
  };
  const LOBBY_PAGES = ['四季大厅', '游戏空间', '收集小站'];
  function seasonForMonth(month) {
    if (month >= 3 && month <= 5) return 'spring';
    if (month >= 6 && month <= 8) return 'summer';
    if (month >= 9 && month <= 11) return 'autumn';
    return 'winter';
  }
  function currentSeason() { return state.seasonMode === 'manual' ? state.season : seasonForMonth(new Date().getMonth() + 1); }
  function animeSprite(gender, variant) {
    const female = gender !== 'male';
    if (document.body.hasAttribute('data-studio')) return `<img class="studio-portrait" src="studio/${female ? 'female' : 'male'}-studio.webp" alt="${female ? '女' : '男'}伙伴">`;
    return `<span class="companion-sprite ${female ? 'is-female' : ''} ${variant === 'bust' ? 'is-bust' : ''}" role="img" aria-label="${female ? '女' : '男'}角色风格小样"><img src="assets/companions.webp" alt="" draggable="false"></span>`;
  }
  function switchLobbyPage(index) {
    const previous = ui.lobbyPage || 0;
    ui.lobbyPage = Math.max(0, Math.min(2, index));
    ui.tab = ui.lobbyPage === 1 ? 'games' : ui.lobbyPage === 2 ? 'collection' : 'home';
    render();
    const track = screen.querySelector('.lobby-pages-track');
    if (previous !== ui.lobbyPage && track && typeof track.animate === 'function' && (!window.matchMedia || !window.matchMedia('(prefers-reduced-motion: reduce)').matches)) {
      track.animate([{ transform: 'translateX(-' + previous * 100 + '%)' }, { transform: 'translateX(-' + ui.lobbyPage * 100 + '%)' }], { duration: 300, easing: 'cubic-bezier(.2,.7,.2,1)' });
    }
  }
  function seasonThumbnails() {
    const selected = currentSeason();
    return Object.entries(SEASONS).map(([key, item]) => `<button class="season-thumb ${key === selected ? 'active' : ''}" data-action="set-season" data-value="${key}" data-season="${key}" aria-pressed="${key === selected}" aria-label="预览${item.name}季窗景"><span class="season-thumb-image" aria-hidden="true"></span><span class="season-thumb-name">${item.title}</span></button>`).join('');
  }
  function destinationPage(type) {
    const isGames = type === 'games';
    return `<div class="destination-panel"><span class="eyebrow">${isGames ? 'PLAY & LEARN' : 'YOUR LITTLE COLLECTION'}</span><h2>${isGames ? '换一种方式，学一点。' : '把喜欢的，慢慢收集。'}</h2><p>${isGames ? '两个游戏共用学习进度。这一轮先安排入口与大厅位置。' : '服装、饰品和鞋子集中在这里；金币与物品均为示例。'}</p>
      ${isGames ? `<button class="destination-card game-card card-violet" data-action="games"><span class="destination-symbol">${icon('game', 32)}</span><span><strong>卡牌战斗</strong><small>单词与句子，化作你的技能。</small><em>内部 UI 后续设计</em></span></button><button class="destination-card game-card card-blue" data-action="games"><span class="destination-symbol">${icon('play', 32)}</span><span><strong>单词跑酷</strong><small>一段小挑战，奔向下一枚奖牌。</small><em>内部 UI 后续设计</em></span></button>`
      : [['draw', 'spark', '惊喜抽取', '遇见新的主题装扮'], ['shop', 'bag', '装扮商店', '挑选喜欢的服装与饰品'], ['inventory', 'shirt', '物品背包', '查看已经拥有的收藏']].map(([action, ico, title, sub]) => `<button class="destination-card" data-action="${action}"><span class="destination-symbol">${icon(ico, 29)}</span><span><strong>${title}</strong><small>${sub}</small></span><span class="destination-more">${icon('chevron', 18)}</span></button>`).join('')}
      <div class="destination-footnote">${icon(isGames ? 'book' : 'heart', 20)}<p>${isGames ? '基础背词和复习，随时都能从下方的「学习」进入。' : '已预留连帽服、连体服等主题服装的空间。具体服装与奖池留到后续制作。'}</p></div></div>`;
  }
  function lobbyScreen() {
    const p = planData(), learning = activeLearning(), season = currentSeason(), mood = SEASONS[season];
    const page = ui.lobbyPage || 0;
    return `<section class="screen lobby lobby-v2" data-season="${season}">
      <header class="lobby-header" data-region="个人入口与资源"><button class="profile-trigger" data-action="profile" aria-label="查看个人主页"><span class="avatar-small">${avatar(state.user.gender, 'bust')}</span><span class="greeting"><span>今天也一起进步</span><strong>${esc(state.user.name || '小知')}</strong></span></button><div class="resource-group"><button class="resource-pill" data-action="coins" aria-label="示例金币 240">${icon('coin', 17)}<span>240</span></button><button class="resource-pill" data-action="energy" aria-label="黑咖啡体力，示例数据">${icon('coffee', 17)}<span>${state.claimed ? 19 : 18}<small>/24</small></span></button></div></header>
      <div class="room-toolbar"><span class="room-title">${icon('home', 17)}四季工作室</span><div><button class="theme-chip" data-action="themes">${icon('calendar', 16)}${mood.name}景 · ${state.seasonMode === 'auto' ? '自动' : '预览'}</button><button class="figure-chip" data-action="characters">${icon('user', 16)}${state.user.gender === 'female' ? '女角色' : '男角色'}</button></div></div>
      <div class="lobby-pages-shell" aria-roledescription="轮播" aria-label="大厅与功能空间" data-carousel>
        <div class="lobby-pages-track" style="transform:translateX(-${page * 100}%)">
          <div class="lobby-page ${page === 0 ? 'active' : ''}" ${page !== 0 ? 'inert aria-hidden="true"' : ''}>
            <div class="lobby-scene-v2" data-region="人物在左中，装扮沿右侧">
              <div class="room-art" aria-hidden="true"></div><div class="room-light" aria-hidden="true"></div>
              <div class="scene-bubble-v2"><span>伙伴 · 固定对白示例</span><p>${ui.structure ? '这里后续连接 Agent 的对白与情绪。' : esc(mood.hint)}</p></div>
              <button class="anime-actor ${state.outfit === 'weekend' ? 'outfit-weekend' : ''}" data-action="companion" aria-label="点击与虚拟人物互动">${avatar(state.user.gender)}</button>
              <div class="room-hotspots"><button class="room-hotspot rack" data-action="wardrobe"><span class="hotspot-symbol">${icon('shirt', 18)}</span><span class="hotspot-name">衣架<small>服装换装</small></span></button><button class="room-hotspot accessories" data-action="accessories"><span class="hotspot-symbol">${icon('star', 18)}</span><span class="hotspot-name">饰品<small>帽子与配饰</small></span></button><button class="room-hotspot shoes" data-action="shoes"><span class="hotspot-symbol">${icon('bag', 18)}</span><span class="hotspot-name">鞋柜<small>鞋履收藏</small></span></button></div>
              <span class="figure-caption">人物与房间为风格小样</span>
            </div>
          </div>
          <div class="lobby-page ${page === 1 ? 'active' : ''}" ${page !== 1 ? 'inert aria-hidden="true"' : ''}>${destinationPage('games')}</div>
          <div class="lobby-page ${page === 2 ? 'active' : ''}" ${page !== 2 ? 'inert aria-hidden="true"' : ''}>${destinationPage('collection')}</div>
        </div>
      </div>
      <div class="room-footer-hint"><button class="room-step-button" data-action="room-prev" aria-label="上一个空间" ${page === 0 ? 'disabled' : ''}>${icon('back', 19)}</button><div class="page-dots" role="group" aria-label="空间切换">${LOBBY_PAGES.map((title, i) => `<button class="${page === i ? 'active' : ''}" data-action="room-page" data-value="${i}" aria-pressed="${page === i}">${title}</button>`).join('')}</div><button class="room-step-button" data-action="room-next" aria-label="下一个空间" ${page === 2 ? 'disabled' : ''}>${icon('chevron', 19)}</button></div>
      <p class="swipe-caption" aria-live="polite">${LOBBY_PAGES[page]} · 左右滑动，或点击栏目切换</p>
      <article class="today-card" data-region="今日学习始终容易找到"><div class="today-top"><div><span class="eyebrow">YOUR LITTLE STEPS</span><h1 class="lobby-title" tabindex="-1">今天，学一点。</h1></div><span class="time-pill">${icon('clock', 16)}${learning.minutes} 分钟</span></div><p class="today-sub">新学 ${p.words} 词 · 复习巩固 · 情境应用</p><div class="progress-label"><span>今日计划</span><span>0 / 3 完成</span></div><div class="progress-track" role="progressbar" aria-label="示例今日进度" aria-valuemin="0" aria-valuemax="3" aria-valuenow="0"><i style="width:0%"></i></div><div class="today-actions"><button class="primary-button" data-action="today">开始今日学习</button><button class="text-button" data-action="floor">今天只学 5 分钟</button></div></article>
      <div class="section-heading"><h2>慢慢收集，也慢慢进步</h2><button class="text-button" data-action="signin">${state.claimed ? '今日已签到' : '今日签到'}</button></div>
      <div class="quick-grid">${[['open-games', 'game', '游戏空间', '卡牌与单词跑酷'], ['open-collection', 'bag', '收集小站', '抽取、商店与背包']].map(([action, ico, title, sub]) => `<button class="quick-action" data-action="${action}"><span class="quick-icon">${icon(ico, 24)}</span><span class="quick-name">${title}</span><span class="quick-desc">${sub}</span></button>`).join('')}</div>
      <section class="season-preview-section"><div class="section-heading"><h2>同一间房，四种季节</h2><button class="text-button" data-action="season-auto">跟随日期</button></div><div class="season-strip">${seasonThumbnails()}</div><p class="design-note">点击缩略图预览。季节只改变窗景和光线，人物与入口保持原位。</p></section>
      <section class="style-board"><div class="section-heading"><h2>伙伴形象方向</h2><button class="text-button" data-action="characters">切换形象</button></div><div class="companion-comparison">${['male', 'female'].map(g => `<button class="companion-style-card ${state.user.gender === g ? 'active' : ''}" data-action="set-character" data-value="${g}" aria-pressed="${state.user.gender === g}"><span class="comparison-figure">${avatar(g)}</span><span>${g === 'male' ? '男角色 · 清爽休闲' : '女角色 · 温柔日常'}</span></button>`).join('')}</div><p class="design-note">原创轻动漫风格小样；正式分层人物、表情与主题服装将在后续制作。</p></section>
      <p class="prototype-notice">${icon('help', 15)}本轮细化大厅与空间切换；账号、奖励和游戏入口仍为示例。</p>
      ${nav()}
    </section>`;
  }

  function render() {
    if (ui.screen === 'lobby' && document.body.hasAttribute('data-studio')) {
      window.location.replace('index.html?view=lobby&from=plan');
      return;
    }
    document.getElementById('app').classList.toggle('structure-mode', ui.structure);
    document.querySelector('[data-action="review-structure"]').setAttribute('aria-pressed', String(ui.structure));
    const views = { auth: authScreen, avatar: avatarScreen, learn: learningScreen, plan: planScreen, lobby: lobbyScreen };
    screen.innerHTML = (views[ui.screen] || authScreen)();
    document.title = `${{ auth: '登录与注册', avatar: '创建虚拟形象', learn: '学习设置', plan: '确认学习计划', lobby: ui.structure ? '大厅结构稿' : '我的大厅' }[ui.screen]} · Clevimo`;
  }
  function openModal(type) {
    returnFocus = document.activeElement;
    const origin = returnFocus && returnFocus.closest ? returnFocus.closest('[data-action]') : null;
    returnAction = origin ? { action: origin.dataset.action, value: origin.dataset.value } : returnAction;
    ui.modal = type; ui.storyIndex = 0; ui.draftOutfit = state.outfit;
    renderModal();
  }
  function closeModal() {
    const closed = ui.modal;
    ui.modal = null; ui.tab = ui.lobbyPage === 1 ? 'games' : ui.lobbyPage === 2 ? 'collection' : 'home';
    modalRoot.innerHTML = '';
    document.body.classList.remove('modal-open');
    if (closed === 'intro') { state.introSeen = true; save(); }
    if (closed === 'welcome') { state.welcomeSeen = true; save(); }
    render();
    const matched = returnAction ? [...document.querySelectorAll('[data-action]')].find(el => el.dataset.action === returnAction.action && el.dataset.value === returnAction.value) : null;
    if (matched) matched.focus({ preventScroll: true });
    else if (returnFocus && returnFocus.isConnected) returnFocus.focus();
    else { const t = screen.querySelector('h1'); if (t) t.focus({ preventScroll: true }); }
    returnAction = null;
  }
  function modalContent() {
    const name = esc(state.user.name || '新朋友');
    const confirmed = activeLearning();
    const modal = ui.modal;
    const note = '<p class="demo-note">这是交互占位，数据仅保存在当前浏览器。</p>';
    if (modal === 'themes') return { title: '四季窗景', body: `<p class="screen-copy">同一间工作室，窗外慢慢换季。点击季节可以预览，也可以让它跟随当地日期。</p><button class="theme-auto ${state.seasonMode === 'auto' ? 'active' : ''}" data-action="season-auto" aria-pressed="${state.seasonMode === 'auto'}">${icon('calendar', 20)}<span><strong>跟随当地日期</strong><small>当前为${SEASONS[seasonForMonth(new Date().getMonth() + 1)].title}</small></span>${state.seasonMode === 'auto' ? icon('check', 20) : ''}</button><div class="theme-picker">${Object.entries(SEASONS).map(([key, item]) => `<button class="theme-option ${state.seasonMode === 'manual' && state.season === key ? 'active' : ''}" data-action="set-season" data-value="${key}" data-season="${key}" aria-pressed="${state.seasonMode === 'manual' && state.season === key}"><span class="theme-preview"></span><strong>${item.title}</strong></button>`).join('')}</div><p class="design-note">本轮按北半球月份规则：3–5月春、6–8月夏、9–11月秋、12–2月冬。窗景是主题美术，不是实时天气。</p>`, footer: '<button class="primary-button" data-action="close-modal">完成</button>' };
    if (modal === 'characters') return { title: '伙伴形象小样', body: `<p class="screen-copy">先确认轻动漫的画风与人物比例。点击形象，即可在大厅预览并保存选择。</p><div class="companion-comparison">${['male', 'female'].map(g => `<button class="companion-style-card ${state.user.gender === g ? 'active' : ''}" data-action="set-character" data-value="${g}" aria-pressed="${state.user.gender === g}"><span class="comparison-figure">${avatar(g)}</span><span>${g === 'male' ? '男角色' : '女角色'}</span></button>`).join('')}</div><p class="design-note">当前是原创风格小样。分层换装、表情和角色动画后续制作；连帽服等主题装扮会在正式人物阶段适配。</p>`, footer: '<button class="primary-button" data-action="close-modal">完成</button>' };
    if (modal === 'intro' || modal === 'welcome') {
      if (modal === 'intro' && document.body.hasAttribute('data-studio')) {
        const last = ui.storyIndex === 1;
        return { title: '窗边来信', body: `<div class="comic-panel ${last ? 'inside' : 'outside'}" style="--window:url('studio/view-${currentSeason()}.webp')">${last ? avatar(state.user.gender) : ''}</div><div class="comic-caption"><small>序章 · ${last ? '2' : '1'} / 2</small><h3>${last ? '「这张书桌，给你留着。」' : '山谷里，有一封给你的信。'}</h3><p>${last ? '伙伴把计划本翻到第一页。“我们先认识一下，再写下你想学的事。”' : '你沿着溪边的石桥走进研习室。窗边那枚金色箭头，正指向一本还没写上名字的手账。'}</p></div>`, footer: `<div class="story-controls"><button class="text-button" data-action="close-modal">跳过序章</button><button class="primary-button" data-action="story-next">${last ? '认识伙伴' : '推开房门'}</button></div>` };
      }
      const stories = modal === 'intro' ? [
        ['你好，新朋友。', '从今天起，我们一起把“想学”变成每天的一小步。'],
        ['先认识一下彼此。', '选择你喜欢的形象，告诉我怎么称呼你。接下来，再定一个属于你的英语小目标。']
      ] : [
        [`欢迎来到大厅，${name}。`, '这里是你的学习基地。今日学习、游戏挑战和装扮收藏，都可以从这里找到。'],
        ['先熟悉一下，再出发。', '点击人物可以互动，点击衣柜可以预览换装。卡牌和跑酷的新手教学会在后续加入。']
      ];
      const story = stories[ui.storyIndex];
      return { title: modal === 'intro' ? '初次见面' : '新的旅程开始了', body: `<div class="story-layout"><div class="story-character">${avatar(state.user.gender)}</div><div class="story-copy"><span class="tag">序章 · ${ui.storyIndex + 1} / 2</span><h3>${story[0]}</h3><p>${story[1]}</p></div></div>`, footer: `<div class="story-controls"><button class="text-button" data-action="close-modal">跳过剧情</button><button class="primary-button" data-action="story-next">${ui.storyIndex === 1 ? '开始体验' : '继续对话'}</button></div>` };
    }
    if (modal === 'profile') return { title: '我的主页', body: `<div class="profile-sheet-head"><span class="profile-big">${avatar(state.user.gender, 'bust')}</span><div><h3>${name}</h3><span class="tag">英语学习旅程刚刚开始</span></div></div><div class="info-list"><div class="info-row"><span>当前形象</span><strong>${state.user.gender === 'female' ? '女角色' : '男角色'} · 占位</strong></div><div class="info-row"><span>学习节奏</span><strong>每天 ${confirmed.minutes} 分钟</strong></div><div class="info-row"><span>生日</span><strong>稍后填写</strong></div></div><div class="achievement-placeholder">${icon('trophy', 35)}<h3>奖牌展示墙</h3><p>完成学习挑战后，在这里展示你的成就。</p><span class="tag">本轮仅预留位置</span></div>${note}`, footer: `<div class="button-row"><button class="secondary-button" data-action="edit-avatar">修改昵称与形象</button><button class="text-button" data-action="logout">退出示例账号</button></div>` };
    if (modal === 'wardrobe') return { title: '衣架 · 装扮预览', body: `<p class="screen-copy">先体验“预览 → 保存 → 回大厅”的操作。当前两款仅展示配色方向，正式分层服装与推衣架动画后续加入。</p><div class="wardrobe-preview ${ui.draftOutfit === 'weekend' ? 'outfit-weekend' : ''}">${avatar(state.user.gender)}</div><div class="option-row"><button class="option ${ui.draftOutfit === 'default' ? 'active' : ''}" data-action="try-outfit" data-value="default" aria-pressed="${ui.draftOutfit === 'default'}">基础原色</button><button class="option ${ui.draftOutfit === 'weekend' ? 'active' : ''}" data-action="try-outfit" data-value="weekend" aria-pressed="${ui.draftOutfit === 'weekend'}">冷调试色</button></div><p class="design-note">恐龙连帽服等主题装扮已纳入后续方向；本轮先确认人物周围的展示与操作空间。</p>${note}`, footer: '<div class="button-row"><button class="secondary-button" data-action="close-modal">取消</button><button class="primary-button" data-action="save-outfit">保存穿搭</button></div>' };
    if (modal === 'games') return { title: '游戏挑战', body: `<p class="screen-copy">学习进度共用，选择你喜欢的挑战方式。<br>本轮先确认入口，游戏内部 UI 暂不设计。</p><div class="feature-placeholder">${icon('game', 34)}<h3>卡牌战斗</h3><p>把单词与句子化作技能卡。</p><span class="tag">教学与内部界面待设计</span></div><div class="feature-placeholder">${icon('play', 34)}<h3>单词跑酷</h3><p>跟着词汇挑战，向下一块奖牌前进。</p><span class="tag">教学与内部界面待设计</span></div>${note}` };
    if (modal === 'learn' || modal === 'today' || modal === 'floor') return { title: modal === 'floor' ? '五分钟轻量学习' : '今日学习', body: `<span class="tag">${modal === 'floor' ? '建议入口 · 仅复习' : '示例学习计划'}</span><h3 class="sheet-goal">${esc(confirmed.goal)}</h3><div class="info-list"><div class="info-row"><span>认识新词</span><strong>${modal === 'floor' ? '今日暂缓' : planData().words + ' 个 · 示例'}</strong></div><div class="info-row"><span>复习巩固</span><strong>${modal === 'floor' ? '5 分钟' : planData().segments[1] + ' 分钟'}</strong></div><div class="info-row"><span>情境应用</span><strong>${modal === 'floor' ? '今日暂缓' : planData().segments[2] + ' 分钟'}</strong></div></div><p class="screen-copy">本轮确认学习入口与计划展示。实际题目、学习记录和调度结果会在接入后端后提供。</p>${note}`, footer: '<button class="secondary-button" data-action="adjust-plan">调整学习设置</button>' };
    if (modal === 'energy' || modal === 'signin') return { title: '黑咖啡 · 挑战体力', body: `<div class="energy-display">${icon('coffee', 44)}<strong>${state.claimed ? 19 : 18}<small>/24</small></strong><span>示例数量</span></div><div class="info-list"><div class="info-row"><span>自然恢复上限</span><strong>24 个</strong></div><div class="info-row"><span>每日签到</span><strong>额外 1 个</strong></div><div class="info-row"><span>签到溢出展示</span><strong>最高 25/24</strong></div></div><p class="screen-copy">用于卡牌与跑酷挑战；基础背词、复习入口始终保留。恢复速度和每局消耗待小组确认。</p>${note}`, footer: `<button class="primary-button" data-action="claim" ${state.claimed ? 'disabled' : ''}>${state.claimed ? '本次演示已领取' : '模拟领取 1 个黑咖啡'}</button>` };
    if (modal === 'collection') return { title: '我的收藏', body: `<p class="screen-copy">抽取、购买与已经拥有的物品，从这里集中进入。</p><div class="collection-links">${[['draw', 'spark', '惊喜抽取'], ['shop', 'bag', '装扮商店'], ['inventory', 'shirt', '物品背包']].map(([action, ico, text]) => `<button class="collection-link" data-action="${action}">${icon(ico)}<span>${text}</span>${icon('chevron', 18)}</button>`).join('')}</div>${note}` };
    if (modal === 'companion') return { title: '伙伴互动', body: `<div class="story-layout"><div class="story-character">${avatar(state.user.gender)}</div><div class="story-copy"><span class="tag">固定对白示例 · Agent 待接入</span><h3>${name}，我们一起慢慢来。</h3><p>今天想先完成学习，还是先熟悉一下大厅？</p></div></div>`, footer: '<div class="button-row"><button class="secondary-button" data-action="close-modal">先逛逛大厅</button><button class="primary-button" data-action="today">看看今日学习</button></div>' };
    if (modal === 'help') return { title: '这一轮可以体验什么', body: '<ul class="info-list help-list"><li>五页流程：登录、创建形象、学习设置、计划确认、大厅。</li><li>大厅的导航、伙伴对白、装扮和功能入口。</li><li>示例穿搭保存、模拟签到和浏览器内进度恢复。</li><li>顶部工具可以重新体验首登，或查看大厅结构标注。</li></ul><p class="screen-copy">人物、对白、账号、学习计划和奖励均为占位示例，不会连接真实服务。名称和 Logo 暂不定稿。</p>' };
    if (modal === 'reset') return { title: '重新开始体验？', body: '<p class="screen-copy">将清除当前浏览器中这版原型的昵称、形象、学习设置和演示进度。不会影响任何真实账号或现有 GitHub 项目。</p>', footer: '<div class="button-row"><button class="secondary-button" data-action="close-modal">保留当前进度</button><button class="primary-button" data-action="confirm-reset">清除并重新开始</button></div>' };
    const extras = {
      accessories: ['饰品柜', '这里将放置帽子、眼镜、发饰等分类。人物动作和饰品素材后续设计。'],
      shoes: ['鞋柜', '这里将展示已拥有的鞋子，支持试穿和保存。当前只确认大厅入口位置。'],
      draw: ['惊喜抽取', '未来这里会展示奖池、金币消耗、抽取动画和结果。当前没有执行抽奖，也没有扣除金币。'],
      shop: ['装扮商店', '未来这里会展示服装、饰品和鞋子，并提供购买确认。当前没有购买行为。'],
      inventory: ['物品背包', '未来这里会分类展示服装、饰品、鞋子和体力补充道具。'],
      coins: ['金币', '240 是用于观察大厅布局的示例余额。真实余额和奖励到账记录会由后端提供。']
    };
    const entry = extras[modal] || ['功能入口', '后续版本继续完善。'];
    return { title: entry[0], body: `<div class="empty-illustration">${icon(modal === 'draw' ? 'spark' : modal === 'coins' ? 'coin' : 'bag', 46)}</div><span class="tag">本轮入口占位</span><p class="screen-copy" style="margin-top:16px">${entry[1]}</p>${note}` };
  }
  function renderModal() {
    if (!ui.modal) return;
    const content = modalContent();
    document.body.classList.add('modal-open');
    modalRoot.innerHTML = `<div class="modal-overlay"><section class="sheet" role="dialog" aria-modal="true" aria-labelledby="sheet-title" tabindex="-1"><header class="sheet-header"><h2 id="sheet-title">${content.title}</h2><button class="sheet-close icon-button" data-action="close-modal" aria-label="关闭">${icon('close')}</button></header><div class="sheet-body">${content.body}</div><footer class="sheet-footer">${content.footer || '<button class="primary-button" data-action="close-modal">回到大厅</button>'}</footer></section></div>`;
    requestAnimationFrame(() => { const sheet = modalRoot.querySelector('.sheet'); if (sheet) sheet.focus(); });
  }
  function demoLobby() {
    clearTimeout(flowTimer);
    state.signedIn = true; state.completed = true; state.introSeen = true; state.welcomeSeen = true;
    if (!state.confirmedLearning) state.confirmedLearning = structuredClone(state.learning);
    if (!state.user.name) state.user.name = '小知';
    ui.tab = 'home'; ui.lobbyPage = 0; save(); navigate('lobby');
  }
  function startFirst() {
    clearTimeout(flowTimer);
    userBackup = null;
    state = structuredClone(DEFAULT); ui.code = ''; ui.authTab = 'register'; ui.modal = null; ui.tab = 'home'; ui.lobbyPage = 0;
    modalRoot.innerHTML = ''; document.body.classList.remove('modal-open'); save(); navigate('auth');
  }
  function runAuth() {
    ui.errors = {};
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(state.user.email.trim())) ui.errors.email = '请输入有效的示例邮箱，例如 demo@cognify.test。';
    if (ui.code !== '123456') ui.errors.code = '本轮演示验证码为 123456，可点击“填入示例”。';
    if (Object.keys(ui.errors).length) { render(); focusError(); return; }
    ui.busy = true; render();
    schedule(() => {
      state.signedIn = true; state.user.email = state.user.email.trim(); save();
      if (state.completed) navigate('lobby');
      else { navigate('avatar'); if (!state.introSeen) openModal('intro'); }
    }, 420);
  }
  function focusError() { requestAnimationFrame(() => { const input = screen.querySelector('[aria-invalid="true"]'); if (input) input.focus(); }); }

  document.addEventListener('input', (event) => {
    const el = event.target;
    if (el.id === 'email') state.user.email = el.value;
    if (el.id === 'code') ui.code = el.value.replace(/\D/g, '').slice(0, 6);
    if (el.id === 'nickname') state.user.name = el.value;
    if (el.id === 'goal') state.learning.goal = el.value;
    if (el.id === 'code') el.value = ui.code;
    if (el.id === 'nickname' || el.id === 'goal') save();
  });
  document.addEventListener('submit', (event) => {
    if (!['auth-form', 'avatar-form', 'learning-form'].includes(event.target.id)) return;
    event.preventDefault();
    if (ui.busy) return;
    if (event.target.id === 'auth-form') { runAuth(); return; }
    if (event.target.id === 'avatar-form') {
      state.user.name = state.user.name.trim(); ui.errors = {};
      if (!state.user.name || [...state.user.name].length > 12) ui.errors.nickname = '请填写 1–12 个字的昵称。';
      if (ui.errors.nickname) { render(); focusError(); return; }
      userBackup = null; navigate(state.completed ? 'lobby' : 'learn'); return;
    }
    state.learning.goal = state.learning.goal.trim(); ui.errors = {};
    if (!state.learning.goal || state.learning.goal.length < 2) { ui.errors.goal = '请用一句话告诉我你想学到什么。'; render(); focusError(); return; }
    ui.busy = true; save(); render();
    schedule(() => navigate('plan'), 650);
  });
  document.addEventListener('click', (event) => {
    if (Date.now() < ui.ignoreClickUntil) return;
    const button = event.target.closest('[data-action]');
    if (!button || button.disabled) return;
    const action = button.dataset.action, value = button.dataset.value;
    if (ui.busy && !action.startsWith('review-')) return;
    if (action.startsWith('review-')) { clearTimeout(flowTimer); ui.busy = false; }
    if (action === 'auth-register' || action === 'auth-login') { ui.authTab = action === 'auth-register' ? 'register' : 'login'; ui.errors = {}; render(); }
    else if (action === 'fill-code') { ui.code = '123456'; ui.errors = {}; render(); const code = document.getElementById('code'); if (code) code.focus(); }
    else if (action === 'demo-enter') { state.user.email = 'demo@cognify.test'; ui.code = '123456'; runAuth(); }
    else if (action === 'gender') { state.user.gender = value; save(); render(); }
    else if (action === 'purpose') {
      const old = { travel: '能在旅行时完成基本英语交流', daily: '能用英语进行简单的日常沟通', work: '能看懂常见工作邮件并简单回复' };
      if (Object.values(old).includes(state.learning.goal) || !state.learning.goal.trim()) state.learning.goal = old[value];
      state.learning.purpose = value; save(); render();
    }
    else if (['level', 'minutes', 'days'].includes(action)) { state.learning[action] = action === 'level' ? value : Number(value); save(); render(); }
    else if (action === 'back') {
      if (ui.screen === 'avatar') { if (userBackup) { state.user = userBackup; userBackup = null; } navigate(state.completed ? 'lobby' : 'auth'); }
      else if (ui.screen === 'learn' && state.completed) { state.learning = structuredClone(activeLearning()); navigate('lobby'); }
      else navigate(ui.screen === 'learn' ? 'avatar' : 'learn');
    }
    else if (action === 'edit-plan') navigate('learn');
    else if (action === 'accept-plan') {
      ui.busy = true; render();
      schedule(() => { state.completed = true; state.confirmedLearning = structuredClone(state.learning); save(); navigate('lobby'); if (!state.welcomeSeen) openModal('welcome'); }, 400);
    }
    else if (action === 'nav') {
      const mapping = { home: null, learn: 'learn', games: 'games', collection: 'collection', profile: 'profile' };
      if (['home', 'games', 'collection'].includes(value)) switchLobbyPage(value === 'games' ? 1 : value === 'collection' ? 2 : 0);
      else { ui.tab = value; render(); if (mapping[value]) { openModal(mapping[value]); returnAction = { action: 'nav', value }; } }
    }
    else if (action === 'room-page' && ['0', '1', '2'].includes(value)) switchLobbyPage(Number(value));
    else if (action === 'room-prev') switchLobbyPage((ui.lobbyPage || 0) - 1);
    else if (action === 'room-next' || action === 'open-games') switchLobbyPage(action === 'open-games' ? 1 : (ui.lobbyPage || 0) + 1);
    else if (action === 'open-collection') switchLobbyPage(2);
    else if (action === 'set-season' && Object.hasOwn(SEASONS, value)) { state.seasonMode = 'manual'; state.season = value; save(); render(); if (ui.modal) renderModal(); toast('正在预览' + SEASONS[value].title); }
    else if (action === 'season-auto') { state.seasonMode = 'auto'; save(); render(); if (ui.modal) renderModal(); toast('已恢复跟随当地日期'); }
    else if (action === 'set-character' && ['male', 'female'].includes(value)) { state.user.gender = value; save(); render(); if (ui.modal) renderModal(); }
    else if (action === 'close-modal') closeModal();
    else if (action === 'story-next') { if (ui.storyIndex < 1) { ui.storyIndex++; renderModal(); } else closeModal(); }
    else if (action === 'claim') { if (!state.claimed) { state.claimed = true; save(); render(); renderModal(); toast('已模拟领取 1 个黑咖啡'); } }
    else if (action === 'try-outfit') { ui.draftOutfit = value; renderModal(); }
    else if (action === 'save-outfit') { state.outfit = ui.draftOutfit; save(); closeModal(); toast('示例穿搭已保存到当前浏览器'); }
    else if (action === 'edit-avatar') { userBackup = structuredClone(state.user); closeModal(); navigate('avatar'); }
    else if (action === 'adjust-plan') { closeModal(); state.learning = structuredClone(activeLearning()); navigate('learn'); }
    else if (action === 'logout') { closeModal(); state.signedIn = false; save(); ui.authTab = 'login'; ui.code = ''; navigate('auth'); }
    else if (action === 'review-first') { if (ui.modal) closeModal(); startFirst(); }
    else if (action === 'review-lobby') { if (ui.modal) closeModal(); demoLobby(); }
    else if (action === 'review-structure') { if (ui.modal) closeModal(); const next = !ui.structure; demoLobby(); ui.structure = next; render(); toast(next ? '已显示大厅区域标注' : '已返回大厅交互预览'); }
    else if (action === 'review-board') { if (ui.modal) closeModal(); demoLobby(); const section = screen.querySelector('.season-preview-section'); if (section && section.scrollIntoView) section.scrollIntoView({ behavior: 'smooth', block: 'start' }); }
    else if (action === 'review-reset') openModal('reset');
    else if (action === 'confirm-reset') { closeModal(); startFirst(); toast('已重置，可以重新体验首次使用'); }
    else if (['themes', 'characters', 'help', 'profile', 'wardrobe', 'games', 'today', 'floor', 'companion', 'energy', 'signin', 'accessories', 'shoes', 'draw', 'shop', 'inventory', 'coins', 'collection'].includes(action)) openModal(action);
  });
  document.addEventListener('keydown', (event) => {
    if (!ui.modal && ui.screen === 'lobby' && ['ArrowLeft', 'ArrowRight'].includes(event.key) && !event.target.closest('input,textarea,select')) { event.preventDefault(); switchLobbyPage((ui.lobbyPage || 0) + (event.key === 'ArrowRight' ? 1 : -1)); return; }
    if (!ui.modal) return;
    if (event.key === 'Escape') { event.preventDefault(); closeModal(); return; }
    if (event.key !== 'Tab') return;
    const sheet = modalRoot.querySelector('.sheet');
    const all = [...sheet.querySelectorAll('button:not([disabled]), input, a[href], textarea, select')];
    if (!all.length) { event.preventDefault(); return; }
    const first = all[0], last = all[all.length - 1], active = document.activeElement;
    if (event.shiftKey && (active === first || active === sheet)) { event.preventDefault(); last.focus(); }
    else if (!event.shiftKey && (active === last || active === sheet)) { event.preventDefault(); first.focus(); }
  });
  // The three spaces can be swiped or selected through labeled controls.
  function commitSwipe(start, end) {
    const deltaX = end.x - start.x, deltaY = end.y - start.y;
    if (Math.abs(deltaX) > 60 && Math.abs(deltaX) > Math.abs(deltaY) * 1.5) {
      ui.ignoreClickUntil = Date.now() + 350;
      switchLobbyPage((ui.lobbyPage || 0) + (deltaX < 0 ? 1 : -1));
      return true;
    }
    return false;
  }
  screen.addEventListener('touchstart', (event) => {
    ui.swipeX = null;
    if (ui.screen !== 'lobby' || ui.modal || !event.target.closest('[data-carousel]')) return;
    ui.swipeX = { x: event.changedTouches[0].clientX, y: event.changedTouches[0].clientY };
  }, { passive: true });
  screen.addEventListener('touchend', (event) => {
    if (!ui.swipeX || ui.screen !== 'lobby' || ui.modal) return;
    const start = ui.swipeX;
    ui.swipeX = null;
    commitSwipe(start, { x: event.changedTouches[0].clientX, y: event.changedTouches[0].clientY });
  }, { passive: true });
  screen.addEventListener('touchcancel', () => { ui.swipeX = null; }, { passive: true });
  screen.addEventListener('pointerdown', (event) => {
    ui.pointerDrag = null;
    if (event.pointerType === 'touch' || ui.screen !== 'lobby' || ui.modal || !event.target.closest('[data-carousel]')) return;
    ui.pointerDrag = { x: event.clientX, y: event.clientY };
  });
  document.addEventListener('pointerup', (event) => {
    if (!ui.pointerDrag || ui.modal || ui.screen !== 'lobby') return;
    const start = ui.pointerDrag; ui.pointerDrag = null;
    commitSwipe(start, { x: event.clientX, y: event.clientY });
  });
  screen.addEventListener('pointercancel', () => { ui.pointerDrag = null; });
  function refreshSeason() { if (ui.screen === 'lobby' && state.seasonMode === 'auto' && !ui.modal) render(); }
  document.addEventListener('visibilitychange', () => { if (!document.hidden) refreshSeason(); });
  if (typeof window.addEventListener === 'function') window.addEventListener('focus', refreshSeason);
  if (typeof window.setInterval === 'function') window.setInterval(refreshSeason, 60000);
  window.CognifyPrototype = {
    getState: () => structuredClone(state),
    showLobby: () => demoLobby(),
    reset: () => startFirst(),
    getSeason: () => currentSeason(),
    getLobbyPage: () => ui.lobbyPage || 0,
    seasonForMonth
  };
  render();
  if (window.location) {
    const params = new URLSearchParams(window.location.search);
    if (params.get('embed') === '1') document.body.classList.add('embed-preview');
    if (params.get('view') === 'lobby') demoLobby();
  }
})();
