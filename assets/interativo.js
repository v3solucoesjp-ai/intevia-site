/* Interações do site INTEVIA (página inicial e páginas dos sistemas). */
(function () {
  var calmo = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var toque = window.matchMedia('(hover: none)').matches;
  var $$ = function (sel, raiz) { return [].slice.call((raiz || document).querySelectorAll(sel)); };

  /* 1. Elementos que entram ao rolar a página */
  var REVELA = '.head, .fd-head, .svc, .sys-card, .fd-card, .fd-why > div, .fd-cta, .step, .why > div, .int, .hub-map, .band, .faq details,' +
               ' .ben, .pain, .feat, .shot, .other, .steps li, .dg-q, .dg-res, .player, .cta-row';
  if (!calmo && 'IntersectionObserver' in window) {
    document.documentElement.classList.add('js-rv');
    var ioRv = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); ioRv.unobserve(e.target); } });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    $$(REVELA).forEach(function (el) {
      if (el.closest('.hx')) return;
      var irmaos = [].slice.call(el.parentNode.children).filter(function (x) { return x.matches(REVELA); });
      el.classList.add('rv');
      el.style.transitionDelay = (Math.max(0, irmaos.indexOf(el)) % 4) * 90 + 'ms';
      ioRv.observe(el);
    });
  }

  /* 2. Brilho que acompanha o mouse nos cartões */
  if (!toque) {
    $$('.svc, .sys-card, .fd-card, .why > div, .int, .ben, .pain, .feat, .other, .fd-why > div').forEach(function (el) {
      el.classList.add('has-spot');
      var l = document.createElement('i'); l.className = 'spot-l'; l.setAttribute('aria-hidden', 'true'); el.appendChild(l);
      el.addEventListener('pointermove', function (ev) {
        var r = el.getBoundingClientRect();
        el.style.setProperty('--mx', (ev.clientX - r.left) + 'px');
        el.style.setProperty('--my', (ev.clientY - r.top) + 'px');
      });
    });
  }

  /* 3. Barra de progresso da leitura e botão de voltar ao topo */
  var barra = document.createElement('div'); barra.id = 'pbar'; document.body.appendChild(barra);
  var topo = document.createElement('button');
  topo.className = 'totop'; topo.type = 'button'; topo.setAttribute('aria-label', 'Voltar ao início da página');
  topo.innerHTML = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true"><path d="M12 19V5M5 12l7-7 7 7"/></svg>';
  topo.addEventListener('click', function () { window.scrollTo({ top: 0, behavior: calmo ? 'auto' : 'smooth' }); });
  document.body.appendChild(topo);
  var pedido = false;
  function rolou() {
    pedido = false;
    var h = document.documentElement.scrollHeight - innerHeight;
    barra.style.transform = 'scaleX(' + (h > 0 ? Math.min(1, scrollY / h) : 0) + ')';
    topo.classList.toggle('show', scrollY > 1200);
  }
  addEventListener('scroll', function () { if (!pedido) { pedido = true; requestAnimationFrame(rolou); } }, { passive: true });
  rolou();

  /* 4. Menu marca a seção que está na tela */
  var links = $$('.menu a[href^="#"], .nav-links a[href^="#"]');
  var alvos = links.map(function (a) { return document.getElementById(a.getAttribute('href').slice(1)); }).filter(Boolean);
  if (alvos.length && 'IntersectionObserver' in window) {
    var ioMenu = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        links.forEach(function (a) { a.classList.toggle('on', a.getAttribute('href') === '#' + e.target.id); });
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    alvos.forEach(function (s) { ioMenu.observe(s); });
  }

  /* 5. Números que contam ao aparecer */
  var nums = $$('[data-count]');
  if (nums.length && !calmo && 'IntersectionObserver' in window) {
    var ioNum = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        ioNum.unobserve(e.target);
        var el = e.target, fim = +el.dataset.count, t0 = null;
        el.textContent = '0';
        requestAnimationFrame(function passo(t) {
          if (!t0) t0 = t;
          var p = Math.min(1, (t - t0) / 1400), ease = 1 - Math.pow(1 - p, 3);
          el.textContent = Math.round(fim * ease);
          if (p < 1) requestAnimationFrame(passo);
        });
      });
    }, { threshold: 0.6 });
    nums.forEach(function (n) { ioNum.observe(n); });
  }

  /* 6. Profundidade na vitrine da primeira tela, seguindo o mouse */
  var palco = document.querySelector('.hx-stage');
  if (palco && !toque && !calmo) {
    var fone = palco.querySelector('.hx-phone'), selos = $$('.hx-badge', palco), win = palco.querySelector('.hx-win');
    palco.addEventListener('pointermove', function (ev) {
      var r = palco.getBoundingClientRect(), x = (ev.clientX - r.left) / r.width - 0.5, y = (ev.clientY - r.top) / r.height - 0.5;
      if (fone) fone.style.translate = (x * -22) + 'px ' + (y * -16) + 'px';
      selos.forEach(function (s, i) { s.style.translate = (x * (i ? 26 : -30)) + 'px ' + (y * (i ? 18 : -20)) + 'px'; });
      if (win) win.style.transform = 'perspective(1800px) rotateY(' + (-3 + x * 6) + 'deg) rotateX(' + (y * -4) + 'deg)';
    });
    palco.addEventListener('pointerleave', function () {
      if (fone) fone.style.translate = '';
      selos.forEach(function (s) { s.style.translate = ''; });
      if (win) win.style.transform = '';
    });
  }

  /* 6b. Carrosséis do celular: pontinhos que mostram a posição */
  $$('.sys, .fd-grid, .pains, .bens, .gallery, .feats, .others').forEach(function (trilho) {
    var itens = [].slice.call(trilho.children).filter(function (c) { return !c.classList.contains('sys-group'); });
    if (itens.length < 2) return;
    var ind = document.createElement('div'); ind.className = 'swipe'; ind.setAttribute('aria-hidden', 'true');
    ind.innerHTML = itens.map(function () { return '<i></i>'; }).join('') + '<span>deslize para o lado</span>';
    trilho.parentNode.insertBefore(ind, trilho.nextSibling);
    var pts = [].slice.call(ind.querySelectorAll('i'));
    function marca() {
      var meio = trilho.scrollLeft + trilho.clientWidth / 2, perto = 0, menor = 1e9;
      itens.forEach(function (it, i) { var d = Math.abs(it.offsetLeft + it.offsetWidth / 2 - meio); if (d < menor) { menor = d; perto = i; } });
      pts.forEach(function (p, i) { p.classList.toggle('on', i === perto); });
    }
    trilho.addEventListener('scroll', function () { requestAnimationFrame(marca); }, { passive: true });
    marca();
  });

  /* 7. Diagnóstico: indica os sistemas conforme as respostas */
  var dg = document.getElementById('diagnostico');
  if (dg) {
    var SOL = {
      cob: { n: 'COB 360', d: 'Régua de cobrança no WhatsApp e e-mail, fila do cobrador e painéis, lendo o Sienge.', u: 'sistemas/cob360.html', tag: 'Pronto' },
      imob: { n: 'Imob360', d: 'Vendas, contratos com correção, financeiro e cobrança da incorporação em um só sistema.', u: 'sistemas/imob360.html', tag: 'Pronto' },
      sign: { n: 'INTEVIA Sign', d: 'Contratos assinados pelo celular, com relatório de evidências.', u: 'sistemas/sign.html', tag: 'Pronto' },
      pos: { n: 'Pós-venda', d: 'Chamados com prazo e garantia, portal do cliente e app do técnico.', u: 'sistemas/posvenda.html', tag: 'Pronto' },
      docs: { n: 'INTEVIA Docs', d: 'Semáforo de liberação: ninguém entra na obra com documento vencido.', u: 'sistemas/docs.html', tag: 'Pronto' },
      leads: { n: 'INTEVIA Leads', d: 'Empresas certas para vender, com nota e próximo passo sugerido.', u: 'sistemas/leads.html', tag: 'Pronto' },
      atd: { n: 'Atendente digital', d: 'Responde leads e clientes no WhatsApp 24 horas e passa para o corretor.', u: '#funcionarios', tag: 'Em implantação' },
      ass: { n: 'Assistente de vendas no Sienge', d: 'Lança a venda no Sienge sozinho, do cadastro do cliente à baixa.', u: '#funcionarios', tag: 'Em implantação' },
      sm: { n: 'Sistema sob medida', d: 'Criamos do jeito do seu processo, com as mesmas integrações.', u: '#servicos', tag: 'Sob medida' }
    };
    var estado = { tipo: null, sienge: null, desafios: [] };
    function indica() {
      var s = estado.sienge !== 'nao', mapa = {
        inad: [s ? 'cob' : 'imob'], vendas: ['imob'], encargos: ['imob'], assin: ['sign'], assist: ['pos'],
        docs: ['docs'], prosp: ['leads'], whats: ['atd'], digit: [s ? 'ass' : 'imob'], outro: ['sm']
      };
      var out = [], porque = {};
      estado.desafios.forEach(function (d) {
        (mapa[d] || []).forEach(function (k) {
          if (out.indexOf(k) < 0) out.push(k);
          (porque[k] = porque[k] || []).push(rotulo('desafio', d));
        });
      });
      return { lista: out, porque: porque };
    }
    function rotulo(g, v) { var b = dg.querySelector('.dg-op[data-g="' + g + '"][data-v="' + v + '"]'); return b ? b.textContent.trim() : v; }
    var lista = document.getElementById('dg-list'), num = document.getElementById('dg-n'), med = document.getElementById('dg-meter'),
        envia = document.getElementById('dg-envia');
    function desenha() {
      var r = indica();
      num.textContent = r.lista.length;
      var respondidas = (estado.tipo ? 1 : 0) + (estado.sienge ? 1 : 0) + (estado.desafios.length ? 1 : 0);
      med.style.width = (respondidas / 3 * 100) + '%';
      if (!r.lista.length) {
        lista.innerHTML = '<div class="dg-vazio">Marque ao menos um desafio ao lado e veja aqui, na hora, o que resolve o seu caso.</div>';
      } else {
        lista.innerHTML = r.lista.map(function (k) {
          var x = SOL[k], cls = x.tag === 'Pronto' ? '' : (x.tag === 'Sob medida' ? ' sm' : ' imp');
          return '<a class="dg-rec" href="' + x.u + '"><span class="t"><b>' + x.n + '</b><span class="tag' + cls + '">' + x.tag + '</span></span>' +
                 '<p>' + x.d + '</p><small>Porque você marcou: ' + r.porque[k].join(', ').toLowerCase() + '</small></a>';
        }).join('');
      }
      var txt = 'Olá, INTEVIA! Fiz o diagnóstico no site.' +
        '\n\nEmpresa: ' + (estado.tipo ? rotulo('tipo', estado.tipo) : '-') +
        '\nUsa o Sienge: ' + (estado.sienge ? rotulo('sienge', estado.sienge) : '-') +
        '\nDesafios: ' + (estado.desafios.map(function (d) { return rotulo('desafio', d); }).join('; ') || '-') +
        '\nIndicados: ' + (r.lista.map(function (k) { return SOL[k].n; }).join(', ') || '-');
      envia.href = 'https://wa.me/5583988448878?text=' + encodeURIComponent(txt);
      envia.setAttribute('aria-disabled', r.lista.length ? 'false' : 'true');
    }
    $$('.dg-op', dg).forEach(function (b) {
      b.setAttribute('aria-pressed', 'false');
      b.addEventListener('click', function () {
        var g = b.dataset.g, v = b.dataset.v;
        if (g === 'desafio') {
          var i = estado.desafios.indexOf(v);
          if (i < 0) estado.desafios.push(v); else estado.desafios.splice(i, 1);
          b.setAttribute('aria-pressed', i < 0 ? 'true' : 'false');
        } else {
          estado[g] = v;
          $$('.dg-op[data-g="' + g + '"]', dg).forEach(function (o) { o.setAttribute('aria-pressed', o === b ? 'true' : 'false'); });
        }
        desenha();
      });
    });
    desenha();

    /* No celular o resultado fica abaixo: um aviso flutuante leva até ele */
    var pill = document.createElement('button');
    pill.type = 'button'; pill.className = 'dg-pill';
    pill.innerHTML = '<b id="dg-pn">0</b><span>indicados para você · ver resultado ↓</span>';
    document.body.appendChild(pill);
    var res = dg.querySelector('.dg-res'), secVis = false, resVis = false;
    function pilula() {
      var n = +num.textContent;
      document.getElementById('dg-pn').textContent = n;
      pill.classList.toggle('show', secVis && !resVis && n > 0);
    }
    pill.addEventListener('click', function () { res.scrollIntoView({ behavior: calmo ? 'auto' : 'smooth', block: 'start' }); });
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (es) { secVis = es[0].isIntersecting; pilula(); }).observe(dg);
      new IntersectionObserver(function (es) { resVis = es[0].isIntersecting; pilula(); }, { threshold: 0.25 }).observe(res);
    }
    dg.addEventListener('click', function () { setTimeout(pilula, 0); });
  }
})();
