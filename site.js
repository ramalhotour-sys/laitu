(function(){
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- FAQ ---------- */
  document.querySelectorAll('.fi button').forEach(function(b){
    b.addEventListener('click', function(){
      var item = b.closest('.fi'), open = item.classList.toggle('open');
      b.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
  });

  /* ---------- Barra some ao descer; botão fixo só depois do hero ---------- */
  (function(){
    var nav = document.querySelector('.nav'), lastY = window.scrollY;
    window.addEventListener('scroll', function(){
      var y = window.scrollY;
      if (y < 80 || y < lastY - 6) nav.classList.remove('hide');
      else if (y > lastY + 6) nav.classList.add('hide');
      lastY = y;
    }, {passive:true});
    var wa = document.querySelector('.wa'), hero = document.querySelector('.hero'), fin = document.getElementById('diagnostico');
    var heroOn = true, finOn = false;
    function upd(){ wa.classList.toggle('show', !heroOn && !finOn); }
    if ('IntersectionObserver' in window){
      new IntersectionObserver(function(e){ heroOn = e[0].isIntersecting; upd(); }, {threshold:0.15}).observe(hero);
      new IntersectionObserver(function(e){ finOn = e[0].isIntersecting; upd(); }, {threshold:0.1}).observe(fin);
    } else { wa.classList.add('show'); }
  })();

  /* ---------- Spotlight nos cards ---------- */
  document.querySelectorAll('.spot').forEach(function(c){
    c.addEventListener('pointermove', function(e){
      var r = c.getBoundingClientRect();
      c.style.setProperty('--mx', (e.clientX - r.left) + 'px');
      c.style.setProperty('--my', (e.clientY - r.top) + 'px');
    });
  });

  /* ---------- Formulário -> mensagem de WhatsApp ---------- */
  var WA_NUMBER = '5521974388118';
  var form = document.getElementById('form');
  form.addEventListener('submit', function(e){
    e.preventDefault();
    var f = form.elements, ok = true;
    ['clinica','bairro','procedimento','responde','papel','outroSocio'].forEach(function(k){
      var el = f[k]; var bad = !el.value.trim();
      el.setAttribute('aria-invalid', bad ? 'true' : 'false');
      if (bad) ok = false;
    });
    var note = document.getElementById('note');
    if (!ok){ note.textContent = 'Preencha todos os campos para eu preparar seu diagnóstico.'; return; }
    if (f.papel.value.trim() === 'Não sou dono nem sócio'){
      f.papel.setAttribute('aria-invalid', 'true');
      note.textContent = 'O diagnóstico é feito com o dono ou sócio da clínica. Peça para ele preencher, por favor.';
      return;
    }
    if (!WA_NUMBER){ note.textContent = 'O WhatsApp da Laitu ainda não foi configurado neste site.'; return; }
    var msg = 'Olá! Quero o diagnóstico de marketing gratuito da minha clínica.\n' +
      'Clínica: ' + f.clinica.value.trim() + '\n' +
      'Bairro: ' + f.bairro.value.trim() + '\n' +
      'Procedimento que mais quero vender: ' + f.procedimento.value.trim() + '\n' +
      'Quem responde o WhatsApp: ' + f.responde.value.trim() + '\n' +
      'Dono ou sócio: ' + f.papel.value.trim() + '\n' +
      'Outro sócio que decide junto: ' + f.outroSocio.value.trim();
    var url = 'https://wa.me/' + WA_NUMBER + '?text=' + encodeURIComponent(msg);
    var a = document.getElementById('wa-link'); a.href = url;
    var done = document.getElementById('done');
    note.textContent = '';
    var opened = window.open(url, '_blank');
    if (!opened) { done.classList.add('show'); done.scrollIntoView({behavior:'smooth', block:'center'}); }
  });

  /* ---------- GSAP: entrada, scroll, magnético ---------- */
  if (window.gsap && window.ScrollTrigger && !reduce) {
    gsap.registerPlugin(ScrollTrigger);

    // Entrada do hero: palavras sobem por trás de uma máscara
    var tl = gsap.timeline({defaults:{ease:'power3.out'}});
    tl.from('.hero h1 .wi', {yPercent:115, duration:.9, stagger:.06})
      .from('.hero [data-intro]', {y:28, opacity:0, duration:.8, stagger:.12}, '-=.5')
      .from('.nav', {y:-30, opacity:0, duration:.7}, 0);

    // Revelação por scroll: parte de um estado já legível (opacidade 0.3)
    gsap.utils.toArray('[data-reveal]').forEach(function(el){
      gsap.from(el, {y:44, opacity:.3, duration:.9, ease:'power3.out',
        scrollTrigger:{trigger:el, start:'top 90%', once:true}});
    });

    // Linha de progresso do "Como funciona"
    gsap.fromTo('#prog', {scaleX:0}, {scaleX:1, ease:'none',
      scrollTrigger:{trigger:'.steps', start:'top 75%', end:'bottom 60%', scrub:true}});

    // Parallax leve no espaço da foto
    gsap.to('#ph', {yPercent:-9, ease:'none',
      scrollTrigger:{trigger:'.photo', start:'top bottom', end:'bottom top', scrub:true}});

    // Botão magnético
    document.querySelectorAll('.mag').forEach(function(b){
      b.addEventListener('pointermove', function(e){
        var r = b.getBoundingClientRect();
        gsap.to(b, {x:(e.clientX-r.left-r.width/2)*.18, y:(e.clientY-r.top-r.height/2)*.3, duration:.3});
      });
      b.addEventListener('pointerleave', function(){ gsap.to(b, {x:0, y:0, duration:.5, ease:'elastic.out(1,.5)'}); });
    });
  }

  /* ---------- Three.js: onda de partículas no hero (única cena 3D) ---------- */
  (function(){
    if (!window.THREE || reduce) return;
    var cv = document.getElementById('gl'), renderer;
    try { renderer = new THREE.WebGLRenderer({canvas:cv, alpha:true, antialias:false}); } catch(err){ return; }
    var small = window.innerWidth < 700;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, small ? 1 : 1.5));
    var scene = new THREE.Scene();
    var cam = new THREE.PerspectiveCamera(55, 1, 0.1, 100);
    cam.position.set(0, 7, 15); cam.lookAt(0, 0, 0);
    var cols = small ? 70 : 140, rows = small ? 34 : 70, n = cols * rows;
    var pos = new Float32Array(n*3), col = new Float32Array(n*3), k = 0;
    for (var i=0; i<cols; i++) for (var j=0; j<rows; j++, k+=3){
      var t = i/cols;
      pos[k] = (t-.5)*42; pos[k+1] = 0; pos[k+2] = (j/rows-.5)*26;
      col[k] = .04 + (.95-.04)*t; col[k+1] = .16 + (.64-.16)*t; col[k+2] = .24 + (.23-.24)*t;
    }
    var geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
    var mat = new THREE.PointsMaterial({size: small ? .12 : .09, vertexColors:true, transparent:true, opacity:.85, sizeAttenuation:true});
    scene.add(new THREE.Points(geo, mat));
    var mx = 0, my = 0, visible = true, time = 0;
    window.addEventListener('pointermove', function(e){ mx = e.clientX/window.innerWidth - .5; my = e.clientY/window.innerHeight - .5; });
    function size(){ var h = cv.parentElement; renderer.setSize(h.clientWidth, h.clientHeight, false); cam.aspect = h.clientWidth/h.clientHeight; cam.updateProjectionMatrix(); }
    size(); window.addEventListener('resize', size);
    new IntersectionObserver(function(en){ visible = en[0].isIntersecting; }).observe(cv.parentElement);
    function frame(){
      requestAnimationFrame(frame);
      if (!visible || document.hidden) return;
      time += .012;
      var p = geo.attributes.position.array;
      for (var q=0; q<n*3; q+=3){
        var x = p[q], z = p[q+2];
        p[q+1] = Math.sin(x*.32 + time)*.9 + Math.cos(z*.42 + time*.8)*.6 + Math.sin((x+z)*.2 + time*1.4)*.4;
      }
      geo.attributes.position.needsUpdate = true;
      cam.position.x += (mx*4 - cam.position.x)*.04;
      cam.position.y += (7 - my*2 - cam.position.y)*.04;
      cam.lookAt(0, 0, 0);
      renderer.render(scene, cam);
    }
    frame();
  })();
})();
