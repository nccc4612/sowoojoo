/* 소우주 공통 스크립트: 모바일 햄버거 메뉴 */
(function () {
  var ham = document.querySelector('.ham');
  var menu = document.getElementById('mmenu');
  if (!ham || !menu) return;
  var closeBtn = menu.querySelector('.mmenu-close');
  var others = [document.querySelector('.header'), document.querySelector('main'), document.querySelector('.footer')];

  function setInert(on) {
    others.forEach(function (el) {
      if (!el) return;
      if (on) el.setAttribute('inert', ''); else el.removeAttribute('inert');
    });
  }

  function openMenu() {
    menu.classList.add('is-open');
    ham.setAttribute('aria-expanded', 'true');
    document.body.classList.add('menu-open');
    setInert(true);
    closeBtn.focus();
  }

  function closeMenu(returnFocus) {
    if (!menu.classList.contains('is-open')) return;
    menu.classList.remove('is-open');
    ham.setAttribute('aria-expanded', 'false');
    document.body.classList.remove('menu-open');
    setInert(false);
    if (returnFocus) ham.focus();
  }

  ham.addEventListener('click', openMenu);
  closeBtn.addEventListener('click', function () { closeMenu(true); });

  // 메뉴 항목을 누르면 닫힘 (같은 페이지 안 위치 이동도 포함)
  menu.querySelectorAll('.mmenu-nav a').forEach(function (a) {
    a.addEventListener('click', function () { closeMenu(false); });
  });

  // Esc 키로 닫기
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') closeMenu(true);
  });

  // 화면이 넓어져 PC 메뉴가 보이면 모바일 메뉴는 닫음
  var pc = window.matchMedia('(min-width: 1024px)');
  function onWide() { if (pc.matches) closeMenu(false); }
  if (pc.addEventListener) pc.addEventListener('change', onWide); else pc.addListener(onWide);
})();
