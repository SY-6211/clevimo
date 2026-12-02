/* The learner's journal is separate from the study companion. */
(() => {
  'use strict';

  const assetBase = new URL('book/', document.currentScript.src);
  const avatarNames = { learner: '山谷旅人', blossom: '春日花影', river: '溪上石桥' };
  const badges = [
    { name: '初次启程', count: 1, image: 'seal' },
    { name: '渐入佳境', count: 3, image: 'seal' },
    { name: '持之以恒', count: 7, image: 'seal' }
  ];
  function art(name) { return new URL(name + '.webp', assetBase).href; }
  function escapeText(value) {
    return String(value ?? '').replace(/[&<>"']/g, char => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    })[char]);
  }
  function realAvatar(value) {
    return Object.hasOwn(avatarNames, value) ? value : 'learner';
  }
  function buttonIcon(kind) {
    const paths = {
      close: '<path d="m14.5 5-7 7 7 7"/>',
      edit: '<path d="m4 20 4.5-1 11-11-3.5-3.5-11 11L4 20zM13.5 7l3.5 3.5"/>'
    };
    return '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round">' + paths[kind] + '</svg>';
  }

  let dialog;
  let entry;
  let trigger;
  let editor;
  const numberFormat = new Intl.NumberFormat('zh-CN');

  function medals() {
    return badges.map((badge, index) => {
      const earned = entry.studyCount >= badge.count;
      const target = '累计学习 ' + badge.count + ' 天';
      return '<li class="cb-medal cb-medal-' + index + (earned ? ' is-earned' : '') + '">' +
        '<img src="' + art(earned ? badge.image : 'locked') + '" alt="' + (earned ? '已获得' : '未解锁') + '">' +
        '<b>' + badge.name + '</b><small>' + target + '</small></li>';
    }).join('');
  }

  function viewPage() {
    const earned = badges.filter(badge => entry.studyCount >= badge.count).length;
    return '<article class="cb-body cb-read">' +
      '<section class="cb-identity" aria-label="用户资料"><div class="cb-portrait"><img src="' +
      art(entry.avatar) + '" alt="用户头像：' + avatarNames[entry.avatar] + '"></div><div class="cb-name"><h3>' +
      escapeText(entry.name) + '</h3><span>英语学习旅程</span></div></section>' +
      '<section class="cb-goal"><h3>学习目标</h3><div class="cb-goal-contents"><p>' +
      escapeText(entry.goal) + '</p><small>每天 <strong>' + numberFormat.format(entry.minutes) + '</strong> 分钟</small></div></section>' +
      '<section class="cb-stamps"><div class="cb-medal-title"><h3>学习徽章</h3><span>' + earned + ' / ' +
      badges.length + '</span></div><ul>' + medals() + '</ul></section></article>';
  }

  function editPage() {
    const avatars = Object.entries(avatarNames).map(([key, name]) => {
      return '<label class="cb-avatar-choice"><input name="avatar" type="radio" value="' + key + '"' +
        (entry.avatar === key ? ' checked' : '') + '><span><img src="' + art(key) + '" alt="">' + name + '</span></label>';
    }).join('');
    return '<form class="cb-body cb-edit" id="cb-edit-form"><fieldset><legend>我的头像</legend><div class="cb-avatars">' +
      avatars + '</div></fieldset><label for="cb-name">昵称</label><input id="cb-name" name="name" maxlength="12" required autocomplete="nickname" value="' +
      escapeText(entry.name) + '"><label for="cb-birthday">生日 <small>选填</small></label>' +
      '<input id="cb-birthday" type="date" name="birthday" autocomplete="bday" value="' + escapeText(entry.birthday) +
      '"><p class="cb-form-error" role="alert"></p><div class="cb-form-actions">' +
      '<button type="button" data-cb="cancel">取消</button><button type="submit">保存</button></div></form>';
  }

  function draw() {
    dialog.innerHTML = '<div class="cb-shell"><div class="cb-paper"><header class="cb-header">' +
      '<button class="cb-back" type="button" data-cb="' + (editor ? 'cancel' : 'close') +
      '" aria-label="' + (editor ? '返回手账' : '合上学习手账') + '">' + buttonIcon('close') + '</button>' +
      '<h2 id="cb-title">' + (editor ? '编辑资料' : '学习手账') + '</h2>' +
      (editor ? '' : '<button class="cb-edit-button" type="button" data-cb="edit">' + buttonIcon('edit') + '编辑</button>') +
      '</header>' + (editor ? editPage() : viewPage()) + '</div><span class="cb-ribbon" aria-hidden="true"></span></div>';
    dialog.scrollTop = 0;
    if (editor) dialog.querySelector('#cb-name').focus({ preventScroll: true });
  }
  function returnToView() {
    editor = false;
    draw();
    dialog.querySelector('[data-cb="edit"]').focus({ preventScroll: true });
  }

  function createDialog() {
    const el = document.createElement('dialog');
    el.id = 'clevimo-book';
    el.setAttribute('aria-labelledby', 'cb-title');
    el.addEventListener('click', event => {
      if (event.target === el) {
        const rect = el.getBoundingClientRect();
        if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) el.close();
        return;
      }
      const action = event.target.closest('[data-cb]')?.dataset.cb;
      if (action === 'close') el.close();
      if (action === 'edit') { editor = true; draw(); }
      if (action === 'cancel') returnToView();
    });
    el.addEventListener('submit', event => {
      if (event.target.id !== 'cb-edit-form') return;
      event.preventDefault();
      const form = event.target;
      const fields = new FormData(form);
      const values = { name: String(fields.get('name') || '').trim(), birthday: fields.get('birthday') || '', avatar: realAvatar(fields.get('avatar')) };
      if (!values.name || [...values.name].length > 12) {
        form.querySelector('.cb-form-error').textContent = '请输入 1 至 12 个字的昵称。';
        form.elements.name.focus();
        return;
      }
      entry.onSave?.(values);
      Object.assign(entry, values);
      returnToView();
    });
    el.addEventListener('cancel', event => { if (editor) { event.preventDefault(); returnToView(); } });
    el.addEventListener('close', () => { if (trigger?.isConnected) trigger.focus({ preventScroll: true }); });
    document.body.append(el);
    return el;
  }

  function open(profile = {}, opener = document.activeElement) {
    dialog ||= createDialog();
    trigger = opener;
    editor = false;
    entry = {
      name: profile.name || '小知', birthday: profile.birthday || '', avatar: realAvatar(profile.avatar),
      goal: profile.goal || '用英语完成一次旅行对话', minutes: Number(profile.minutes) || 15,
      studyCount: Math.max(0, Number(profile.studyCount) || 0), onSave: profile.onSave
    };
    draw();
    if (!dialog.open) dialog.showModal();
    if (opener?.getBoundingClientRect) {
      const origin = opener.getBoundingClientRect();
      dialog.style.setProperty('--cb-dx', (origin.left + origin.width / 2 - dialog.offsetLeft - dialog.offsetWidth / 2) * 0.66 + 'px');
      dialog.style.setProperty('--cb-dy', (origin.top + origin.height / 2 - dialog.offsetTop - dialog.offsetHeight / 2) * 0.66 + 'px');
    }
    dialog.querySelector('[data-cb="close"]').focus({ preventScroll: true });
  }
  window.ClevimoBook = Object.freeze({ open });
})();
