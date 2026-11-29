/* =====================================================================
   AutoCenter Palhoça — comportamento da página
   (o motor Sites Incríveis cuida de data-fx-*; aqui fica o sob medida)
   ===================================================================== */
(function () {
  "use strict";

  var doc = document;
  var raiz = doc.documentElement;
  var CFG = window.SITE_CONFIG || {};
  var reduzido = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var ponteiroFino = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

  function $(s, c) { return (c || doc).querySelector(s); }
  function $$(s, c) { return Array.prototype.slice.call((c || doc).querySelectorAll(s)); }
  function limitar(v, a, b) { return v < a ? a : v > b ? b : v; }
  function dois(n) { return (n < 10 ? "0" : "") + n; }

  /* ---------------------------------------------------------------
     1. Dados da empresa (config.js)
     --------------------------------------------------------------- */
  function linkWhats(msg) {
    var texto = encodeURIComponent(msg || CFG.mensagemPadrao || "Olá, AutoCenter Palhoça!");
    var num = String(CFG.whatsapp || "").replace(/\D/g, "");
    return num ? "https://wa.me/" + num + "?text=" + texto : "https://wa.me/?text=" + texto;
  }

  function formatarWhats(num) {
    var d = String(num).replace(/\D/g, "");
    if (d.indexOf("55") === 0 && d.length >= 12) d = d.slice(2);
    if (d.length === 11) return "(" + d.slice(0, 2) + ") " + d.slice(2, 7) + "-" + d.slice(7);
    if (d.length === 10) return "(" + d.slice(0, 2) + ") " + d.slice(2, 6) + "-" + d.slice(6);
    return num;
  }

  function pendente(texto) {
    var s = doc.createElement("span");
    s.className = "pendente";
    s.textContent = texto || "A confirmar";
    return s;
  }

  function aplicarConfig() {
    $$("[data-wa]").forEach(function (a) {
      a.href = linkWhats(a.getAttribute("data-wa"));
    });

    $$("[data-cfg]").forEach(function (el) {
      var chave = el.getAttribute("data-cfg");
      var naSecaoContato = !!el.closest(".dados");

      if (chave === "horarios") {
        var lista = CFG.horarios || [];
        el.textContent = "";
        if (!lista.length) { el.appendChild(pendente("Horários a confirmar")); return; }
        lista.forEach(function (h) {
          var p = doc.createElement("p");
          p.className = "horario";
          p.innerHTML = "<span></span><span></span>";
          p.children[0].textContent = h.dias;
          p.children[1].textContent = h.horas;
          el.appendChild(p);
        });
        return;
      }

      if (chave === "endereco") {
        if (CFG.endereco) {
          el.textContent = CFG.endereco + (CFG.cep ? " · CEP " + CFG.cep : "");
        } else if (naSecaoContato) {
          el.textContent = "Centro · Palhoça/SC ";
          el.appendChild(doc.createElement("br"));
          el.appendChild(pendente("Endereço completo a confirmar"));
        }
        return;
      }

      if (chave === "telefone") {
        if (CFG.telefone) {
          el.textContent = "";
          var a = doc.createElement("a");
          a.href = "tel:" + (CFG.telefoneLink || CFG.telefone.replace(/[^\d+]/g, ""));
          a.textContent = CFG.telefone;
          el.appendChild(a);
        } else if (naSecaoContato) {
          el.textContent = "";
          el.appendChild(pendente("Telefone a confirmar"));
        }
        return;
      }

      if (chave === "whatsapp") {
        if (CFG.whatsapp) {
          el.textContent = formatarWhats(CFG.whatsapp);
          if (naSecaoContato) {
            el.textContent = "";
            var w = doc.createElement("a");
            w.href = linkWhats();
            w.target = "_blank"; w.rel = "noopener";
            w.textContent = formatarWhats(CFG.whatsapp);
            el.appendChild(w);
          }
        } else if (naSecaoContato) {
          el.textContent = "";
          el.appendChild(pendente("Número a confirmar"));
        }
      }
    });

    var tel = $("[data-cfg-tel]");
    if (tel && CFG.telefone) {
      tel.href = "tel:" + (CFG.telefoneLink || CFG.telefone.replace(/[^\d+]/g, ""));
      tel.hidden = false;
    }

    $$("[data-cfg-social]").forEach(function (a) {
      var url = CFG[a.getAttribute("data-cfg-social")];
      if (url) { a.href = url; a.hidden = false; }
    });

    var destino = CFG.endereco || CFG.buscaMapa || "AutoCenter Palhoça, Palhoça - SC";
    $$("[data-rota]").forEach(function (a) {
      a.href = "https://www.google.com/maps/dir/?api=1&destination=" + encodeURIComponent(destino);
    });
    var aviso = $("[data-aviso-mapa]");
    if (aviso && CFG.endereco) aviso.hidden = true;

    // mapa só carrega depois do clique (Google só grava cookies com consentimento — LGPD)
    var mapa = $("[data-src-mapa]");
    var botaoMapa = $("[data-carregar-mapa]");
    if (mapa && botaoMapa) {
      botaoMapa.addEventListener("click", function () {
        mapa.src = "https://www.google.com/maps?q=" + encodeURIComponent(destino) + "&output=embed";
        mapa.hidden = false;
        botaoMapa.closest(".mapa-capa").hidden = true;
        mapa.focus();
      });
    }

    var ano = $("[data-ano]");
    if (ano) ano.textContent = new Date().getFullYear();
  }

  /* ---------------------------------------------------------------
     2. Abertura + entrada do hero
     --------------------------------------------------------------- */
  function prepararHero() {
    $$(".hero__titulo .pal").forEach(function (p, i) { p.style.setProperty("--w", i); });
  }

  function abrir() {
    if (raiz.classList.contains("is-pronto")) return;
    raiz.classList.add("is-pronto");
  }

  function iniciarAbertura() {
    if (reduzido) { abrir(); return; }
    // abertura com a marca só na primeira visita da sessão
    if (raiz.classList.contains("ja-visto")) { setTimeout(abrir, 40); return; }
    try { sessionStorage.setItem("acp-abertura", "1"); } catch (e) {}
    var inicio = performance.now();
    var minimo = 1150;   // tempo da assinatura da marca
    var maximo = 2200;   // nunca segura o visitante mais que isso
    var liberar = function () {
      var falta = Math.max(0, minimo - (performance.now() - inicio));
      setTimeout(abrir, falta);
    };
    var heroImg = $(".hero__fundo img");
    var fontes = doc.fonts && doc.fonts.ready ? doc.fonts.ready : Promise.resolve();
    var imagem = new Promise(function (ok) {
      if (!heroImg || heroImg.complete) return ok();
      heroImg.addEventListener("load", ok, { once: true });
      heroImg.addEventListener("error", ok, { once: true });
    });
    Promise.all([fontes, imagem]).then(liberar);
    setTimeout(abrir, maximo);
  }

  /* ---------------------------------------------------------------
     3. Revelações próprias (títulos por palavra, máscaras, ícones)
     --------------------------------------------------------------- */
  function dividirTitulos() {
    $$(".revela-linhas").forEach(function (h) {
      var texto = h.textContent.trim();
      h.setAttribute("aria-label", texto);
      h.textContent = "";
      texto.split(/\s+/).forEach(function (palavra, i) {
        var mascara = doc.createElement("span");
        mascara.className = "rl";
        mascara.setAttribute("aria-hidden", "true");
        var dentro = doc.createElement("span");
        dentro.textContent = palavra;
        dentro.style.setProperty("--w", i);
        mascara.appendChild(dentro);
        h.appendChild(mascara);
        h.appendChild(doc.createTextNode(" "));
      });
    });
  }

  // máscaras usam clip-path, que o IntersectionObserver considera "invisível":
  // por isso são checadas pela posição durante a rolagem.
  var mascarasPendentes = [];
  function revelarMascaras() {
    if (!mascarasPendentes.length) return;
    var limite = window.innerHeight * 0.88;
    mascarasPendentes = mascarasPendentes.filter(function (el) {
      var r = el.getBoundingClientRect();
      if (r.top < limite && r.bottom > 0) { el.classList.add("em-cena"); return false; }
      return true;
    });
  }

  function observarRevelacoes() {
    mascarasPendentes = $$(".revela-mascara");
    if (reduzido) mascarasPendentes.forEach(function (el) { el.classList.add("em-cena"); });
    var alvos = $$(".revela-linhas, .revela-dif, .carro");
    if (reduzido || !("IntersectionObserver" in window)) {
      alvos.forEach(function (el) { el.classList.add("em-cena"); });
      return;
    }
    var obs = new IntersectionObserver(function (entradas) {
      entradas.forEach(function (e) {
        if (!e.isIntersecting) return;
        e.target.classList.add("em-cena");
        obs.unobserve(e.target);
      });
    }, { threshold: 0.2, rootMargin: "0px 0px -6% 0px" });
    alvos.forEach(function (el) { obs.observe(el); });

    // depois que um card do motor aparece, o atraso de entrada não pode afetar o hover
    $$("[data-fx]").forEach(function (el) {
      el.addEventListener("transitionend", function limpar(ev) {
        if (ev.target !== el || ev.propertyName !== "opacity") return;
        el.style.transitionDelay = "0ms";
        el.removeEventListener("transitionend", limpar);
      });
    });
  }

  /* ---------------------------------------------------------------
     4. Cabeçalho, progresso lateral, links ativos, WhatsApp flutuante
     --------------------------------------------------------------- */
  var topo = $(".topo");
  var fill = $(".progresso__fill");
  var rotulo = $(".progresso__rotulo");
  var waFlutuante = $(".wa-flutuante");
  var secoes = $$("main > section[data-rotulo]");
  var linksMenu = $$(".menu a");
  var ultimoY = 0;
  var menuAberto = false;

  function atualizarNavegacao() {
    var y = window.scrollY;
    var alturaTotal = doc.documentElement.scrollHeight - window.innerHeight;
    if (fill) fill.style.transform = "scaleY(" + limitar(y / alturaTotal, 0, 1).toFixed(4) + ")";

    if (topo) {
      topo.classList.toggle("topo--solido", y > 40);
      var descendo = y > ultimoY && y > window.innerHeight * 0.8;
      if (!menuAberto) topo.classList.toggle("topo--oculto", descendo && Math.abs(y - ultimoY) > 2);
    }
    if (waFlutuante) {
      var rodape = $(".rodape");
      var perto = rodape && rodape.getBoundingClientRect().top < window.innerHeight - 40;
      waFlutuante.classList.toggle("visivel", y > window.innerHeight * 0.7 && !perto);
    }
    ultimoY = y;

    // seção atual = a que cruza o meio da tela
    var meio = window.innerHeight * 0.5;
    var atual = null;
    for (var i = 0; i < secoes.length; i++) {
      var r = secoes[i].getBoundingClientRect();
      if (r.top <= meio && r.bottom > meio) { atual = secoes[i]; break; }
    }
    if (atual) {
      var nome = atual.getAttribute("data-rotulo");
      if (rotulo && rotulo.textContent !== nome) rotulo.textContent = nome;
      linksMenu.forEach(function (a) {
        a.classList.toggle("ativo", a.getAttribute("href") === "#" + atual.id);
      });
    }
  }

  /* ---------------------------------------------------------------
     5. Paralaxe do hero
     --------------------------------------------------------------- */
  var heroFundo = $(".hero__fundo");
  var heroConteudo = $(".hero__conteudo");
  function atualizarHero() {
    if (reduzido || !heroFundo) return;
    var y = window.scrollY;
    var h = window.innerHeight;
    if (y > h * 1.2) return;
    heroFundo.style.transform = "translate3d(0," + (y * 0.28).toFixed(1) + "px,0)";
    if (heroConteudo) {
      heroConteudo.style.transform = "translate3d(0," + (y * 0.12).toFixed(1) + "px,0)";
      heroConteudo.style.opacity = limitar(1 - y / (h * 0.75), 0, 1).toFixed(3);
    }
  }

  /* ---------------------------------------------------------------
     6. MOVIMENTO-ASSINATURA — varredura de diagnóstico ("Sob o capô")
     Um feixe vermelho percorre cada foto conforme a rolagem; onde ele
     passa, a imagem sai do cinza e ganha cor. No fim de cada varredura
     o ponto inspecionado é marcado e o item do checklist acende.
     --------------------------------------------------------------- */
  var scan = $(".scan");
  var scanQuadro = scan && $(".scan__quadro", scan);
  var camadas = scan ? $$(".scan__camada", scan) : [];
  var itens = scan ? $$(".scan__lista li", scan) : [];
  var feixe = scan && $(".scan__feixe", scan);
  var alvo = scan && $(".scan__alvo", scan);
  var alvoRotulo = scan && $(".scan__alvo-rotulo", scan);
  var etapaEl = scan && $(".scan__etapa", scan);
  var pctEl = scan && $(".scan__pct", scan);
  var nomeEl = null;
  var nomes = itens.map(function (li) { return li.querySelector("b").textContent; });

  function prepararScan() {
    if (!scan) return;
    if (reduzido) {
      itens.forEach(function (li) { li.classList.add("feito"); });
      return;
    }
    var leitura = $(".scan__leitura", scan);
    nomeEl = doc.createElement("span");
    nomeEl.className = "scan__nome";
    leitura.insertBefore(nomeEl, pctEl);
    camadas[0].classList.add("ativa");
  }

  function atualizarScan() {
    if (!scan || reduzido) return;
    var r = scan.getBoundingClientRect();
    if (r.bottom < -100 || r.top > window.innerHeight + 100) return;
    var percurso = scan.offsetHeight - window.innerHeight;
    if (percurso <= 0) return;
    var p = limitar(-r.top / percurso, 0, 1);
    var n = camadas.length;
    var seg = limitar((p - 0.05) / 0.9, 0, 1) * n;
    var i = Math.min(n - 1, Math.floor(seg));
    var local = seg - i;
    if (seg >= n) { i = n - 1; local = 1; }
    var varre = limitar(local / 0.7, 0, 1); // 70% varrendo, 30% com o ponto marcado

    camadas.forEach(function (c, k) {
      c.classList.toggle("ativa", k === i);
      c.style.setProperty("--varre", (k < i ? 100 : k === i ? varre * 100 : 0).toFixed(2) + "%");
    });

    var h = scanQuadro.clientHeight;
    feixe.style.setProperty("--feixe-y", (varre * h).toFixed(1) + "px");
    feixe.style.setProperty("--feixe-o", varre > 0.01 && varre < 0.995 ? "1" : "0");

    var camada = camadas[i];
    var marcado = varre >= 0.995;
    if (marcado) {
      var x = parseFloat(camada.getAttribute("data-x"));
      var yv = parseFloat(camada.getAttribute("data-y"));
      alvo.style.left = x + "%";
      alvo.style.top = yv + "%";
      alvo.classList.toggle("esq", x > 55);
      alvo.classList.toggle("cima", yv > 60);
      alvoRotulo.textContent = camada.getAttribute("data-rotulo");
    }
    alvo.classList.toggle("on", marcado);

    itens.forEach(function (li, k) {
      li.classList.toggle("feito", k < i || (k === i && marcado));
      li.classList.toggle("ativo", k === i && !marcado);
    });
    if (etapaEl) etapaEl.textContent = dois(i + 1);
    if (nomeEl) nomeEl.textContent = nomes[i] || "";
    if (pctEl) pctEl.textContent = Math.round(((i + varre) / n) * 100) + "%";
  }

  /* ---------------------------------------------------------------
     7. Carrossel de veículos (botões, arrasto, barra, perspectiva)
     --------------------------------------------------------------- */
  function iniciarFrota() {
    var trilho = $(".frota__trilho");
    if (!trilho) return;
    var barra = $(".frota__barra span");
    var botoes = $$("[data-frota]");

    function passo() {
      var card = trilho.querySelector(".carro");
      return card ? card.getBoundingClientRect().width + 24 : 320;
    }
    function atualizar() {
      var max = trilho.scrollWidth - trilho.clientWidth;
      var prog = max > 0 ? trilho.scrollLeft / max : 1;
      var visivel = trilho.clientWidth / trilho.scrollWidth;
      if (barra) barra.style.transform = "translateX(" + (prog * (1 / visivel - 1) * 100).toFixed(2) + "%) scaleX(" + visivel.toFixed(3) + ")";
      botoes.forEach(function (b) {
        var dir = parseInt(b.getAttribute("data-frota"), 10);
        b.disabled = dir < 0 ? trilho.scrollLeft < 4 : trilho.scrollLeft > max - 4;
      });
    }
    if (barra) barra.style.transformOrigin = "left";
    botoes.forEach(function (b) {
      b.addEventListener("click", function () {
        trilho.scrollBy({ left: passo() * parseInt(b.getAttribute("data-frota"), 10), behavior: reduzido ? "auto" : "smooth" });
      });
    });
    trilho.addEventListener("scroll", atualizar, { passive: true });
    window.addEventListener("resize", atualizar);
    trilho.addEventListener("keydown", function (e) {
      if (e.key === "ArrowRight") { trilho.scrollBy({ left: passo() }); e.preventDefault(); }
      if (e.key === "ArrowLeft") { trilho.scrollBy({ left: -passo() }); e.preventDefault(); }
    });
    atualizar();

    // arrastar com o mouse
    if (ponteiroFino) {
      var arrastando = false, moveu = false, x0 = 0, s0 = 0;
      trilho.addEventListener("pointerdown", function (e) {
        if (e.pointerType !== "mouse" || e.button !== 0) return;
        arrastando = true; moveu = false; x0 = e.clientX; s0 = trilho.scrollLeft;
      });
      window.addEventListener("pointermove", function (e) {
        if (!arrastando) return;
        var dx = e.clientX - x0;
        if (Math.abs(dx) > 5 && !moveu) { moveu = true; trilho.classList.add("arrastando"); }
        if (moveu) trilho.scrollLeft = s0 - dx;
      });
      window.addEventListener("pointerup", function () {
        if (!arrastando) return;
        arrastando = false;
        if (moveu) {
          trilho.classList.remove("arrastando");
          // encaixa no card mais próximo
          var p = passo();
          trilho.scrollTo({ left: Math.round(trilho.scrollLeft / p) * p, behavior: "smooth" });
          var bloquear = function (ev) { ev.preventDefault(); ev.stopPropagation(); };
          trilho.addEventListener("click", bloquear, { capture: true, once: true });
          setTimeout(function () { trilho.removeEventListener("click", bloquear, true); }, 50);
        }
      });

      // pequena mudança de perspectiva acompanhando o ponteiro
      if (!reduzido) {
        $$(".carro__card").forEach(function (card) {
          card.addEventListener("pointermove", function (e) {
            if (trilho.classList.contains("arrastando")) return;
            var r = card.getBoundingClientRect();
            var nx = (e.clientX - r.left) / r.width - 0.5;
            var ny = (e.clientY - r.top) / r.height - 0.5;
            card.style.transform = "rotateY(" + (nx * 9).toFixed(2) + "deg) rotateX(" + (-ny * 7).toFixed(2) + "deg)";
          });
          card.addEventListener("pointerleave", function () { card.style.transform = ""; });
        });
      }
    }
  }

  /* ---------------------------------------------------------------
     8. Botões magnéticos + cursor (só desktop, sem movimento reduzido)
     --------------------------------------------------------------- */
  function iniciarMagneticos() {
    if (!ponteiroFino || reduzido) return;
    $$(".magnetico").forEach(function (el) {
      el.addEventListener("pointermove", function (e) {
        var r = el.getBoundingClientRect();
        var dx = (e.clientX - (r.left + r.width / 2)) * 0.22;
        var dy = (e.clientY - (r.top + r.height / 2)) * 0.32;
        el.style.translate = dx.toFixed(1) + "px " + dy.toFixed(1) + "px";
      });
      el.addEventListener("pointerleave", function () { el.style.translate = "0px 0px"; });
    });
  }

  function iniciarCursor() {
    if (!ponteiroFino || reduzido) return;
    var cursor = $(".cursor");
    var anel = $(".cursor__anel");
    if (!cursor || !anel) return;
    raiz.classList.add("cursor-on");
    var mx = -100, my = -100, ax = -100, ay = -100, rodando = false;
    function laco() {
      ax += (mx - ax) * 0.2;
      ay += (my - ay) * 0.2;
      anel.style.transform = "translate3d(" + ax.toFixed(1) + "px," + ay.toFixed(1) + "px,0)";
      if (Math.abs(mx - ax) > 0.1 || Math.abs(my - ay) > 0.1) requestAnimationFrame(laco);
      else rodando = false;
    }
    window.addEventListener("pointermove", function (e) {
      if (e.pointerType !== "mouse") return;
      mx = e.clientX; my = e.clientY;
      cursor.classList.remove("cursor--oculto");
      if (!rodando) { rodando = true; requestAnimationFrame(laco); }
    }, { passive: true });
    doc.addEventListener("pointerover", function (e) {
      var t = e.target;
      cursor.classList.toggle("cursor--ver", !!t.closest(".gal"));
      cursor.classList.toggle("cursor--link", !t.closest(".gal") && !!t.closest("a, button, .frota__trilho"));
    });
    doc.addEventListener("pointerleave", function () { cursor.classList.add("cursor--oculto"); });
    window.addEventListener("blur", function () { cursor.classList.add("cursor--oculto"); });
  }

  /* ---------------------------------------------------------------
     9. Galeria — lightbox
     --------------------------------------------------------------- */
  function iniciarLightbox() {
    var caixa = $(".lightbox");
    if (!caixa) return;
    var img = $("img", caixa);
    var legenda = $("figcaption", caixa);
    var itensGal = $$(".gal");
    var atual = 0;
    var origem = null;

    function mostrar(i) {
      atual = (i + itensGal.length) % itensGal.length;
      var it = itensGal[atual];
      img.src = it.getAttribute("data-full");
      img.alt = it.querySelector("img").alt;
      legenda.textContent = it.getAttribute("data-legenda");
    }
    function abrirCaixa(i) {
      origem = doc.activeElement;
      mostrar(i);
      caixa.hidden = false;
      raiz.style.overflow = "hidden";
      requestAnimationFrame(function () { caixa.classList.add("aberto"); });
      $(".lightbox__fechar", caixa).focus();
    }
    function fechar() {
      caixa.classList.remove("aberto");
      raiz.style.overflow = "";
      setTimeout(function () { caixa.hidden = true; }, reduzido ? 0 : 350);
      if (origem) origem.focus();
    }
    itensGal.forEach(function (it, i) { it.addEventListener("click", function () { abrirCaixa(i); }); });
    $(".lightbox__fechar", caixa).addEventListener("click", fechar);
    $(".lightbox__nav--ant", caixa).addEventListener("click", function () { mostrar(atual - 1); });
    $(".lightbox__nav--prox", caixa).addEventListener("click", function () { mostrar(atual + 1); });
    caixa.addEventListener("click", function (e) { if (e.target === caixa) fechar(); });
    doc.addEventListener("keydown", function (e) {
      if (caixa.hidden) return;
      if (e.key === "Escape") fechar();
      if (e.key === "ArrowRight") mostrar(atual + 1);
      if (e.key === "ArrowLeft") mostrar(atual - 1);
      if (e.key === "Tab") { // mantém o foco dentro da caixa
        var foco = $$("button", caixa);
        var idx = foco.indexOf(doc.activeElement);
        if (e.shiftKey && idx <= 0) { foco[foco.length - 1].focus(); e.preventDefault(); }
        else if (!e.shiftKey && idx === foco.length - 1) { foco[0].focus(); e.preventDefault(); }
      }
    });
    // toque: deslizar para trocar
    var tx = null;
    caixa.addEventListener("touchstart", function (e) { tx = e.touches[0].clientX; }, { passive: true });
    caixa.addEventListener("touchend", function (e) {
      if (tx === null) return;
      var dx = e.changedTouches[0].clientX - tx;
      if (Math.abs(dx) > 50) mostrar(atual + (dx < 0 ? 1 : -1));
      tx = null;
    });
  }

  /* ---------------------------------------------------------------
     10. Menu móvel
     --------------------------------------------------------------- */
  function iniciarMenuMovel() {
    var botao = $(".hamburguer");
    var painel = $("#menu-movel");
    if (!botao || !painel) return;
    function alternar(abrirMenu) {
      menuAberto = abrirMenu;
      botao.setAttribute("aria-expanded", String(abrirMenu));
      botao.setAttribute("aria-label", abrirMenu ? "Fechar menu" : "Abrir menu");
      raiz.style.overflow = abrirMenu ? "hidden" : "";
      if (abrirMenu) {
        painel.hidden = false;
        topo.classList.remove("topo--oculto");
        requestAnimationFrame(function () { painel.classList.add("aberto"); });
      } else {
        painel.classList.remove("aberto");
        setTimeout(function () { if (!menuAberto) painel.hidden = true; }, reduzido ? 0 : 700);
      }
    }
    botao.addEventListener("click", function () { alternar(!menuAberto); });
    $$("a", painel).forEach(function (a) { a.addEventListener("click", function () { alternar(false); }); });
    doc.addEventListener("keydown", function (e) { if (e.key === "Escape" && menuAberto) { alternar(false); botao.focus(); } });
    window.addEventListener("resize", function () { if (window.innerWidth > 900 && menuAberto) alternar(false); });
  }

  /* ---------------------------------------------------------------
     Ciclo de rolagem
     --------------------------------------------------------------- */
  var agendado = false;
  function quadro() {
    agendado = false;
    atualizarNavegacao();
    revelarMascaras();
    atualizarHero();
    atualizarScan();
  }
  function aoRolar() {
    if (!agendado) { agendado = true; requestAnimationFrame(quadro); }
  }

  function iniciar() {
    aplicarConfig();
    prepararHero();
    dividirTitulos();
    observarRevelacoes();
    prepararScan();
    iniciarFrota();
    iniciarMagneticos();
    iniciarCursor();
    iniciarLightbox();
    iniciarMenuMovel();
    iniciarAbertura();
    window.addEventListener("scroll", aoRolar, { passive: true });
    window.addEventListener("resize", aoRolar);
    quadro();
  }

  if (doc.readyState === "loading") doc.addEventListener("DOMContentLoaded", iniciar);
  else iniciar();
})();
