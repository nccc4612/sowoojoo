/* 예약하기 페이지
   - 지점 선택(PC 왼쪽 버튼 / 모바일 선택 칸)으로 시간표 바꾸기
   - 날짜를 고르고 시간을 누르면 2단계(정보 입력)로
   - 2단계: 고른 내용 요약, 인원에 따라 테마 가격 표시, 할인을 고르면 '할인 미적용 가격' 표시, '이전으로'는 1단계로
   - 3단계(결제)·4단계(완료) 화면은 만들지 않음 */
(function () {
  var BR = { ingye: '인계점', gallery: '인계갤러리점' };
  // 이용 요금 (기획서 4-5): 테마 길이별 2~5인 가격
  var FEE = { 60: [44000, 63000, 80000, 100000], 70: [48000, 69000, 88000, 110000], 75: [50000, 72000, 92000, 115000] };
  var DAYS = ['일', '월', '화', '수', '목', '금', '토'];

  var book = document.getElementById('book');
  var step1 = document.getElementById('step1');
  var step2 = document.getElementById('step2');
  var steps = document.querySelectorAll('.steps li');
  var picks = document.querySelectorAll('.bpick');
  var select = document.getElementById('branch-select');
  var lists = document.querySelectorAll('.tlist');
  var date = document.getElementById('date');
  var dateBox = date.closest('.datebox');
  var dateText = dateBox.querySelector('.date-text');
  var datePh = dateText.innerHTML;
  var dateMsg = document.getElementById('date-msg');
  var people = document.getElementById('f-people');
  var price = document.getElementById('f-price');
  var state = { branch: 'ingye', theme: '', min: 0, time: '' };

  /* 오늘 이전 날짜는 고를 수 없게 (오늘 날짜는 이 컴퓨터 기준) */
  function ymd(d) { return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
  date.min = ymd(new Date());

  function dateLabel(v) {
    var p = v.split('-');
    var d = new Date(+p[0], +p[1] - 1, +p[2]);
    return v + ' (' + DAYS[d.getDay()] + ')';
  }

  /* ---------- 지점 ---------- */
  function setBranch(b) {
    state.branch = b;
    picks.forEach(function (p) { p.setAttribute('aria-pressed', p.dataset.branch === b ? 'true' : 'false'); });
    select.value = b;
    lists.forEach(function (l) { l.hidden = l.dataset.branch !== b; });
    clearTime();
    showStep(1);
  }
  picks.forEach(function (p) { p.addEventListener('click', function () { setBranch(p.dataset.branch); }); });
  select.addEventListener('change', function () { setBranch(select.value); });

  /* ---------- 날짜 ---------- */
  date.addEventListener('change', function () {
    if (date.value) {
      dateText.textContent = dateLabel(date.value);
      dateBox.classList.add('has-value');
      dateMsg.hidden = true;
    } else {
      dateText.innerHTML = datePh;
      dateBox.classList.remove('has-value');
    }
  });
  // 키보드로 날짜 칸에 와서 Enter · Space를 누르면 달력 열기 (되는 브라우저에서만)
  date.addEventListener('keydown', function (e) {
    if ((e.key === 'Enter' || e.key === ' ') && date.showPicker) {
      try { e.preventDefault(); date.showPicker(); } catch (err) { /* 열 수 없으면 직접 입력 */ }
    }
  });

  /* ---------- 시간 ---------- */
  function clearTime() {
    document.querySelectorAll('.tm[aria-pressed]').forEach(function (t) { t.setAttribute('aria-pressed', 'false'); });
  }
  document.querySelectorAll('.tm[data-time]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      if (!date.value) {                       // 날짜를 먼저 고르게
        dateMsg.hidden = false;
        date.focus({ preventScroll: true });
        dateBox.scrollIntoView({ block: 'center', behavior: 'smooth' });
        return;
      }
      clearTime();
      btn.setAttribute('aria-pressed', 'true');
      var row = btn.closest('.trow');
      state.theme = row.dataset.theme;
      state.min = +row.dataset.min;
      state.time = btn.dataset.time;
      // 고른 모습을 잠깐 보여 준 뒤 2단계로
      setTimeout(function () { showStep(2); }, 300);
    });
  });

  /* ---------- 단계 ---------- */
  function showStep(n) {
    steps.forEach(function (li) {
      if (+li.dataset.step === n) li.setAttribute('aria-current', 'step');
      else li.removeAttribute('aria-current');
    });
    step1.hidden = n !== 1;
    step2.hidden = n !== 2;
    if (n === 2) {
      document.getElementById('s-branch').textContent = BR[state.branch];
      document.getElementById('s-theme').textContent = state.theme;
      document.getElementById('s-date').textContent = dateLabel(date.value);
      document.getElementById('s-time').textContent = state.time;
      updatePrice();
      book.scrollIntoView({ block: 'start' });
      document.getElementById('f-name').focus({ preventScroll: true });
    }
  }

  function updatePrice() {
    var list = FEE[state.min];
    var n = +people.value;
    price.textContent = list ? list[n - 2].toLocaleString('ko-KR') + '원' : '';
  }
  people.addEventListener('change', updatePrice);

  // 할인을 고르면 가격 옆에 '할인 미적용 가격' 표시 (할인 금액은 계산하지 않음)
  var sale = document.getElementById('f-sale');
  var noSale = document.getElementById('no-sale');
  sale.addEventListener('change', function () { noSale.hidden = !sale.value; });

  document.getElementById('back').addEventListener('click', function () {
    showStep(1);
    var sel = document.querySelector('.tm[aria-pressed="true"]');
    if (sel) { sel.scrollIntoView({ block: 'center' }); sel.focus({ preventScroll: true }); }
  });

  // 실제 결제·예약 기능은 작업 범위 밖: 보내지 않음
  step2.addEventListener('submit', function (e) { e.preventDefault(); });

  setBranch('ingye');
})();
