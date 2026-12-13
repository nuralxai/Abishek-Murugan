/* String lights: festive colours 1–26 December, a calm violet and warm-white glow the rest of the year.
   Visitors can switch with the button at the bottom left (Festive / Everyday / Off).
   For testing: add ?lights=festive, ?lights=classic or ?lights=off to the page address. */
(() => {
  const PALETTES = {
    festive: ['#ff3b4e', '#2ee68a', '#ffd24a', '#4aa8ff', '#ff8bd0'],
    classic: ['#ffe9b8', '#c39bff', '#8b5cd6', '#ffe9b8', '#a678ee']
  };
  const LABEL = { festive: 'Festive', classic: 'Everyday', off: 'Off' };
  const ORDER = ['festive', 'classic', 'off'];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  const now = new Date();
  const inSeason = now.getMonth() === 11 && now.getDate() <= 26;
  const param = new URLSearchParams(location.search).get('lights');
  let stored = null;
  try { stored = localStorage.getItem('lights-mode'); } catch (e) {}
  let mode = [param, stored].find(m => ORDER.includes(m)) || (inSeason ? 'festive' : 'classic');

  const css = document.createElement('style');
  css.textContent = `
    body{padding-top:40px}
    #lights{position:absolute;top:0;left:0;width:100%;height:64px;pointer-events:none;z-index:20;overflow:hidden}
    #lights svg{position:absolute;inset:0;width:100%;height:100%}
    #lights .wire{fill:none;stroke:#2b1a45;stroke-width:1.6}
    #lights .bulb{position:absolute;width:9px;height:13px;margin-left:-4.5px;border-radius:50% 50% 55% 55%;background:var(--c);
      box-shadow:0 0 6px 1px var(--c),0 0 16px 4px color-mix(in srgb,var(--c) 55%,transparent);
      animation:twinkle var(--d) ease-in-out var(--o) infinite}
    #lights .bulb::before{content:"";position:absolute;left:1.5px;top:-4px;width:6px;height:5px;background:#1d1230;border-radius:1px}
    @keyframes twinkle{0%,100%{opacity:1;filter:brightness(1.15)}50%{opacity:.35;filter:brightness(.7)}}
    #lights.still .bulb{animation:none}
    #lights.classic .bulb{box-shadow:0 0 5px 1px var(--c),0 0 12px 3px color-mix(in srgb,var(--c) 40%,transparent)}
    #lights-toggle{position:fixed;left:16px;bottom:16px;z-index:30;border:1px solid #3B0F6A;background:#12081f;color:#d6c8ee;
      font:500 11px 'JetBrains Mono',monospace;letter-spacing:.08em;padding:8px 12px;border-radius:99px;cursor:pointer}
    #lights-toggle:hover,#lights-toggle:focus-visible{border-color:#c39bff;color:#fff;outline:none}
    @media(max-width:560px){#lights-toggle{left:10px;bottom:10px}}`;
  document.head.appendChild(css);

  const box = document.createElement('div');
  box.id = 'lights';
  box.setAttribute('aria-hidden', 'true');
  document.body.prepend(box);

  const btn = document.createElement('button');
  btn.id = 'lights-toggle';
  btn.type = 'button';
  document.body.appendChild(btn);

  function render() {
    box.innerHTML = '';
    btn.textContent = '✦ Lights: ' + LABEL[mode];
    btn.setAttribute('aria-label', 'Change string lights. Currently ' + LABEL[mode]);
    if (mode === 'off') { box.style.display = 'none'; return; }
    box.style.display = '';
    box.className = (mode === 'classic' ? 'classic ' : '') + (reduce ? 'still' : '');

    const W = Math.max(document.documentElement.clientWidth, 320);
    const swagW = W < 560 ? 120 : 170, sag = W < 560 ? 16 : 22, base = 6, perSwag = W < 560 ? 4 : 5;
    const swags = Math.ceil(W / swagW), step = W / swags;
    const colors = PALETTES[mode];
    const NS = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(NS, 'svg');
    const path = document.createElementNS(NS, 'path');
    path.setAttribute('class', 'wire');
    let d = `M0 ${base}`, bulbs = [], k = 0;
    for (let s = 0; s < swags; s++) {
      const x0 = s * step, x1 = x0 + step, cx = (x0 + x1) / 2, cy = base + sag * 2;
      d += ` Q${cx} ${cy} ${x1} ${base}`;
      for (let i = 0; i < perSwag; i++) {
        const t = (i + 0.5) / perSwag, u = 1 - t;
        bulbs.push({ x: u * u * x0 + 2 * u * t * cx + t * t * x1, y: u * u * base + 2 * u * t * cy + t * t * base, k: k++ });
      }
    }
    path.setAttribute('d', d);
    svg.appendChild(path);
    box.appendChild(svg);
    bulbs.forEach(b => {
      const el = document.createElement('span');
      el.className = 'bulb';
      el.style.left = b.x + 'px';
      el.style.top = b.y + 'px';
      el.style.setProperty('--c', colors[b.k % colors.length]);
      el.style.setProperty('--d', (mode === 'classic' ? 4.2 : 2.4) + (b.k % 3) * 0.5 + 's');
      el.style.setProperty('--o', -((b.k * 0.37) % 3).toFixed(2) + 's');
      box.appendChild(el);
    });
  }

  btn.addEventListener('click', () => {
    mode = ORDER[(ORDER.indexOf(mode) + 1) % ORDER.length];
    try { localStorage.setItem('lights-mode', mode); } catch (e) {}
    render();
  });
  let timer;
  addEventListener('resize', () => { clearTimeout(timer); timer = setTimeout(render, 150); });
  render();
})();
