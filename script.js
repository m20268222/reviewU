/* ============================================================
   리뷰유 가이드 PPT — 인터랙션 (네비 · 차트 · 인쇄)
   라이트 에디토리얼 Chart.js 테마 (골드/잉크/그레이)
   ============================================================ */
(function () {
  'use strict';
  var INK = '#1A1A1A', SUB = '#5A554C', MUTE = '#9A9486';
  var GOLD = '#B0852F', GOLD_S = '#C9A557', GREY = '#C7BFAE', GREY_D = '#A79E8A';
  var RED = '#B23A36', ORANGE = '#D9802B', BLUE = '#3E6B8C';
  var GRID = 'rgba(26,26,26,0.07)';

  if (window.Chart) {
    Chart.defaults.font.family = "'Pretendard',-apple-system,'Malgun Gothic',sans-serif";
    Chart.defaults.font.size = 15;
    Chart.defaults.font.weight = '600';
    Chart.defaults.color = SUB;
  }

  function barOpts(extra) {
    return Object.assign({
      responsive: true, maintainAspectRatio: false,
      animation: { duration: 1200, easing: 'easeOutQuart' },
      plugins: { legend: { display: false }, tooltip: { enabled: true } },
      scales: {
        x: { grid: { display: false }, ticks: { font: { size: 14 }, color: SUB } },
        y: { grid: { color: GRID }, ticks: { font: { size: 13 }, color: MUTE }, border: { display: false } }
      }
    }, extra || {});
  }

  var CHARTS = {
    // 별점 인플레 분포
    rating: function (cv) {
      return new Chart(cv, {
        type: 'bar',
        data: {
          labels: ['★ １', '★ ２', '★ ３', '★ ４', '★ ５'],
          datasets: [{
            data: [179, 71, 229, 531, 14161],
            backgroundColor: function (c) { var i = c.dataIndex; return i < 2 ? RED : i === 4 ? GOLD : GREY; },
            borderRadius: 5, maxBarThickness: 130
          }]
        },
        options: barOpts()
      });
    },
    // 반복 불만 Top (가로)
    complaint: function (cv) {
      return new Chart(cv, {
        type: 'bar',
        data: {
          labels: ['맛·품질', '배달', '양', '주문·정확성', '서비스·응대', '가격·가성비', '대기·속도', '위생·청결', '매장·환경'],
          datasets: [{
            data: [612, 288, 216, 180, 168, 86, 82, 73, 67],
            backgroundColor: function (c) { return c.dataIndex < 3 ? GOLD : GREY; },
            borderRadius: 5, maxBarThickness: 30
          }]
        },
        options: barOpts({ indexAxis: 'y', scales: {
          x: { grid: { color: GRID }, ticks: { font: { size: 13 }, color: MUTE }, border: { display: false } },
          y: { grid: { display: false }, ticks: { font: { size: 15, weight: '700' }, color: INK } }
        } })
      });
    },
    // 플랫폼 비교 (그룹)
    platform: function (cv) {
      var cats = ['맛·품질', '배달', '양', '주문·정확', '서비스', '대기·속도', '매장환경', '위생'];
      return new Chart(cv, {
        type: 'bar',
        data: {
          labels: cats,
          datasets: [
            { label: '요기요(배달앱)', data: [36, 23, 14, 12.5, 5.5, 3.3, 0.3, 3.5], backgroundColor: ORANGE, borderRadius: 4 },
            { label: '네이버(플레이스)', data: [29, 0.2, 7.4, 4.2, 17.6, 14.5, 11.2, 5.1], backgroundColor: BLUE, borderRadius: 4 }
          ]
        },
        options: barOpts({
          plugins: { legend: { display: true, position: 'top', align: 'end', labels: { boxWidth: 14, font: { size: 14 }, color: SUB, padding: 16 } }, tooltip: { enabled: true } },
          scales: {
            x: { grid: { display: false }, ticks: { font: { size: 12.5 }, color: SUB } },
            y: { grid: { color: GRID }, ticks: { font: { size: 12 }, color: MUTE, callback: function (v) { return v + '%'; } }, border: { display: false } }
          }
        })
      });
    },
    // 주문 결정 영향 요소 (도넛)
    factors: function (cv) {
      return new Chart(cv, {
        type: 'doughnut',
        data: {
          labels: ['리뷰 수·내용', '고객 평점', '메뉴 가격', '최소주문금액', '할인 여부'],
          datasets: [{
            data: [42.6, 18.6, 7.8, 7, 3.9],
            backgroundColor: [GOLD, GOLD_S, GREY_D, GREY, '#E0D8C6'],
            borderColor: '#FAF8F3', borderWidth: 3, hoverOffset: 8
          }]
        },
        options: {
          responsive: true, maintainAspectRatio: false, cutout: '60%',
          animation: { animateRotate: true, duration: 1200 },
          plugins: { legend: { position: 'right', labels: { font: { size: 16 }, padding: 16, color: INK } } }
        }
      });
    }
  };

  var drawn = {};
  function initChart(key, slide) {
    var cv = slide.querySelector('canvas');
    if (!cv || drawn[cv.id] || !window.Chart || !CHARTS[key]) return;
    drawn[cv.id] = CHARTS[key](cv);
  }

  var slides = Array.prototype.slice.call(document.querySelectorAll('.slide'));
  var total = slides.length;
  var presentation = document.querySelector('.presentation');
  var progressEl = document.querySelector('.progress-bar .progress');
  var curEl = document.querySelector('.slide-indicator .current');
  var totEl = document.querySelector('.slide-indicator .total');
  var cur = 0;
  if (totEl) totEl.textContent = String(total).padStart(2, '0');

  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (en) {
      if (en.isIntersecting && en.intersectionRatio >= 0.5) {
        var s = en.target, i = slides.indexOf(s);
        s.classList.add('in-view');
        cur = i;
        if (s.dataset.chart) initChart(s.dataset.chart, s);
        if (s.querySelector('#star-3d') && window.threeScene) window.threeScene.activate();
        if (progressEl) progressEl.style.width = ((i + 1) / total * 100) + '%';
        if (curEl) curEl.textContent = String(i + 1).padStart(2, '0');
      }
    });
  }, { root: presentation, threshold: [0.5] });
  slides.forEach(function (s) { io.observe(s); });

  // 키보드 네비
  function go(i) { i = Math.max(0, Math.min(total - 1, i)); slides[i].scrollIntoView({ behavior: 'smooth' }); }
  window.addEventListener('keydown', function (e) {
    switch (e.key) {
      case 'ArrowDown': case 'ArrowRight': case 'PageDown': case ' ': e.preventDefault(); go(cur + 1); break;
      case 'ArrowUp': case 'ArrowLeft': case 'PageUp': e.preventDefault(); go(cur - 1); break;
      case 'Home': e.preventDefault(); go(0); break;
      case 'End': e.preventDefault(); go(total - 1); break;
    }
  });

  // 인쇄 / Headless 자동 init
  function initAllImmediate() {
    slides.forEach(function (s) { s.classList.add('in-view'); });
    void document.body.offsetHeight; // 강제 리플로우 → 차트 컨테이너 최종 크기 확보 후 init
    slides.forEach(function (s) { if (s.dataset.chart) initChart(s.dataset.chart, s); });
    Object.keys(drawn).forEach(function (id) { try { drawn[id].resize(); } catch (e) {} });
    if (window.threeScene) window.threeScene.activate();
  }
  if (navigator.userAgent.indexOf('HeadlessChrome') !== -1) setTimeout(initAllImmediate, 250);
  window.addEventListener('beforeprint', initAllImmediate);

  // 첫 슬라이드 즉시 in-view
  window.addEventListener('load', function () { if (slides[0]) slides[0].classList.add('in-view'); });
})();
