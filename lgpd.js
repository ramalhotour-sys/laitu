(function(){
  // TROQUE pelos seus IDs. Enquanto estiverem com X ou zeros, nada é carregado.
  var GA_ID    = 'G-XXXXXXXXXX';      // Google Analytics 4
  var ADS_ID   = 'AW-XXXXXXXXX';      // Google Ads
  var PIXEL_ID = '000000000000000';   // Pixel da Meta
  var CHAVE = 'laitu_consent', VERSAO = 1, VALIDADE_DIAS = 365;

  var banner = document.getElementById('lt-banner');
  var opAnalise = document.getElementById('lt-op-analise');
  var opMarketing = document.getElementById('lt-op-marketing');
  var ano = document.getElementById('lt-ano'); if (ano) ano.textContent = new Date().getFullYear();
  var gtagCarregado = false, pixelCarregado = false, ultimoFoco = null;

  function ler(){
    try{
      var c = JSON.parse(localStorage.getItem(CHAVE));
      if (!c || c.v !== VERSAO) return null;
      if (Date.now() - c.data > VALIDADE_DIAS*864e5) return null;
      return c;
    }catch(e){ return null; }
  }
  function salvar(analise, marketing){
    var c = {v:VERSAO, data:Date.now(), analise:!!analise, marketing:!!marketing};
    try{ localStorage.setItem(CHAVE, JSON.stringify(c)); }catch(e){}
    return c;
  }
  function valido(id){ return !!id && !/X{4,}|^0+$/.test(id); }

  function carregarGtag(){
    if (gtagCarregado) return;
    var primeiro = valido(GA_ID) ? GA_ID : (valido(ADS_ID) ? ADS_ID : null);
    if (!primeiro) return;
    gtagCarregado = true;
    var s = document.createElement('script');
    s.async = true; s.src = 'https://www.googletagmanager.com/gtag/js?id=' + primeiro;
    document.head.appendChild(s);
    gtag('js', new Date());
    if (valido(GA_ID)) gtag('config', GA_ID);
    if (valido(ADS_ID)) gtag('config', ADS_ID);
  }
  function carregarPixel(){
    if (pixelCarregado || !valido(PIXEL_ID)) return;
    pixelCarregado = true;
    !function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?
    n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;
    n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;
    t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,
    document,'script','https://connect.facebook.net/en_US/fbevents.js');
    fbq('consent','grant');
    fbq('init', PIXEL_ID);
    fbq('track', 'PageView');
  }
  function aplicar(c){
    gtag('consent','update',{
      analytics_storage: c.analise ? 'granted' : 'denied',
      ad_storage: c.marketing ? 'granted' : 'denied',
      ad_user_data: c.marketing ? 'granted' : 'denied',
      ad_personalization: c.marketing ? 'granted' : 'denied'
    });
    if (c.analise || c.marketing) carregarGtag();
    if (c.marketing) carregarPixel(); else if (window.fbq) fbq('consent','revoke');
    opAnalise.checked = c.analise;
    opMarketing.checked = c.marketing;
  }

  function abrir(id){
    var d = document.getElementById(id); if (!d) return;
    document.querySelectorAll('.lt-dialog[open]').forEach(function(x){ if (x !== d) x.close(); });
    if (!d.open){
      ultimoFoco = ultimoFoco || document.activeElement;
      if (typeof d.showModal === 'function') d.showModal(); else d.setAttribute('open','');
    }
    var corpo = d.querySelector('.lt-dialog-corpo'); if (corpo) corpo.scrollTop = 0;
    d.scrollTop = 0;
    var fechar = d.querySelector('.lt-fechar'); if (fechar) fechar.focus();
  }
  function fecharTodos(){
    document.querySelectorAll('.lt-dialog[open]').forEach(function(x){ if (x.close) x.close(); else x.removeAttribute('open'); });
  }

  document.addEventListener('click', function(ev){
    var alvo = ev.target.closest('[data-lt-abrir],[data-lt-fechar],[data-lt-acao]');
    if (!alvo) return;
    if (alvo.hasAttribute('data-lt-abrir')){ abrir(alvo.getAttribute('data-lt-abrir')); return; }
    if (alvo.hasAttribute('data-lt-fechar')){ fecharTodos(); return; }
    var acao = alvo.getAttribute('data-lt-acao'), c = null;
    if (acao === 'aceitar') c = salvar(true, true);
    if (acao === 'recusar') c = salvar(false, false);
    if (acao === 'salvar')  c = salvar(opAnalise.checked, opMarketing.checked);
    if (c){ aplicar(c); banner.classList.remove('lt-aberto'); fecharTodos(); }
  });

  document.querySelectorAll('.lt-dialog').forEach(function(d){
    d.addEventListener('click', function(ev){ if (ev.target === d) d.close(); });
    d.addEventListener('close', function(){
      if (!document.querySelector('.lt-dialog[open]') && ultimoFoco){ try{ ultimoFoco.focus(); }catch(e){} ultimoFoco = null; }
    });
  });

  var atual = ler();
  if (atual) aplicar(atual); else banner.classList.add('lt-aberto');
})();
