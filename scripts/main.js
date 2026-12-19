(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const h = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
  const fmtDate = d => d ? new Date(d).toLocaleDateString('th-TH', { year: 'numeric', month: 'long', day: 'numeric' }) : null;
  const fmtSize = b => b >= 1048576 ? (b / 1048576).toFixed(1) + ' MB' : Math.max(1, Math.round(b / 1024)) + ' KB';
  const relPage = a => `https://github.com/${a.repo}/releases/latest`;
  const apk = rel => (rel && rel.assets || []).find(x => /\.apk$/i.test(x.name));

  // GitHub API (public, no key). Cached 10 min in sessionStorage to stay under rate limits.
  async function gh(app, path) {
    const key = 'arumi:' + app.repo + path;
    try { const c = JSON.parse(sessionStorage.getItem(key)); if (c && Date.now() - c.t < 6e5) return c.d; } catch (e) {}
    try {
      const r = await fetch(`https://api.github.com/repos/${app.repo}${path}`, { headers: { Accept: 'application/vnd.github+json' } });
      if (!r.ok) return null;
      const d = await r.json();
      try { sessionStorage.setItem(key, JSON.stringify({ t: Date.now(), d })); } catch (e) {}
      return d;
    } catch (e) { return null; }
  }
  async function loadApps() {
    const r = await fetch('data/apps.json');
    if (!r.ok) throw new Error('โหลดข้อมูลไม่สำเร็จ');
    return (await r.json()).apps;
  }
  function errorBox(parent, msg) {
    const b = h('div', 'empty', msg || 'โหลดข้อมูลแอปไม่สำเร็จ กรุณาเปิดเว็บไซต์ผ่าน GitHub Pages หรือเซิร์ฟเวอร์ภายในเครื่อง (ไม่ใช่เปิดไฟล์ตรง ๆ) แล้วลองใหม่');
    parent.replaceChildren(b);
  }
  function metaItem(label, id) {
    const d = h('div'); d.append(h('dt', '', label)); const dd = h('dd', '', 'กำลังโหลด…'); dd.dataset.f = id; d.append(dd); return d;
  }
  async function fillMeta(root, app) {
    const rel = await gh(app, '/releases/latest');
    const a = apk(rel);
    const set = (f, v) => { const n = root.querySelector(`[data-f="${f}"]`); if (n) n.textContent = v || 'ดูที่หน้า Release'; };
    set('v', rel && rel.tag_name); set('d', rel && fmtDate(rel.published_at)); set('s', a && fmtSize(a.size));
    root.querySelectorAll('[data-dl]').forEach(l => { l.href = a ? a.browser_download_url : relPage(app); });
    return rel;
  }
  function card(app) {
    const c = h('article', 'glass app-card');
    const head = h('div', 'app-head'); const img = h('img'); img.src = app.icon; img.alt = 'ไอคอน ' + app.name; img.width = 64; img.height = 64;
    const t = h('div'); t.append(h('h3', '', app.name), h('p', '', app.tagline)); head.append(img, t);
    const dl = h('dl', 'meta'); dl.append(metaItem('เวอร์ชัน', 'v'), metaItem('อัปเดตล่าสุด', 'd'), metaItem('ขนาดไฟล์', 's'));
    const row = h('div', 'row');
    const dlb = h('a', 'btn primary', 'Download APK'); dlb.href = relPage(app); dlb.dataset.dl = '1'; dlb.rel = 'noopener';
    const more = h('a', 'btn ghost', 'รายละเอียด'); more.href = 'app.html?id=' + encodeURIComponent(app.id);
    row.append(dlb, more);
    c.append(head, h('p', '', app.description), dl, row);
    fillMeta(c, app);
    return c;
  }
  async function renderList(sel) {
    const box = $(sel); if (!box) return;
    try { const apps = await loadApps(); box.replaceChildren(...apps.map(card)); } catch (e) { errorBox(box); }
  }
  function releaseItem(app, rel) {
    const a = h('article', 'glass');
    const hd = h('header'); const left = h('div');
    left.append(h('h3', '', rel.name && rel.name !== rel.tag_name ? `${rel.tag_name} — ${rel.name}` : rel.tag_name));
    left.append(h('time', '', fmtDate(rel.published_at) || ''));
    hd.append(left);
    const f = apk(rel);
    const b = h('a', 'btn ghost', f ? `ดาวน์โหลด APK (${fmtSize(f.size)})` : 'เปิดหน้า Release'); b.href = f ? f.browser_download_url : rel.html_url; b.rel = 'noopener'; hd.append(b);
    a.append(hd);
    const body = (rel.body || '').trim();
    a.append(h('div', 'notes', body || 'ไม่มีรายละเอียดการอัปเดตในรีลีสนี้'));
    return a;
  }
  async function renderReleases(app, box) {
    const rels = await gh(app, '/releases?per_page=30');
    if (!rels || !rels.length) {
      const e = h('div', 'empty'); e.append(document.createTextNode('ยังไม่มีข้อมูลเวอร์ชันที่แสดงได้ '));
      const l = h('a', '', 'ดูที่ GitHub Releases'); l.href = `https://github.com/${app.repo}/releases`; l.rel = 'noopener'; e.append(l);
      box.replaceChildren(e); return;
    }
    box.replaceChildren(...rels.map(r => releaseItem(app, r)));
  }
  async function detailPage() {
    const root = $('#detail'); if (!root) return;
    let apps; try { apps = await loadApps(); } catch (e) { return errorBox(root); }
    const app = apps.find(a => a.id === new URLSearchParams(location.search).get('id'));
    if (!app) { const e = h('div', 'empty', 'ไม่พบแอปนี้ '); const l = h('a', '', 'กลับไปหน้า Apps'); l.href = 'apps.html'; e.append(l); return root.replaceChildren(e); }
    document.title = app.name + ' — ARUMI Apps';
    $('#d-icon').src = app.icon; $('#d-icon').alt = 'ไอคอน ' + app.name;
    $('#d-name').textContent = app.name; $('#d-tag').textContent = app.tagline; $('#d-plat').textContent = app.platform;
    $('#d-desc').textContent = app.description;
    const fe = $('#d-feat'); fe.replaceChildren(...(app.features || []).map(t => { const li = h('li', '', t); return li; }));
    const sh = $('#d-shots');
    if (app.screenshots && app.screenshots.length) {
      const dlg = $('#lightbox'), big = $('img', dlg);
      sh.className = 'shots';
      sh.replaceChildren(...app.screenshots.map((s, i) => { const b = h('button'); b.type = 'button'; b.setAttribute('aria-label', 'ขยายภาพหน้าจอ ' + (i + 1)); const im = h('img'); im.src = s; im.alt = `ภาพหน้าจอ ${app.name} ${i + 1}`; im.loading = 'lazy'; b.append(im); b.onclick = () => { big.src = s; big.alt = im.alt; dlg.showModal(); }; return b; }));
      dlg.onclick = () => dlg.close();
    } else sh.replaceChildren(h('div', 'empty', 'ยังไม่มีภาพหน้าจอ ผู้พัฒนาเพิ่มได้ที่ data/apps.json (ช่อง screenshots)'));
    const repo = $('#d-repo'); repo.href = 'https://github.com/' + app.repo;
    $('#d-meta').append(metaItem('เวอร์ชัน', 'v'), metaItem('อัปเดตล่าสุด', 'd'), metaItem('ขนาดไฟล์', 's'));
    const rel = await fillMeta(document, app);
    if (rel && rel.tag_name) $('#d-ver').textContent = rel.tag_name;
    renderReleases(app, $('#d-hist'));
  }
  async function updatesPage() {
    const root = $('#updates'); if (!root) return;
    let apps; try { apps = await loadApps(); } catch (e) { return errorBox(root); }
    root.replaceChildren();
    for (const app of apps) {
      const s = h('section', 'block'); s.append(h('h2', 'title', app.name));
      const box = h('div', 'rel'); box.append(h('div', 'empty', 'กำลังโหลดประวัติการอัปเดต…')); s.append(box); root.append(s);
      renderReleases(app, box);
    }
  }
  // mobile menu + active link
  const btn = $('.menu-btn'), nav = $('nav.main');
  if (btn) btn.onclick = () => { const o = nav.classList.toggle('open'); btn.setAttribute('aria-expanded', o); };
  const page = document.body.dataset.page;
  document.querySelectorAll('nav.main a').forEach(a => { if (a.dataset.p === page) a.setAttribute('aria-current', 'page'); });
  renderList('#app-list'); detailPage(); updatesPage();
})();
