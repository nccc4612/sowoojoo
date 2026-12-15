/* 테마 페이지
   - 지점·장르 탭으로 카드 고르기 (카드는 흐렸다 또렷하게 0.25초)
   - 주소 뒤 #all · #ingye · #gallery 로 지점 탭 바로 열기 (화면은 맨 위에서 시작, 탭에 테두리 안 생김)
   - PC: '상세보기'를 누르면 줄거리 상자가 아래에서 올라옴 (✕ 또는 Esc로 닫기)
   - 모바일: 포스터를 누르면 카드가 뒤집히고, '상세보기'를 누르면 '이야기' 상자가 펼쳐짐 */
(function () {
  var list = document.getElementById('cards');
  if (!list) return;
  var cards = Array.prototype.slice.call(list.querySelectorAll('.tc'));
  var empty = list.querySelector('.empty');
  var story = document.getElementById('story');
  var storyText = story.querySelector('.story-text');
  var mobile = window.matchMedia('(max-width: 767px)');
  var state = { branch: 'all', genre: 'all' };
  var BRANCHES = ['all', 'ingye', 'gallery'];

  /* ---------- 탭 ---------- */
  function select(group, value, focus) {
    var tabs = document.querySelectorAll('.tab[data-' + group + ']');
    tabs.forEach(function (t) {
      var on = t.getAttribute('data-' + group) === value;
      t.setAttribute('aria-selected', on ? 'true' : 'false');
      t.tabIndex = on ? 0 : -1;
      if (on && focus) t.focus();
    });
    state[group] = value;
    filter();
  }

  function filter() {
    closeAll();
    var shown = 0;
    cards.forEach(function (c) {
      var ok = (state.branch === 'all' || c.dataset.branch === state.branch) &&
               (state.genre === 'all' || c.dataset.genre === state.genre);
      c.hidden = !ok;
      c.classList.remove('is-in');
      if (ok) {
        shown++;
        void c.offsetWidth;            // 애니메이션 다시 시작
        c.classList.add('is-in');
      }
    });
    empty.hidden = shown !== 0;
  }

  document.querySelectorAll('.tabs').forEach(function (bar) {
    var tabs = Array.prototype.slice.call(bar.querySelectorAll('.tab'));
    var group = tabs[0].hasAttribute('data-branch') ? 'branch' : 'genre';
    tabs.forEach(function (t, i) {
      t.addEventListener('click', function () {
        var v = t.getAttribute('data-' + group);
        select(group, v, false);
        if (group === 'branch' && history.replaceState) history.replaceState(null, '', '#' + v);
      });
      // 키보드: ← → 로 탭 사이 이동
      t.addEventListener('keydown', function (e) {
        var n = null;
        if (e.key === 'ArrowRight') n = tabs[(i + 1) % tabs.length];
        if (e.key === 'ArrowLeft') n = tabs[(i - 1 + tabs.length) % tabs.length];
        if (e.key === 'Home') n = tabs[0];
        if (e.key === 'End') n = tabs[tabs.length - 1];
        if (n) { e.preventDefault(); n.click(); n.focus(); }
      });
    });
  });

  function fromHash() {
    var h = location.hash.replace('#', '');
    if (BRANCHES.indexOf(h) > -1) select('branch', h, false);
  }
  // 같은 페이지에서 메뉴로 지점을 고르면: 탭만 바꾸고 화면은 맨 위로
  window.addEventListener('hashchange', function () { fromHash(); window.scrollTo(0, 0); });

  /* ---------- PC: 줄거리 상자 ---------- */
  function openPlot(card, btn) {
    closeAll();
    card.classList.add('is-plot');
    btn.setAttribute('aria-expanded', 'true');
    card.querySelector('.js-plot-close').focus({ preventScroll: true });   // 포스터가 밀려 올라가지 않게
  }
  function closePlot(card, returnFocus) {
    if (!card.classList.contains('is-plot')) return;
    card.classList.remove('is-plot');
    var btn = card.querySelector('.js-plot');
    btn.setAttribute('aria-expanded', 'false');
    if (returnFocus) btn.focus();
  }

  /* ---------- 모바일: 카드 뒤집기 + 이야기 상자 ---------- */
  function setFace(card, flipped) {
    var front = card.querySelector('.tc-flip');
    var back = card.querySelector('.tc-back');
    card.classList.toggle('is-flip', flipped);
    front.setAttribute('aria-expanded', flipped ? 'true' : 'false');
    if (flipped) { back.removeAttribute('inert'); front.setAttribute('tabindex', '-1'); }
    else { back.setAttribute('inert', ''); front.removeAttribute('tabindex'); }
  }
  function flip(card) {
    closeAll(card);
    setFace(card, true);
    card.querySelector('.js-story').focus();
  }
  function unflip(card, returnFocus) {
    if (!card.classList.contains('is-flip')) return;
    closeStory();
    setFace(card, false);
    if (returnFocus) card.querySelector('.tc-flip').focus();
  }

  function openStory(card, btn) {
    storyText.innerHTML = card.querySelector('.plot').innerHTML;
    var head = storyText.querySelector('.plot-head');
    if (head) head.remove();
    // 고른 카드가 있는 줄 바로 아래에 넣기
    var visible = cards.filter(function (c) { return !c.hidden; });
    var i = visible.indexOf(card);
    var last = visible[Math.min(i + (i % 2 === 0 ? 1 : 0), visible.length - 1)];
    last.after(story);
    story.hidden = false;
    story.dataset.owner = card.id;
    btn.setAttribute('aria-expanded', 'true');
    story.querySelector('.js-story-close').focus();
  }
  function closeStory(returnFocus) {
    if (story.hidden) return;
    var owner = document.getElementById(story.dataset.owner);
    story.hidden = true;
    if (owner) {
      var b = owner.querySelector('.js-story');
      b.setAttribute('aria-expanded', 'false');
      if (returnFocus) b.focus();
    }
  }

  function closeAll(except) {
    cards.forEach(function (c) {
      closePlot(c, false);
      if (c !== except) unflip(c, false);
    });
    closeStory(false);
  }

  cards.forEach(function (card) {
    setFace(card, false);
    card.querySelector('.js-plot').addEventListener('click', function () {
      if (card.classList.contains('is-plot')) closePlot(card, true);
      else openPlot(card, this);
    });
    card.querySelector('.js-plot-close').addEventListener('click', function () { closePlot(card, true); });
    card.querySelector('.tc-flip').addEventListener('click', function () { flip(card); });
    card.querySelector('.js-story').addEventListener('click', function () {
      if (!story.hidden && story.dataset.owner === card.id) closeStory(true);
      else { closeStory(false); openStory(card, this); }
    });
    // 뒷면의 빈 곳을 누르면 앞면으로
    card.querySelector('.tc-back').addEventListener('click', function (e) {
      if (e.target.closest('button, a')) return;
      unflip(card, true);
    });
  });
  story.querySelector('.js-story-close').addEventListener('click', function () { closeStory(true); });

  // Esc: 열린 줄거리 · 이야기 · 뒤집힌 카드를 닫기
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    if (!story.hidden) { closeStory(true); return; }
    cards.forEach(function (c) {
      if (c.classList.contains('is-plot')) closePlot(c, true);
      else if (c.classList.contains('is-flip')) unflip(c, true);
    });
  });

  // 화면 폭이 바뀌면 열린 것을 모두 닫음
  function onResize() { closeAll(); }
  if (mobile.addEventListener) mobile.addEventListener('change', onResize); else mobile.addListener(onResize);

  // 메뉴에서 들어와도 화면은 항상 맨 위에서 시작
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
  if (BRANCHES.indexOf(location.hash.replace('#', '')) > -1) fromHash();
  else filter();
  window.scrollTo(0, 0);
})();
