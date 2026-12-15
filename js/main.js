/* 메인 배너 슬라이드
   - 옆으로 밀리며 넘어감 (0.35초)
   - 5초마다 자동으로 넘어감, 마우스를 올리거나 Tab으로 들어오면 멈춤
   - "움직임 줄이기"를 켠 사람에게는 자동 넘김 없음 */
(function () {
  var banner = document.querySelector('.banner');
  if (!banner) return;
  var track = banner.querySelector('.banner-track');
  var slides = banner.querySelectorAll('.slide');
  var dots = banner.querySelectorAll('.dot');
  var prev = banner.querySelector('.prev');
  var next = banner.querySelector('.next');
  var total = slides.length;
  var current = 0;
  var timer = null;
  var DELAY = 5000;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  var hovering = false;
  var focused = false;

  function show(i) {
    current = (i + total) % total;
    track.style.transform = 'translateX(' + (-100 * current) + '%)';
    banner.setAttribute('data-current', String(current));
    slides.forEach(function (s, n) {
      var on = n === current;
      s.setAttribute('aria-hidden', on ? 'false' : 'true');
    });
    dots.forEach(function (d, n) {
      if (n === current) d.setAttribute('aria-current', 'true');
      else d.removeAttribute('aria-current');
    });
  }

  function stop() { if (timer) { clearInterval(timer); timer = null; } }
  function start() {
    stop();
    if (reduce.matches || hovering || focused || document.hidden) return;
    timer = setInterval(function () { show(current + 1); }, DELAY);
  }

  prev.addEventListener('click', function () { show(current - 1); });
  next.addEventListener('click', function () { show(current + 1); });
  dots.forEach(function (d, n) {
    d.addEventListener('click', function () { show(n); });
  });

  // 왼쪽·오른쪽 화살표 키
  banner.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowLeft') { show(current - 1); }
    if (e.key === 'ArrowRight') { show(current + 1); }
  });

  banner.addEventListener('mouseenter', function () { hovering = true; stop(); });
  banner.addEventListener('mouseleave', function () { hovering = false; start(); });
  banner.addEventListener('focusin', function () { focused = true; stop(); });
  banner.addEventListener('focusout', function (e) {
    if (!banner.contains(e.relatedTarget)) { focused = false; start(); }
  });
  document.addEventListener('visibilitychange', start);
  if (reduce.addEventListener) reduce.addEventListener('change', start);

  show(0);
  start();
})();
