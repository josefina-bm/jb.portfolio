/* SOMA · landing — escala, videos perezosos y navegación */
(function () {
  var root = document.documentElement;

  // 1. escala: la página se diseña a 1440 px y se ajusta al ancho de la ventana
  // por debajo de 900 px no se escala: styles.css arma una versión en columna
  function escalar() { var w = root.clientWidth; root.style.setProperty('--s', w < 900 ? 1 : w / 1440); }
  escalar();
  window.addEventListener('resize', escalar);

  // 2. videos: se cargan y reproducen solo cuando entran en pantalla
  var videos = Array.prototype.slice.call(document.querySelectorAll('video[data-lazy]'));
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entradas) {
      entradas.forEach(function (e) {
        var v = e.target;
        if (e.isIntersecting) {
          if (v.preload !== 'auto') v.preload = 'auto';
          var p = v.play(); if (p && p.catch) p.catch(function () {});
        } else if (!v.paused) {
          v.pause();
        }
      });
    }, { rootMargin: '200px 0px', threshold: 0.01 });
    videos.forEach(function (v) { io.observe(v); });
  } else {
    videos.forEach(function (v) { v.autoplay = true; v.play(); });
  }

  // 3. navegación fija: desplazamiento suave y botón activo
  var enlaces = Array.prototype.slice.call(document.querySelectorAll('.nav a[data-target]'));
  document.querySelectorAll('.nav a[href^="#"]').forEach(function (a) {
    a.addEventListener('click', function (ev) {
      var destino = document.getElementById(a.getAttribute('href').slice(1));
      if (!destino) return;
      ev.preventDefault();
      var y = destino.getBoundingClientRect().top + window.scrollY;
      window.scrollTo({ top: y, behavior: 'smooth' });
      history.replaceState(null, '', '#' + destino.id);
    });
  });
  function marcar() {
    var mitad = window.innerHeight * 0.4, actual = null;
    enlaces.forEach(function (a) {
      var s = document.getElementById(a.dataset.target);
      if (s && s.getBoundingClientRect().top <= mitad) actual = a;
    });
    enlaces.forEach(function (a) { a.classList.toggle('activo', a === actual); });
  }
  window.addEventListener('scroll', marcar, { passive: true });
  marcar();

  // 4. visor de pantallas (03): barra, flechas y teclado
  var visor = document.getElementById('visor');
  if (visor) {
    var P = [
      { img: 'video/visor-01.mp4', tit: 'inicio', txt: 'Archivo digital. Explorando transformaciones genéticas que duran más de cien años.' },
      { img: 'video/visor-02.mp4', tit: 'ficha del caso', txt: '' },
      { img: 'video/visor-03.mp4', tit: 'por región', txt: '' },
      { img: 'video/visor-04.mp4', tit: 'zona del cuerpo', txt: '' },
      { img: 'video/visor-05.mp4', tit: 'monasterios de acantilado', txt: '' }
    ];
    var bots = Array.prototype.slice.call(visor.querySelectorAll('.visor-lista button'));
    var img = visor.querySelector('.visor-img'), actual = 0;
    function ir(i) {
      actual = (i + P.length) % P.length;
      var b = bots[actual], num = b.querySelector('span').textContent;
      bots.forEach(function (x) { x.classList.toggle('activo', x === b); });
      img.style.opacity = 0;
      setTimeout(function () { img.src = P[actual].img; img.setAttribute('aria-label', 'Pantalla «' + P[actual].tit + '» del archivo digital SOMA'); var q = img.play(); if (q && q.catch) q.catch(function () {}); img.style.opacity = 1; }, 150);
      visor.querySelector('.visor-num').textContent = num;
      visor.querySelector('.visor-fig').textContent = '(Fig. ' + num + ')';
      visor.querySelector('.visor-tit').textContent = P[actual].tit;
      visor.querySelector('.visor-txt').textContent = P[actual].txt;
    }
    bots.forEach(function (b, i) { b.addEventListener('click', function () { ir(i); }); });
    visor.querySelectorAll('.visor-flecha').forEach(function (f) {
      f.addEventListener('click', function () { ir(actual + Number(f.dataset.paso)); });
    });
    document.addEventListener('keydown', function (e) {
      var r = visor.getBoundingClientRect();
      if (r.top > window.innerHeight * 0.5 || r.bottom < window.innerHeight * 0.5) return;
      if (e.key === 'ArrowRight') { ir(actual + 1); e.preventDefault(); }
      if (e.key === 'ArrowLeft') { ir(actual - 1); e.preventDefault(); }
    });
  }

  // 6. carrusel: arrastrar con el mouse hacia los costados (en táctil desplaza solo)
  document.querySelectorAll('.carrusel').forEach(function (c) {
    var x0 = 0, s0 = 0, abajo = false;
    c.addEventListener('pointerdown', function (e) {
      if (e.pointerType !== 'mouse') return;
      abajo = true; x0 = e.clientX; s0 = c.scrollLeft; c.classList.add('arrastrando'); c.setPointerCapture(e.pointerId);
    });
    c.addEventListener('pointermove', function (e) {
      if (!abajo) return;
      var z = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--s')) || 1;
      c.scrollLeft = s0 - (e.clientX - x0) / z;
    });
    function soltar() { if (!abajo) return; abajo = false; c.classList.remove('arrastrando'); }
    c.addEventListener('pointerup', soltar); c.addEventListener('pointercancel', soltar);
  });
})();
