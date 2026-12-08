/* =========================================================
   main.js — animações e montagem do carrossel.
   Você normalmente não precisa mexer aqui.
   ========================================================= */
{
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const pad2 = (n) => String(n).padStart(2, '0');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const el = (tag, cls, text) => {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text !== undefined) e.textContent = text;
    return e;
  };

  /* ---------- dados do conteudo.js (com valores padrão se algo faltar) ---------- */
  let L = {}, P = [], MAX = 5;
  try { L = LINKS || {}; } catch (e) {}
  try { P = Array.isArray(PROJETOS) ? PROJETOS : []; } catch (e) {}
  try { MAX = Math.max(1, MAX_NO_CARROSSEL | 0); } catch (e) {}

  const projects = P.map((p, i) => ({
    n: pad2(i + 1),
    title: String(p.titulo || 'untitled'),
    link: p.link || L.nexus || '#',
    code: p.codigo || L.github || '#',
    img: p.imagem || '',
    featured: p.destaque !== false,
  }));
  let featured = projects.filter((p) => p.featured);
  if (featured.length > MAX) featured = featured.slice(-MAX); // mantém os mais recentes

  /* ---------- links do botão "my links" ---------- */
  $$('[data-link]').forEach((e) => {
    const v = L[e.dataset.link];
    if (!v) return;
    if (e.tagName === 'A') e.href = v;
    else e.textContent = v;
  });

  /* ---------- seta "voltar pro topo" no canto de cada seção ---------- */
  $$('.sec:not(.hero)').forEach((sec) => {
    const a = el('a', 'btn mag car-btn to-top');
    a.href = '#top';
    a.setAttribute('aria-label', 'back to top');
    a.dataset.r = '';
    const lbl = el('span', 'lbl');
    lbl.innerHTML = '<svg class="chev" viewBox="0 0 14 9" aria-hidden="true"><polyline points="1.5,7.5 7,2 12.5,7.5"/></svg>';
    a.append(lbl);
    sec.append(a);
  });

  /* ---------- título animado: separa em letras ---------- */
  const h1 = $('.hero-title h1');
  const titleText = h1.textContent.trim();
  h1.setAttribute('aria-label', titleText);
  h1.textContent = '';
  let k = 0;
  titleText.split(' ').forEach((word, wi) => {
    if (wi) h1.append(' ');
    const w = el('span', 'w');
    w.style.whiteSpace = 'nowrap';
    w.setAttribute('aria-hidden', 'true');
    [...word].forEach((c) => {
      const s = el('span', 'ch', c);
      s.style.setProperty('--i', k++);
      w.append(s);
    });
    h1.append(w);
  });

  const startIntro = () => requestAnimationFrame(() => {
    $('.hero-title').classList.add('on');
    $('.nav').classList.add('on');
  });
  const fontWait = document.fonts ? Promise.race([document.fonts.ready, new Promise((r) => setTimeout(r, 800))]) : Promise.resolve();
  fontWait.then(startIntro);

  /* ---------- carrossel de projetos ---------- */
  const car = $('.car');
  const stage = $('.car-stage');
  const dotsBox = $('.car-dots');
  const n = featured.length;
  let active = 0;

  const cards = featured.map((p, i) => {
    const card = el('article', 'card');
    const inner = el('div', 'card-in');
    if (p.img) {
      const bg = el('div', 'card-bg');
      const im = el('img');
      im.src = p.img;
      im.alt = '';
      im.loading = 'lazy';
      bg.append(im);
      inner.append(bg);
    }
    const a = el('a', 'btn mag card-link');
    a.href = p.link;
    a.target = '_blank';
    a.rel = 'noopener';
    a.append(el('span', 'lbl', 'view project  →'));
    inner.append(el('span', 'card-n', p.n), el('h3', '', p.title), a);
    card.append(inner);
    card.addEventListener('click', (ev) => {
      if (swiped) { ev.preventDefault(); return; }
      if (i !== active) { ev.preventDefault(); go(i); }
    });
    stage.append(card);
    return card;
  });

  const dots = featured.map((p, i) => {
    const d = el('button', 'dot');
    d.type = 'button';
    d.setAttribute('aria-label', `project ${p.n}: ${p.title}`);
    d.addEventListener('click', () => go(i));
    dotsBox.append(d);
    return d;
  });

  // distância de cada card até o card do meio (-1 esquerda, 0 meio, 1 direita, 2/-2 escondido)
  const offOf = (i) => {
    let o = (((i - active) % n) + n) % n;
    if (o > n / 2) o -= n;
    return Math.max(-2, Math.min(2, o));
  };
  const place = (c, o, instant) => {
    c.classList.toggle('no-anim', !!instant);
    c.style.setProperty('--off', o);
    c.style.setProperty('--sc', o === 0 ? 1 : Math.abs(o) === 1 ? 0.86 : 0.7);
    c.style.setProperty('--z', 3 - Math.abs(o));
    c.style.opacity = Math.abs(o) <= 1 ? 1 : 0;
    c.style.pointerEvents = Math.abs(o) <= 1 ? '' : 'none';
    c._pos = o;
  };
  const layout = (dir) => {
    cards.forEach((c, i) => {
      const t = offOf(i);
      const pos = c._pos;
      clearTimeout(c._tm);
      if (pos === undefined) { place(c, t, true); return; }
      if (Math.abs(t - pos) <= 1) { place(c, t); return; }
      if (Math.abs(t) === 2) { // vai sumir: sai pelo lado em que estava
        place(c, pos !== 0 ? Math.sign(pos) * 2 : dir > 0 ? -2 : 2);
        return;
      }
      const enter = t !== 0 ? Math.sign(t) * 2 : dir > 0 ? 2 : -2; // vai aparecer: entra pelo lado certo
      if (Math.abs(pos) === 2) {
        place(c, enter, true);
        void c.offsetWidth;
        place(c, t);
        return;
      }
      place(c, Math.sign(pos) * 2 || (dir > 0 ? -2 : 2));
      c._tm = setTimeout(() => { place(c, enter, true); void c.offsetWidth; place(c, t); }, 380);
    });
  };
  const paint = () => {
    cards.forEach((c, i) => {
      const on = i === active;
      c.classList.toggle('is-active', on);
      c.querySelector('.card-link').tabIndex = on ? 0 : -1;
    });
    dots.forEach((d, i) => {
      d.classList.toggle('is-active', i === active);
      d.setAttribute('aria-current', i === active ? 'true' : 'false');
    });
  };
  function go(i, dir) {
    if (n < 2) return;
    i = ((i % n) + n) % n;
    if (i === active) return;
    if (dir === undefined) dir = offOf(i) > 0 ? 1 : -1;
    active = i;
    layout(dir);
    paint();
  }

  if (n === 0) {
    car.replaceChildren(el('p', 'car-empty', 'projects coming soon'));
  } else {
    layout(1);
    cards.forEach((c) => c.style.setProperty('--k', Math.abs(c._pos))); // meio entra primeiro
    paint();
    if (n < 2) $('.car-ctrl').hidden = true;
    $$('.car-btn').forEach((b) => b.addEventListener('click', () => {
      const d = Number(b.dataset.dir);
      go(active + d, d);
    }));
    car.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight') { go(active + 1, 1); e.preventDefault(); }
      if (e.key === 'ArrowLeft') { go(active - 1, -1); e.preventDefault(); }
    });
  }

  // arrastar com o dedo / mouse
  let sx = null, swiped = false;
  stage.addEventListener('pointerdown', (e) => { sx = e.clientX; swiped = false; });
  stage.addEventListener('pointercancel', () => { sx = null; });
  stage.addEventListener('pointerup', (e) => {
    if (sx === null) return;
    const dx = e.clientX - sx;
    sx = null;
    if (Math.abs(dx) > 45) {
      swiped = true;
      setTimeout(() => { swiped = false; }, 60);
      go(active + (dx < 0 ? 1 : -1), dx < 0 ? 1 : -1);
    }
  });

  /* ---------- sources: lista de todos os projetos ---------- */
  const list = $('.src-list');
  projects.forEach((p) => {
    const li = el('li', 'src-row');
    li.dataset.r = '';
    const a = el('a', 'btn mag');
    a.href = p.code;
    a.target = '_blank';
    a.rel = 'noopener';
    a.append(el('span', 'lbl', 'source  →'));
    li.append(el('span', 'src-n', p.n), el('span', 'src-name', p.title), a);
    list.append(li);
  });

  /* ---------- conteúdo aparecendo conforme desce ---------- */
  // entra na tela → anima; sai totalmente da tela → "desarma" pra animar de novo na próxima visita
  const reveal = 'IntersectionObserver' in window && !reduce
    ? new IntersectionObserver((entries) => {
        let idx = 0;
        entries.forEach((e) => {
          if (e.isIntersecting && e.intersectionRatio >= 0.12) {
            if (e.target.classList.contains('on')) return;
            e.target.style.setProperty('--d', `${Math.min(idx++, 7) * 110}ms`);
            e.target.classList.add('on');
          } else if (!e.isIntersecting) {
            e.target.style.setProperty('--d', '0ms');
            e.target.classList.remove('on');
          }
        });
      }, { threshold: [0, 0.12] })
    : null;
  [...$$('[data-r]'), car].forEach((t) => (reveal ? reveal.observe(t) : t.classList.add('on')));

  // título e botões do topo também repetem a animação quando você volta pra landing
  if (reveal) {
    let fontsOk = false;
    const heroParts = [$('.hero-title'), $('.nav')];
    const heroIO = new IntersectionObserver(([e]) => {
      if (!fontsOk) return;
      if (e.intersectionRatio >= 0.5) heroParts.forEach((h) => h.classList.add('on'));
      else if (!e.isIntersecting) heroParts.forEach((h) => h.classList.remove('on'));
    }, { threshold: [0, 0.5] });
    fontWait.then(() => { fontsOk = true; heroIO.observe($('.hero')); });
  }

  let kickMag = null;
  /* ---------- menu "my links" ---------- */
  const linksItem = $('#links');
  const linksBtn = $('#links > .btn');
  const setOpen = (o) => {
    linksItem.classList.toggle('open', o);
    linksBtn.setAttribute('aria-expanded', String(o));
  };
  linksBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    setOpen(!linksItem.classList.contains('open'));
    if (typeof kickMag === 'function') kickMag();
  });
  document.addEventListener('click', (e) => { if (!linksItem.contains(e.target)) setOpen(false); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') setOpen(false); });

  /* ---------- "ímã": cada rolagem leva para a seção seguinte ----------
     Só em telas grandes com mouse. Seções mais altas que a tela rolam
     normalmente até o fim e só então passam para a próxima. */
  const IMA = { minLargura: 900, minAltura: 600, sensibilidade: 20 };
  const sections = $$('.sec');
  let locked = false, lockUntil = 0, acc = 0, unlockTimer = 0;
  const imaOn = () => finePointer && !reduce && innerWidth >= IMA.minLargura && innerHeight >= IMA.minAltura;
  const currentIndex = () => {
    const y = scrollY + 4;
    let idx = 0;
    sections.forEach((sec, i) => { if (sec.offsetTop <= y) idx = i; });
    return idx;
  };
  const release = () => {
    const wait = lockUntil - performance.now();
    if (wait > 0) { unlockTimer = setTimeout(release, wait); return; }
    locked = false;
  };
  const goSection = (i) => {
    i = Math.max(0, Math.min(sections.length - 1, i));
    locked = true;
    lockUntil = performance.now() + 900;
    window.scrollTo({ top: sections[i].offsetTop, behavior: 'smooth' });
    clearTimeout(unlockTimer);
    unlockTimer = setTimeout(release, 900);
  };
  // decide se a rolagem vira "pular de seção" (true) ou rolagem normal (false)
  const step = (dir) => {
    const i = currentIndex();
    const sec = sections[i];
    const top = sec.offsetTop;
    const folga = parseFloat(getComputedStyle(sec).paddingBottom) || 0; // sobra que é só espaço vazio
    const bottom = top + sec.offsetHeight - folga;
    if (dir > 0 && bottom > scrollY + innerHeight + 4) return false; // ainda tem conteúdo abaixo
    if (dir < 0 && scrollY > top + 4) {
      if (scrollY - top < innerHeight) { goSection(i); return true; }
      return false;
    }
    if (dir > 0 && i === sections.length - 1) return false;
    goSection(i + dir);
    return true;
  };

  addEventListener('wheel', (e) => {
    if (!imaOn() || e.ctrlKey) return;
    if (locked) {
      e.preventDefault();
      lockUntil = Math.max(lockUntil, performance.now() + 220); // absorve a inércia do touchpad
      return;
    }
    acc += e.deltaY;
    if (Math.abs(acc) < IMA.sensibilidade) { e.preventDefault(); return; }
    const dir = acc > 0 ? 1 : -1;
    acc = 0;
    if (step(dir)) e.preventDefault();
  }, { passive: false });

  addEventListener('keydown', (e) => {
    if (!imaOn() || e.altKey || e.ctrlKey || e.metaKey) return;
    if (e.target.closest && e.target.closest('input, textarea, select, [contenteditable]')) return;
    if (e.key === ' ' && e.target.closest && e.target.closest('button, a')) return;
    const down = ['PageDown', 'ArrowDown'].includes(e.key) || (e.key === ' ' && !e.shiftKey);
    const up = ['PageUp', 'ArrowUp'].includes(e.key) || (e.key === ' ' && e.shiftKey);
    if (!down && !up) return;
    if (locked) { e.preventDefault(); return; }
    if (step(down ? 1 : -1)) e.preventDefault();
  });

  /* ---------- separa as letras dos botões (para o brilho de aurora) ---------- */
  $$('.btn .lbl').forEach((lbl) => {
    let i = 0;
    const walk = (node) => {
      [...node.childNodes].forEach((c) => {
        if (c.nodeType === 3) {
          const frag = document.createDocumentFragment();
          [...c.textContent].forEach((ch) => {
            const s = el('span', 'bch', ch);
            s.style.setProperty('--i', i++);
            frag.append(s);
          });
          c.replaceWith(frag);
        } else if (c.nodeType === 1 && !c.classList.contains('ico-discord')) walk(c);
      });
    };
    walk(lbl);
  });

  /* ---------- botões "magnéticos": zoom + seguem o mouse ----------
     força   → quanto o botão acompanha o mouse (0 = nada, 1 = cola no mouse)
     zoom    → tamanho máximo quando o mouse está perto
     soltar  → distância (px) além da borda pra ele voltar ao normal */
  const MAG = { forca: 0.3, zoom: 1.08, soltar: 30 };
  // itens do dropdown "my links": ímã bem mais fraco e quase sem movimento vertical (pra não encostarem um no outro)
  const MAG_LINKS = { forca: 0.12, vertical: 0.25, zoom: 1.03, soltar: 10 };

  if (finePointer && !reduce) {
    const mags = $$('.mag').map((m) => ({
      el: m,
      card: m.closest('.card'),
      drop: m.closest('.drop'),
      x: 0, y: 0, s: 1, near: false,
    }));
    let px = -1e5, py = -1e5, raf = 0;
    const kick = () => { if (!raf) raf = requestAnimationFrame(tick); };
    kickMag = kick;
    const ease = 0.18;

    function tick() {
      raf = 0;
      let moving = false;
      const rects = mags.map((m) => m.el.getBoundingClientRect()); // lê tudo antes de escrever
      mags.forEach((m, i) => {
        const r = rects[i];
        let allowed = r.width > 0;
        if (m.card && !m.card.classList.contains('is-active')) allowed = false;
        if (m.drop && !linksItem.classList.contains('open')) allowed = false;
        if (m.el === linksBtn && linksItem.classList.contains('open')) allowed = false; // aberto: "my links" volta pro lugar e não cobre a lista
        const w = r.width / m.s, h = r.height / m.s;
        const cx = r.left + r.width / 2 - m.x, cy = r.top + r.height / 2 - m.y;
        const dx = px - cx, dy = py - cy;
        const cfg = m.drop ? MAG_LINKS : MAG;
        const pad = m.near ? cfg.soltar : 2;
        const inside = allowed && Math.abs(dx) < w / 2 + pad && Math.abs(dy) < h / 2 + pad;
        if (inside !== m.near) {
          m.near = inside;
          m.el.classList.toggle('is-near', inside);
          m.el.classList.toggle('glint', inside);
        }
        const tx = inside ? dx * cfg.forca : 0;
        const ty = inside ? dy * cfg.forca * (cfg.vertical ?? 1.3) : 0;
        const ts = inside ? cfg.zoom : 1;
        m.x += (tx - m.x) * ease; m.y += (ty - m.y) * ease; m.s += (ts - m.s) * ease;
        const left = Math.abs(tx - m.x) + Math.abs(ty - m.y) + Math.abs(ts - m.s) * 60;
        if (left > 0.05) moving = true;
        else { m.x = tx; m.y = ty; m.s = ts; }
        m.el.style.setProperty('--mx', `${m.x.toFixed(2)}px`);
        m.el.style.setProperty('--my', `${m.y.toFixed(2)}px`);
        m.el.style.setProperty('--ms', m.s.toFixed(4));
      });
      if (moving) kick();
    }

    addEventListener('pointermove', (e) => {
      if (e.pointerType !== 'mouse') return;
      px = e.clientX; py = e.clientY;
      kick();
    }, { passive: true });
    document.documentElement.addEventListener('mouseleave', () => { px = py = -1e5; kick(); });
    addEventListener('scroll', kick, { passive: true });
  }
}
