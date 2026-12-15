/* 예약확인 및 취소 페이지
   - 실제 조회·취소 기능은 작업 범위 밖
   - '조회하기'를 누르면 조회 결과로 이동, '변경'은 예약하기 1단계로 (링크) */
(function () {
  var form = document.getElementById('lookup');
  var result = document.getElementById('result');
  if (!form) return;
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    result.scrollIntoView({ block: 'start', behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    result.focus({ preventScroll: true });
  });
  // '취소'는 실제로 취소하지 않음 (추가 화면 없음)
  document.querySelectorAll('.js-cancel').forEach(function (b) {
    b.addEventListener('click', function (e) { e.preventDefault(); });
  });
})();
