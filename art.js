/* Original editable vector placeholders for the round-one prototype. */
(function () {
  'use strict';

  const shapes = {
    home: '<path d="m3 10 9-7 9 7v9a2 2 0 0 1-2 2h-4v-7H9v7H5a2 2 0 0 1-2-2z"/>',
    book: '<path d="M12 5c-3-2-6-2-9-1v15c3-1 6-1 9 1 3-2 6-2 9-1V4c-3-1-6-1-9 1z"/><path d="M12 5v15M6 8h3M6 11h3M15 8h3M15 11h3"/>',
    game: '<path d="M8 7h8c3 0 4 2 5 8l.5 3c.3 2-1.7 3-3 1.5L15 16H9l-3.5 3.5C4.2 21 2.2 20 2.5 18l.5-3C4 9 5 7 8 7z"/><path d="M8 10v5M5.5 12.5h5M12 7V4"/><circle cx="16" cy="11" r=".7" fill="currentColor" stroke="none"/><circle cx="18" cy="14" r=".7" fill="currentColor" stroke="none"/>',
    bag: '<path d="M5 8h14l1 13H4L5 8zM8 8V6a4 4 0 0 1 8 0v2"/><path d="M8 11v1M16 11v1"/>',
    user: '<circle cx="12" cy="8" r="4"/><path d="M4 21v-2a8 8 0 0 1 16 0v2"/>',
    coffee: '<path d="M4 8h12v7a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5zM16 9h2a3 3 0 0 1 0 6h-2M2 22h18M7 2v3M11 1v4M15 2v3"/>',
    coin: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="6"/><path d="m12 8-1.3 2.6-2.8.4 2 2-.5 2.8 2.6-1.3 2.6 1.3-.5-2.8 2-2-2.8-.4z"/>',
    settings: '<path d="m10 3-.6 2.3-2 .9L5.2 5.5 3 9.3l1.7 1.6v2.2L3 14.7l2.2 3.8 2.2-.7 2 .9L10 21h4l.6-2.3 2-.9 2.2.7 2.2-3.8-1.7-1.6v-2.2L21 9.3l-2.2-3.8-2.2.7-2-.9L14 3z"/><circle cx="12" cy="12" r="3"/>',
    back: '<path d="m14 5-7 7 7 7"/>',
    check: '<path d="m5 12 4 4L19 6"/>',
    close: '<path d="m6 6 12 12M18 6 6 18"/>',
    chevron: '<path d="m9 5 7 7-7 7"/>',
    arrow: '<path d="M4 12h16m-6-6 6 6-6 6"/>',
    star: '<path d="m12 3 2.8 5.6 6.2.9-4.5 4.4 1.1 6.1-5.6-2.9L6.4 20l1.1-6.1L3 9.5l6.2-.9z"/>',
    shirt: '<path d="m8 3-6 4 3 5 3-2v11h8V10l3 2 3-5-6-4a4 4 0 0 1-8 0z"/>',
    spark: '<path d="m12 2 2.5 7.5L22 12l-7.5 2.5L12 22l-2.5-7.5L2 12l7.5-2.5zM20 2v4M18 4h4"/>',
    play: '<path d="m9 5 11 7-11 7z"/>',
    volume: '<path d="M11 4 5 9H2v6h3l6 5zM15 8a6 6 0 0 1 0 8M18 5a10 10 0 0 1 0 14"/>',
    mail: '<rect x="3" y="5" width="18" height="14" rx="3"/><path d="m4 7 8 6 8-6"/>',
    lock: '<rect x="5" y="10" width="14" height="11" rx="3"/><path d="M8 10V7a4 4 0 0 1 8 0v3M12 14v3"/>',
    eye: '<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
    calendar: '<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M7 3v4M17 3v4M3 10h18M7 14h2M12 14h2M7 17h2M12 17h2"/>',
    trophy: '<path d="M7 3h10v5a5 5 0 0 1-10 0zM7 5H3v3a4 4 0 0 0 5 4M17 5h4v3a4 4 0 0 1-5 4M12 13v5M8 21h8M9 18h6v3"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    logout: '<path d="M10 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h5M10 12h11m-4-4 4 4-4 4"/>',
    help: '<circle cx="12" cy="12" r="9"/><path d="M9.1 8a3 3 0 0 1 5.8 1c0 2-3 2-3 4M12 17h.01"/>',
    edit: '<path d="m15 5 4 4M4 20l1-5L17 3a2.8 2.8 0 0 1 4 4L9 19zM4 20h6"/>',
    refresh: '<path d="M20 10a8 8 0 0 0-14-4L3 9m0-6v6h6M4 14a8 8 0 0 0 14 4l3-3m0 6v-6h-6"/>',
    map: '<path d="m3 5 6-2 6 2 6-2v16l-6 2-6-2-6 2zM9 3v16M15 5v16"/>',
    heart: '<path d="M20.8 4.8a5.5 5.5 0 0 0-7.8 0L12 5.9l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8L12 21l8.8-8.4a5.5 5.5 0 0 0 0-7.8z"/>'
  };

  function icon(name, size) {
    const n = Number(size);
    const s = Number.isFinite(n) ? Math.max(12, Math.min(96, n)) : 24;
    return '<svg class="icon" width="' + s + '" height="' + s + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">' + (shapes[name] || shapes.spark) + '</svg>';
  }

  function avatar(gender, variant) {
    const female = gender !== 'male';
    const hoodie = female ? '#DCDDFB' : '#CBE2F5';
    const sleeve = female ? '#C8CBF0' : '#B6D4ED';
    const accent = female ? '#7778CF' : '#4B87BA';
    const hairBack = female
      ? '<path d="M84 91c-6-48 14-67 45-67 36 0 53 23 48 65l7 71c-15 14-27 14-35 3H106c-8 12-23 10-34 1z" fill="#36445D"/><path d="M85 101c-8 30-7 43-1 57M172 100c6 27 9 42 1 58" fill="none" stroke="#52617A" stroke-width="3"/>'
      : '<path d="M86 94c-7-20-7-41 7-57 7-11 18-12 31-14 19-5 36 3 45 17 11 12 10 32 5 54z" fill="#34445A"/>';
    const hairFront = female
      ? '<path d="M88 75c-3-29 15-44 41-44 28 0 45 18 43 45-20-1-33-13-42-24-7 15-20 23-42 23z" fill="#36445D"/><path d="M96 61c13-1 23-8 30-18M142 43c8 13 16 20 25 23" fill="none" stroke="#52617A" stroke-width="3" stroke-linecap="round"/><path d="M89 67c-7 11-6 33 1 43l7-31M169 67c8 12 7 32 1 43l-7-31" fill="#36445D"/>'
      : '<path d="M87 70c-3-15 3-26 12-32l-1-10 12 4 7-14 10 10c19-4 35 6 42 23l2 22c-16-3-27-12-34-20-9 14-26 21-50 17z" fill="#34445A"/><path d="M105 48c14 1 22-6 28-12M148 41c7 7 12 12 18 14" fill="none" stroke="#52617A" stroke-width="3" stroke-linecap="round"/>';
    return '<svg class="cg-avatar cg-avatar--' + (variant === 'bust' ? 'bust' : 'full') + '" viewBox="0 0 260 340" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="' + (female ? '女' : '男') + '生占位虚拟形象" data-label="占位虚拟形象">'
      + '<ellipse cx="131" cy="322" rx="61" ry="8" fill="#7284A4" opacity=".13"/>'
      + hairBack
      + '<path d="M100 222h58l-4 79h-23l-3-48-4 48h-24z" fill="#516785"/>'
      + '<path d="m104 226 1 68M150 227l-3 67M129 228v27" fill="none" stroke="#3F5471" stroke-width="3" stroke-linecap="round"/>'
      + '<path d="M98 294h26v20c-12 8-24 8-36 4-3-5-1-9 6-12z" fill="#F9FCFF" stroke="#566B89" stroke-width="2"/>'
      + '<path d="M132 294h23l5 12c8 3 12 8 8 12-13 5-25 4-36-2z" fill="#F9FCFF" stroke="#566B89" stroke-width="2"/>'
      + '<path d="M91 314h31M135 314h29M105 302h12M141 302h10" fill="none" stroke="' + accent + '" stroke-width="3" stroke-linecap="round"/>'
      + '<path d="M94 143c-12 6-19 16-24 35l-9 43 19 6 20-49z" fill="' + sleeve + '"/>'
      + '<path d="M161 143c13 6 20 16 24 34l10 43-20 7-19-50z" fill="' + sleeve + '"/>'
      + '<path d="m62 216-3 14c-2 9 2 17 9 17 8 0 12-5 13-13l1-12zM176 222l2 13c1 9 5 14 12 12s9-8 6-17l-3-14z" fill="#F4D4BD"/>'
      + '<path d="m73 235 3-11M186 235l-3-11" fill="none" stroke="#D6AC92" stroke-width="2" stroke-linecap="round"/>'
      + '<path d="M104 134h49c14 4 20 18 20 36l-9 61c-21 9-48 9-72 0l-8-61c0-18 7-31 20-36z" fill="' + hoodie + '"/>'
      + '<path d="M99 145c-3-17 8-29 30-29s34 12 31 29l-19 16h-24z" fill="' + sleeve + '"/>'
      + '<path d="M116 112h26v26c-7 9-19 9-26 0z" fill="#F4D4BD"/>'
      + '<path d="M109 143c5 8 12 12 20 13 9-1 16-5 21-13" fill="none" stroke="' + accent + '" stroke-width="2" stroke-linecap="round"/>'
      + '<path d="M119 156v23M140 156v23" fill="none" stroke="#F9FAFF" stroke-width="3" stroke-linecap="round"/>'
      + '<path d="m109 201-8 13c16 6 38 6 55 0l-8-13z" fill="' + sleeve + '"/>'
      + '<path d="M96 228c19 6 45 6 65 0" fill="none" stroke="' + accent + '" stroke-width="2" opacity=".4"/>'
      + '<circle cx="129" cy="184" r="9" fill="#F6F8FF" opacity=".9"/><path d="m125 184 3 3 5-6" fill="none" stroke="' + accent + '" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>'
      + '<ellipse cx="87" cy="89" rx="8" ry="11" fill="#F4D4BD"/><ellipse cx="171" cy="89" rx="8" ry="11" fill="#F4D4BD"/>'
      + '<path d="M90 72c0-28 17-38 39-38s39 11 39 38v20c0 24-18 42-39 42S90 116 90 92z" fill="#F8DDC6"/>'
      + '<path d="M103 85c3-2 7-2 10 0M145 85c3-2 7-2 10 0" fill="none" stroke="#45536B" stroke-width="2.5" stroke-linecap="round"/>'
      + '<ellipse cx="109" cy="94" rx="3" ry="4.5" fill="#35445C"/><ellipse cx="150" cy="94" rx="3" ry="4.5" fill="#35445C"/>'
      + '<circle cx="110" cy="92.5" r="1" fill="#FFFFFF"/><circle cx="151" cy="92.5" r="1" fill="#FFFFFF"/>'
      + '<ellipse cx="104" cy="105" rx="7" ry="3" fill="#EFBEB4" opacity=".65"/><ellipse cx="155" cy="105" rx="7" ry="3" fill="#EFBEB4" opacity=".65"/>'
      + '<path d="m128 98-2 6h4M121 113c5 5 12 5 17 0" fill="none" stroke="#BC8E7E" stroke-width="2" stroke-linecap="round"/>'
      + hairFront
      + (female ? '<path d="m163 76 3-8 3 8 8 3-8 3-3 8-3-8-8-3z" fill="#F0CB69" stroke="#FFF5D1" stroke-width="1.5"/>' : '')
      + '</svg>';
  }

  function room() {
    return '<svg class="cg-room" viewBox="0 0 360 340" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">'
      + '<rect width="360" height="340" rx="30" fill="#EDF4FB"/>'
      + '<path d="M0 269h360v71H0z" fill="#E0EAF4"/>'
      + '<path d="M0 269h360M30 302h300M85 269l-15 71M275 269l15 71" fill="none" stroke="#D3E0EE" stroke-width="1.5"/>'
      + '<rect x="33" y="40" width="89" height="120" rx="38" fill="#D8E9F8"/>'
      + '<path d="M77 43v114M36 99h83" fill="none" stroke="#F8FBFE" stroke-width="6"/>'
      + '<circle cx="94" cy="71" r="12" fill="#F6D992"/>'
      + '<path d="M38 135c14-15 26-5 39-18 15-14 25-2 42-9v49H38z" fill="#C5DFEC"/>'
      + '<path d="M27 163h101" stroke="#CBDDEB" stroke-width="5" stroke-linecap="round"/>'
      + '<rect x="257" y="63" width="66" height="9" rx="3" fill="#BBCFE2"/>'
      + '<rect x="264" y="34" width="9" height="29" rx="2" fill="#A3B9D5"/>'
      + '<rect x="275" y="27" width="12" height="36" rx="2" fill="#BFC4EA"/>'
      + '<rect x="289" y="36" width="9" height="27" rx="2" fill="#E8C986"/>'
      + '<path d="m302 37 8-2 7 27-8 2z" fill="#A9D0C9"/>'
      + '<path d="M269 72v7M313 72v7" stroke="#AFC4DA" stroke-width="3"/>'
      + '<rect x="251" y="126" width="78" height="8" rx="3" fill="#BBCFE2"/>'
      + '<rect x="258" y="108" width="29" height="18" rx="3" fill="#D7D5F0"/>'
      + '<path d="M298 125v-23M298 114c-12-2-13-11-10-16 9 2 12 8 10 16M298 108c11-1 15-7 12-13-9 0-13 6-12 13" fill="#9EBFB4"/>'
      + '<path d="M290 120h17l-3 7h-11z" fill="#D7C3AA"/>'
      + '<path d="M46 269v-25M46 255c-18-2-23-16-18-26 17 2 21 12 18 26M47 248c20-4 26-19 17-29-14 4-21 15-17 29M45 237c-11-9-12-22-4-28 11 7 14 19 4 28" fill="#9FBEB0"/>'
      + '<path d="M28 263h36l-5 23H33z" fill="#D6C8B7"/>'
      + '<rect x="275" y="203" width="44" height="65" rx="8" fill="#CFDDEB"/>'
      + '<rect x="281" y="210" width="32" height="20" rx="4" fill="#E9F0F7"/>'
      + '<path d="M291 219h12M282 242h30M282 257h30" stroke="#B4C8DC" stroke-width="2" stroke-linecap="round"/>'
      + '<ellipse cx="181" cy="294" rx="90" ry="16" fill="#D1DDEB"/>'
      + '<path d="m204 35 2 6 6 2-6 2-2 6-2-6-6-2 6-2z" fill="#E8CA80" opacity=".8"/>'
      + '<circle cx="228" cy="90" r="3" fill="#BCCDE7"/>'
      + '</svg>';
  }

  window.CognifyArt = { icon: icon, avatar: avatar, room: room };
})();
