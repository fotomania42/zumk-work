(function () {
  'use strict';
  var root = document.documentElement, $ = function (s) { return document.querySelector(s); };
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  var en = root.lang === 'en';
  function t(ko, enText) { return en ? enText : ko; }

  // 사진 추가: images/에 파일을 넣고 아래 목록에 [이름, 너비, 높이]를 추가하세요.
  var photos = [["hero1", 1920, 2880], ["hero10", 1920, 2879], ["hero11", 1920, 1281], ["hero12", 1920, 2879], ["hero2", 1920, 2879], ["hero3", 1920, 2879], ["hero4", 1920, 1280], ["hero5", 1920, 2879], ["hero6", 1920, 2880], ["hero7", 1920, 2880], ["hero8", 1920, 1280], ["hero9", 1920, 2560], ["work1", 1920, 1280], ["work10", 1920, 2880], ["work11", 1920, 2880], ["work12", 1920, 1440], ["work13", 1920, 1280], ["work14", 1920, 2880], ["work15", 1920, 1280], ["work16", 1920, 2879], ["work17", 1920, 2880], ["work2", 1920, 2880], ["work3", 1920, 1280], ["work4", 1920, 1280], ["work5", 1920, 2880], ["work6", 1920, 2880], ["work7", 1920, 1280], ["work8", 1920, 2879], ["work9", 1920, 2880]];
  var FIRST = 12;

  $('#theme').onclick = function () {
    var dark = root.classList.toggle('dark');
    try { localStorage.setItem('theme', dark ? 'dark' : 'light'); } catch (e) {}
  };

  // 상세 페이지는 여기까지만 사용
  var bar = $('#bar');
  if (!$('#grid')) {
    var shade = function () { bar.classList.toggle('scrolled', scrollY > 8); };
    addEventListener('scroll', shade, { passive: true });
    shade();
    return;
  }

  // 상단 바, 모바일 메뉴, 예약 버튼
  var menu = $('#menu'), fab = $('#fab'), contact = $('#contact');
  function setMenu(open) {
    bar.classList.toggle('open', open);
    menu.setAttribute('aria-expanded', open);
    menu.setAttribute('aria-label', open ? t('메뉴 닫기', 'Close menu') : t('메뉴 열기', 'Open menu'));
  }
  menu.onclick = function () { setMenu(!bar.classList.contains('open')); };
  $('#nav').addEventListener('click', function (e) { if (e.target.closest('a')) setMenu(false); });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && bar.classList.contains('open')) { setMenu(false); menu.focus(); }
  });
  var links = [].slice.call(document.querySelectorAll('#nav a'));
  var targets = links.map(function (a) { return $(a.getAttribute('href')); });
  function onScroll() {
    bar.classList.toggle('scrolled', scrollY > 8);
    fab.classList.toggle('show', scrollY > innerHeight * .8 && contact.getBoundingClientRect().top > innerHeight * .7);
    var cur = -1;
    targets.forEach(function (t, i) { if (t.getBoundingClientRect().top < innerHeight * .4) cur = i; });
    if (contact.getBoundingClientRect().top < innerHeight * .4) cur = -1;
    links.forEach(function (a, i) {
      a.classList.toggle('on', i === cur);
      if (i === cur) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
    });
  }
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // 첫 화면: 도형이 바뀌면서 사진도 넘어감 (마우스를 올리면 멈춤)
  var big = $('#big'), shots = big.querySelectorAll('img'), n = 0, hold = false;
  big.onmouseenter = function () { hold = true; };
  big.onmouseleave = function () { hold = false; };
  if (!reduce) setInterval(function () {
    if (hold || document.hidden || scrollY > innerHeight) return;
    shots[n].classList.remove('on');
    n = (n + 1) % shots.length;
    shots[n].classList.add('on');
    big.dataset.s = n;
  }, 4000);

  // 포트폴리오 (매번 랜덤 순서)
  var grid = $('#grid'), more = $('#more');
  for (var i = photos.length - 1; i > 0; i--) {
    var j = Math.floor(Math.random() * (i + 1)), tmp = photos[i]; photos[i] = photos[j]; photos[j] = tmp;
  }
  photos.forEach(function (p, i) {
    var b = document.createElement('button');
    b.type = 'button'; b.className = 'tile'; b.hidden = i >= FIRST;
    b.style.display = b.hidden ? 'none' : '';
    b.setAttribute('aria-label', t('사진 ' + (i + 1) + ' 크게 보기', 'Enlarge photo ' + (i + 1)));
    var im = new Image();
    im.loading = 'lazy'; im.decoding = 'async'; im.width = p[1]; im.height = p[2];
    im.alt = ''; im.src = 'images/' + p[0] + '.webp';
    b.appendChild(im);
    b.onclick = function () { open(i); };
    grid.appendChild(b);
  });
  if (photos.length > FIRST) {
    more.hidden = false;
    more.textContent = t('사진 ' + (photos.length - FIRST) + '장 더 보기', 'Show ' + (photos.length - FIRST) + ' more photos');
    more.onclick = function () {
      [].forEach.call(grid.children, function (b) { b.hidden = false; b.style.display = ''; });
      more.remove();
      grid.children[FIRST].focus({ preventScroll: true });
    };
  }

  // 크게 보기
  var lb = $('#lb'), lbImg = lb.querySelector('img'), count = lb.querySelector('span'), at = 0;
  function show(i) {
    at = (i + photos.length) % photos.length;
    lbImg.src = 'images/' + photos[at][0] + '.webp';
    lbImg.alt = t('퍼슈트 촬영 사진 ', 'Fursuit photo ') + (at + 1);
    count.textContent = (at + 1) + ' / ' + photos.length;
  }
  function open(i) { show(i); lb.showModal(); document.body.style.overflow = 'hidden'; }
  lb.addEventListener('close', function () { document.body.style.overflow = ''; });
  lb.addEventListener('click', function (e) { if (e.target === lb) lb.close(); });
  lb.querySelector('.lb-close').onclick = function () { lb.close(); };
  lb.querySelector('.lb-prev').onclick = function () { show(at - 1); };
  lb.querySelector('.lb-next').onclick = function () { show(at + 1); };
  lb.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowLeft') show(at - 1);
    if (e.key === 'ArrowRight') show(at + 1);
  });
  var sx = 0;
  lb.addEventListener('touchstart', function (e) { sx = e.touches[0].clientX; }, { passive: true });
  lb.addEventListener('touchend', function (e) {
    var d = e.changedTouches[0].clientX - sx;
    if (Math.abs(d) > 50) show(at + (d < 0 ? 1 : -1));
  });

  // 진행 과정: 첫 단계와 마지막 단계의 중심을 잇는 물결선
  var steps = $('#steps'), badges = steps.querySelectorAll('b');
  function wave() {
    var o = steps.getBoundingClientRect(), a = badges[0].getBoundingClientRect(), z = badges[4].getBoundingClientRect();
    var x = a.left + a.width / 2 - o.left, y = a.top + a.height / 2 - o.top;
    var vertical = z.top - a.top > 10, len = vertical ? z.top - a.top : z.left - a.left;
    var k = Math.round(len / 24), s = len / k, d = 'M' + x + ' ' + y;
    for (var i = 0; i < k; i++) {
      var h = i % 2 ? 12 : -12;
      d += vertical ? 'q' + h + ' ' + s / 2 + ' 0 ' + s : 'q' + s / 2 + ' ' + h + ' ' + s + ' 0';
    }
    steps.querySelectorAll('path').forEach(function (p) { p.setAttribute('d', d); });
  }
  wave();
  addEventListener('resize', wave);
  if (document.fonts) document.fonts.ready.then(wave);
  function run() {
    steps.classList.add('run');
    steps.querySelectorAll('li').forEach(function (li, i) {
      setTimeout(function () { li.classList.add('on'); }, reduce ? 0 : i * 380);
    });
  }
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (e) { if (e[0].isIntersecting) { io.disconnect(); run(); } }, { threshold: .35 });
    io.observe(steps);
  } else run();
})();
