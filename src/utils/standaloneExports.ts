import {
  BRAND_HIGHLIGHTS,
  CUSTOM_CUP_SIZES,
  CUSTOM_SCOOP_FLAVORS,
  CUSTOM_TOPPINGS,
} from '../data/menuData';
import {
  ORDER_STATUS_LABELS,
  type FirestoreMenuItem,
  type OrderRecord,
  type StoreSettings,
} from '../services/happyScoopService';

function escapeHtml(value: string | number): string {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function triggerDownload(filename: string, content: string, mimeType: string) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

async function fetchPosterAsDataUrl(): Promise<string | null> {
  try {
    const res = await fetch('/assets/aistudio/image_c460f0d0.png');
    if (!res.ok) return null;
    const blob = await res.blob();
    return await new Promise<string | null>((resolve) => {
      const reader = new FileReader();
      reader.onloadend = () =>
        resolve(typeof reader.result === 'string' ? reader.result : null);
      reader.onerror = () => resolve(null);
      reader.readAsDataURL(blob);
    });
  } catch {
    return null;
  }
}

export async function buildStandaloneWebsiteHtml(
  menuItems: FirestoreMenuItem[],
  storeSettings: StoreSettings
): Promise<string> {
  const posterDataUrl = await fetchPosterAsDataUrl();
  const safeMenuJson = JSON.stringify(menuItems).replace(/</g, '\\u003c');
  const safeSizesJson = JSON.stringify(CUSTOM_CUP_SIZES).replace(/</g, '\\u003c');
  const safeScoopsJson = JSON.stringify(CUSTOM_SCOOP_FLAVORS).replace(/</g, '\\u003c');
  const safeToppingsJson = JSON.stringify(CUSTOM_TOPPINGS).replace(/</g, '\\u003c');
  const safeSettingsJson = JSON.stringify(storeSettings).replace(/</g, '\\u003c');

  const posterHtml = posterDataUrl
    ? `<img src="${posterDataUrl}" alt="โปสเตอร์ร้าน Happy Scoop Ice Cream" style="width:100%;aspect-ratio:3/2;object-fit:cover;display:block;border-radius:16px;" />`
    : `<div style="width:100%;aspect-ratio:3/2;background:#F3EEF0;border-radius:16px;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:32px;text-align:center;">
         <div style="font-size:28px;font-weight:700;color:#BE1250;">Happy Scoop Ice Cream</div>
         <div style="font-size:15px;color:#574540;margin-top:6px;">ความสุข...ที่ละลายในทุกคำ</div>
       </div>`;

  const highlightsHtml = BRAND_HIGHLIGHTS.map(
    (h) => `
      <div class="card">
        <div class="idx">${escapeHtml(h.index)}</div>
        <h3>${escapeHtml(h.title)}</h3>
        <p>${escapeHtml(h.description)}</p>
      </div>`
  ).join('');

  return `<!doctype html>
<html lang="th">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Happy Scoop Ice Cream — ความสุข...ที่ละลายในทุกคำ</title>
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Kanit:wght@500;600;700&family=Noto+Sans+Thai:wght@400;500;600;700&display=swap" rel="stylesheet" />
  <style>
    :root { --bg:#FAF8F6; --surface:#FFFFFF; --border:#EAE2E6; --text:#2B1B17; --muted:#574540; --subtle:#7A6660; --accent:#BE1250; --accent-hover:#9F0E42; }
    * { box-sizing:border-box; }
    html { scroll-behavior:smooth; font-family:'Noto Sans Thai', system-ui, sans-serif; background:var(--bg); color:var(--text); }
    body { margin:0; line-height:1.6; }
    h1, h2, h3, .font-display { font-family:'Kanit', system-ui, sans-serif; margin:0; }
    a { color:inherit; text-decoration:none; }
    button, input, select, textarea { font-family:inherit; }
    .container { max-width:1152px; margin:0 auto; padding:0 20px; }
    header { position:sticky; top:0; z-index:30; background:rgba(250,248,246,0.95); backdrop-filter:blur(6px); border-bottom:1px solid var(--border); }
    .nav-bar { height:64px; display:flex; align-items:center; justify-content:space-between; gap:24px; }
    .brand { font-family:'Kanit',sans-serif; font-size:22px; font-weight:700; color:var(--accent); white-space:nowrap; }
    .nav-links { display:flex; align-items:center; gap:22px; font-size:14px; font-weight:500; color:var(--muted); }
    .nav-links a:hover, .nav-links button:hover { color:var(--accent); }
    .nav-links button { background:none; border:none; padding:0; font-size:14px; font-weight:500; color:inherit; cursor:pointer; }
    .btn-primary { background:var(--accent); color:#fff; border:none; border-radius:12px; padding:10px 18px; font-size:14px; font-weight:600; cursor:pointer; display:inline-flex; align-items:center; gap:8px; white-space:nowrap; }
    .btn-primary:hover { background:var(--accent-hover); }
    .btn-outline { background:#fff; color:var(--text); border:1px solid var(--border); border-radius:12px; padding:10px 16px; font-size:14px; font-weight:500; cursor:pointer; display:inline-flex; align-items:center; gap:8px; white-space:nowrap; }
    .btn-outline:hover { background:#F3EEF0; }
    section { padding:52px 0; }
    .hero-grid { display:grid; grid-template-columns:1fr; gap:32px; align-items:center; }
    @media (min-width:960px) { .hero-grid { grid-template-columns:5fr 7fr; } }
    .hero-title { font-size:clamp(2rem, 4vw, 2.85rem); line-height:1.18; font-weight:700; margin:10px 0 14px; }
    .highlights { display:grid; grid-template-columns:repeat(auto-fit, minmax(240px, 1fr)); gap:20px; margin-top:40px; padding-top:32px; border-top:1px solid var(--border); }
    .card { background:var(--surface); border:1px solid var(--border); border-radius:16px; padding:22px; }
    .card .idx { color:var(--accent); font-weight:700; font-size:14px; margin-bottom:6px; }
    .card h3 { font-size:18px; margin-bottom:8px; }
    .card p { margin:0; font-size:14px; color:var(--muted); }
    .section-white { background:#fff; border-top:1px solid var(--border); }
    .toolbar { display:flex; flex-wrap:wrap; align-items:center; justify-content:space-between; gap:16px; margin-bottom:28px; }
    .filters { display:flex; flex-wrap:wrap; gap:6px; background:#F3EEF0; padding:4px; border-radius:12px; }
    .filter-btn { border:none; background:transparent; padding:8px 14px; border-radius:8px; font-size:12px; font-weight:600; color:var(--muted); cursor:pointer; }
    .filter-btn.active { background:#fff; color:var(--text); box-shadow:0 1px 2px rgba(0,0,0,0.06); }
    .search-input { padding:9px 14px; border-radius:12px; border:1px solid var(--border); background:var(--bg); font-size:14px; min-width:220px; }
    .menu-grid { display:grid; grid-template-columns:repeat(auto-fill, minmax(290px, 1fr)); gap:24px; }
    .menu-card { background:#fff; border:1px solid var(--border); border-radius:16px; overflow:hidden; display:flex; flex-direction:column; }
    .menu-visual { background:#F4EFF1; aspect-ratio:4/3; display:flex; align-items:center; justify-content:center; padding:16px; }
    .menu-body { padding:20px; display:flex; flex-direction:column; flex:1; }
    .menu-meta { font-size:12px; color:var(--subtle); margin-bottom:4px; }
    .menu-desc { font-size:14px; color:var(--muted); margin:8px 0 16px; flex:1; }
    .menu-footer { display:flex; align-items:center; justify-content:space-between; gap:10px; padding-top:14px; border-top:1px solid #F1EAE8; }
    .price { font-family:'Kanit',sans-serif; font-size:20px; font-weight:700; }
    .builder-grid { display:grid; grid-template-columns:1fr; gap:24px; }
    @media (min-width:960px) { .builder-grid { grid-template-columns:5fr 7fr; } }
    .choice-grid { display:grid; grid-template-columns:repeat(auto-fit, minmax(150px, 1fr)); gap:10px; }
    .choice-btn { border:1px solid var(--border); background:#fff; border-radius:12px; padding:10px 12px; text-align:left; cursor:pointer; font-size:13px; }
    .choice-btn.active { border-color:var(--accent); background:rgba(190,18,80,0.05); font-weight:600; }
    .drawer-backdrop { position:fixed; inset:0; background:rgba(43,27,23,0.45); z-index:50; display:none; justify-content:flex-end; }
    .drawer-backdrop.open { display:flex; }
    .drawer { width:100%; max-width:420px; background:#fff; height:100%; display:flex; flex-direction:column; border-left:1px solid var(--border); }
    .drawer-head { padding:16px 20px; border-bottom:1px solid var(--border); display:flex; justify-content:space-between; align-items:center; }
    .drawer-body { flex:1; overflow:auto; padding:20px; }
    .drawer-foot { padding:16px 20px; border-top:1px solid var(--border); background:var(--bg); }
    .modal-backdrop { position:fixed; inset:0; background:rgba(43,27,23,0.5); z-index:60; display:none; align-items:center; justify-content:center; padding:16px; }
    .modal-backdrop.open { display:flex; }
    .modal-box { width:100%; max-width:760px; max-height:90vh; background:#fff; border-radius:18px; border:1px solid var(--border); display:flex; flex-direction:column; overflow:hidden; }
    footer { border-top:1px solid var(--border); padding:32px 0; font-size:13px; color:var(--muted); }
    @media (max-width:760px) { .nav-links { display:none; } }
  </style>
</head>
<body>
  <header>
    <div class="container nav-bar">
      <a href="#top" class="brand">Happy Scoop</a>
      <nav class="nav-links">
        <a href="#menu">เมนูไอศกรีม</a>
        <a href="#builder">จัดเซ็ตถ้วยโปรด</a>
        <a href="#story">เรื่องราวของเรา</a>
        <button type="button" onclick="openAdminModal()">ระบบหลังบ้าน</button>
      </nav>
      <button type="button" class="btn-primary" onclick="openCart()">
        <span>ตะกร้าสินค้า</span>
        <span id="cart-count">(0)</span>
      </button>
    </div>
  </header>

  <main>
    <section id="top">
      <div class="container">
        <div class="hero-grid">
          <div>
            <p style="font-size:13px;color:var(--subtle);margin:0;">Happy Scoop Ice Cream · อร่อย สดชื่น ทุกคำ</p>
            <h1 class="hero-title">ความสุข...ที่ละลายในทุกคำ</h1>
            <p style="color:var(--muted);margin:0 0 20px;">
              ไอศกรีมโฮมเมดเนื้อเนียนนุ่มจากนมสดแท้และผลไม้คัดเกรด เสิร์ฟพร้อมท็อปปิ้งแน่นถ้วย ในราคาสบายกระเป๋าเริ่มต้นเพียง <strong>39 บาท</strong>
            </p>
            <div style="display:flex;flex-wrap:wrap;gap:12px;">
              <a href="#menu" class="btn-primary">เลือกสั่งไอศกรีม →</a>
              <a href="#builder" class="btn-outline">จัดเซ็ตถ้วยโปรด</a>
            </div>
          </div>
          <div class="card" style="padding:0;overflow:hidden;">${posterHtml}</div>
        </div>
        <div class="highlights">${highlightsHtml}</div>
      </div>
    </section>

    <section id="menu" class="section-white">
      <div class="container">
        <div class="toolbar">
          <div>
            <p style="font-size:12px;color:var(--subtle);margin:0 0 4px;">เมนูประจำร้าน · Happy Scoop</p>
            <h2 style="font-size:28px;">เลือกรสชาติที่คุณหลงรัก</h2>
          </div>
          <div style="display:flex;flex-wrap:wrap;gap:10px;align-items:center;">
            <input id="menu-search" class="search-input" type="search" placeholder="ค้นหารสชาติหรือท็อปปิ้ง..." oninput="renderMenu()" />
            <div class="filters" id="cat-filters">
              <button type="button" class="filter-btn active" onclick="setCategory('all', this)">ทั้งหมด</button>
              <button type="button" class="filter-btn" onclick="setCategory('signature', this)">ซิกเนเจอร์</button>
              <button type="button" class="filter-btn" onclick="setCategory('fruit', this)">ผลไม้สด</button>
              <button type="button" class="filter-btn" onclick="setCategory('topping', this)">ท็อปปิ้งจัดเต็ม</button>
            </div>
          </div>
        </div>
        <div class="menu-grid" id="menu-grid"></div>
      </div>
    </section>

    <section id="builder">
      <div class="container">
        <p style="font-size:12px;color:var(--subtle);margin:0 0 4px;">ผสมรสชาติตามใจชอบ</p>
        <h2 style="font-size:28px;margin-bottom:24px;">จัดเซ็ตถ้วยโปรดของคุณ</h2>
        <div class="builder-grid">
          <div class="card" style="display:flex;flex-direction:column;justify-content:space-between;">
            <div id="builder-preview" style="background:#F4EFF1;border-radius:12px;padding:24px;text-align:center;"></div>
            <div style="margin-top:16px;padding-top:16px;border-top:1px solid #F1EAE8;">
              <div style="display:flex;justify-content:space-between;align-items:baseline;">
                <strong id="builder-size-label"></strong>
                <strong id="builder-price" style="font-size:24px;color:var(--accent);"></strong>
              </div>
              <p id="builder-summary" style="font-size:13px;color:var(--muted);margin:8px 0 0;"></p>
            </div>
          </div>
          <div class="card" style="display:flex;flex-direction:column;gap:20px;">
            <div>
              <h3 style="font-size:16px;margin-bottom:10px;">1. เลือกขนาดถ้วย</h3>
              <div class="choice-grid" id="builder-sizes"></div>
            </div>
            <div>
              <h3 style="font-size:16px;margin-bottom:10px;">2. เลือกรสชาติแต่ละสกู๊ป</h3>
              <div id="builder-scoops" style="display:flex;flex-direction:column;gap:12px;"></div>
            </div>
            <div>
              <h3 style="font-size:16px;margin-bottom:10px;">3. เพิ่มท็อปปิ้ง</h3>
              <div style="display:flex;flex-wrap:wrap;gap:8px;" id="builder-toppings"></div>
            </div>
            <div style="padding-top:16px;border-top:1px solid var(--border);display:flex;justify-content:space-between;gap:12px;flex-wrap:wrap;">
              <button type="button" class="btn-outline" onclick="resetBuilder()">รีเซ็ต</button>
              <button type="button" class="btn-primary" id="builder-add-btn" onclick="addCustomCup()">เพิ่มถ้วยนี้ลงตะกร้า</button>
            </div>
          </div>
        </div>
      </div>
    </section>

    <section id="story" class="section-white">
      <div class="container">
        <div class="hero-grid" style="align-items:start;">
          <div>
            <p style="font-size:12px;color:var(--subtle);margin:0 0 6px;">เรื่องราวของ Happy Scoop</p>
            <h2 style="font-size:28px;margin-bottom:12px;">เติมความสุข...ให้ทุกวันของคุณ</h2>
            <p style="color:var(--muted);margin:0 0 16px;">
              Happy Scoop Ice Cream เริ่มต้นจากความตั้งใจอยากส่งต่อความสดชื่นที่ทุกคนเข้าถึงได้ง่าย โดยเลือกใช้วัตถุดิบคุณภาพ ทั้งนมสดแท้ โกโก้เข้มข้น และผลไม้สดใหม่ ปั่นสดทุกวัน
            </p>
            <p style="font-size:14px;font-weight:600;margin:0;">ผู้ริเริ่มและจัดทำ: นายนัธวัฒน์ เพ็งแจ่ม (เลขที่ 2 · ชั้น ม.5/12)</p>
          </div>
          <div class="card" style="background:var(--bg);">
            <h3 style="font-size:18px;margin-bottom:12px;">เวลาให้บริการ</h3>
            <p style="font-size:14px;color:var(--muted);margin:0 0 8px;"><strong>เปิดทุกวัน:</strong> <span id="store-hours-text"></span></p>
            <p style="font-size:14px;color:var(--muted);margin:0;"><strong>โปรโมชันจัดส่ง:</strong> <span id="store-notice-text"></span></p>
          </div>
        </div>
      </div>
    </section>
  </main>

  <footer>
    <div class="container" style="display:flex;flex-wrap:wrap;justify-content:space-between;gap:12px;">
      <div><strong style="color:var(--accent);">Happy Scoop Ice Cream</strong> · จัดทำโดย นายนัธวัฒน์ เพ็งแจ่ม เลขที่ 2 ชั้น ม.5/12</div>
      <div>ไฟล์เว็บไซต์ฉบับพกพา (Offline Ready)</div>
    </div>
  </footer>

  <!-- Cart Drawer -->
  <div class="drawer-backdrop" id="cart-drawer">
    <div class="drawer">
      <div class="drawer-head">
        <h3 style="font-size:18px;">ตะกร้าสินค้า</h3>
        <button type="button" class="btn-outline" style="padding:6px 12px;" onclick="closeCart()">ปิด</button>
      </div>
      <div class="drawer-body" id="cart-body"></div>
      <div class="drawer-foot" id="cart-foot"></div>
    </div>
  </div>

  <!-- Local Admin Modal -->
  <div class="modal-backdrop" id="admin-modal">
    <div class="modal-box">
      <div class="drawer-head">
        <h3 style="font-size:18px;">ระบบหลังบ้าน (โหมดไฟล์ออฟไลน์)</h3>
        <button type="button" class="btn-outline" style="padding:6px 12px;" onclick="closeAdminModal()">ปิด</button>
      </div>
      <div class="drawer-body" id="admin-body"></div>
    </div>
  </div>

  <script>
    const MENU_DATA = ${safeMenuJson};
    const CUP_SIZES = ${safeSizesJson};
    const SCOOP_FLAVORS = ${safeScoopsJson};
    const TOPPINGS = ${safeToppingsJson};
    const STORE_SETTINGS = ${safeSettingsJson};

    let currentCategory = 'all';
    let cart = JSON.parse(localStorage.getItem('hs_offline_cart') || '[]');
    let offlineOrders = JSON.parse(localStorage.getItem('hs_offline_orders') || '[]');
    let builderState = { sizeId: 'm', scoops: ['chocolate', 'strawberry', 'cookies'], toppings: ['wafer', 'fudge'] };

    document.getElementById('store-hours-text').textContent = STORE_SETTINGS.openHours;
    document.getElementById('store-notice-text').textContent = STORE_SETTINGS.announcement;

    function cupSvg(cupColor, scoopColor, label) {
      return '<svg viewBox="0 0 200 150" style="width:180px;height:135px;">' +
        '<circle cx="75" cy="68" r="24" fill="' + scoopColor + '"/>' +
        '<circle cx="125" cy="68" r="24" fill="' + scoopColor + '"/>' +
        '<circle cx="100" cy="52" r="28" fill="' + scoopColor + '"/>' +
        '<path d="M52 78H148L134 132H66L52 78Z" fill="' + cupColor + '"/>' +
        '<rect x="48" y="72" width="104" height="10" rx="5" fill="' + cupColor + '" opacity="0.85"/>' +
        '<rect x="75" y="94" width="50" height="22" rx="11" fill="#fff"/>' +
        '<text x="100" y="108" text-anchor="middle" fill="#BE1250" font-size="9" font-weight="700">' + label + '</text>' +
      '</svg>';
    }

    function setCategory(cat, btn) {
      currentCategory = cat;
      document.querySelectorAll('#cat-filters .filter-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      renderMenu();
    }

    function renderMenu() {
      const q = (document.getElementById('menu-search').value || '').trim().toLowerCase();
      const filtered = MENU_DATA.filter(item => {
        const okCat = currentCategory === 'all' || item.category === currentCategory;
        const okQ = !q || item.name.toLowerCase().includes(q) || item.shortDesc.toLowerCase().includes(q);
        return okCat && okQ && item.isPublished !== false;
      });
      const grid = document.getElementById('menu-grid');
      grid.innerHTML = filtered.map(item => \`
        <article class="menu-card">
          <div class="menu-visual">\${cupSvg(item.cupColor, item.scoopColor, 'Happy')}</div>
          <div class="menu-body">
            <div class="menu-meta">\${item.categoryLabel}</div>
            <h3>\${item.name}</h3>
            <p class="menu-desc">\${item.shortDesc}</p>
            <div class="menu-footer">
              <span class="price">฿\${item.price}</span>
              <button type="button" class="btn-primary" style="padding:8px 14px;font-size:12px;" onclick="addMenuToCart('\${item.id}')">+ เพิ่มลงตะกร้า</button>
            </div>
          </div>
        </article>\`).join('');
    }

    function addMenuToCart(id) {
      const item = MENU_DATA.find(m => m.id === id);
      if (!item) return;
      const existing = cart.find(c => c.id === id);
      if (existing) existing.quantity += 1;
      else cart.push({ id: item.id, name: item.name, detail: 'ถ้วยปกติ (1 สกู๊ป)', unitPrice: item.price, quantity: 1 });
      saveCart();
    }

    function saveCart() {
      localStorage.setItem('hs_offline_cart', JSON.stringify(cart));
      const count = cart.reduce((s, i) => s + i.quantity, 0);
      document.getElementById('cart-count').textContent = '(' + count + ')';
    }

    function renderBuilder() {
      const size = CUP_SIZES.find(s => s.id === builderState.sizeId) || CUP_SIZES[1];
      const activeScoops = Array.from({ length: size.scoops }, (_, i) => SCOOP_FLAVORS.find(f => f.id === builderState.scoops[i]) || SCOOP_FLAVORS[0]);
      const toppingSum = builderState.toppings.reduce((s, id) => s + ((TOPPINGS.find(t => t.id === id) || {}).price || 0), 0);
      const total = size.basePrice + toppingSum;

      document.getElementById('builder-size-label').textContent = size.label;
      document.getElementById('builder-price').textContent = '฿' + total;
      document.getElementById('builder-summary').textContent = 'รสชาติ: ' + activeScoops.map(s => s.name).join(' · ');
      document.getElementById('builder-add-btn').textContent = 'เพิ่มถ้วยนี้ลงตะกร้า · ฿' + total;
      document.getElementById('builder-preview').innerHTML = cupSvg(size.cupColor, activeScoops[0].color, size.scoops + ' Scoop');

      document.getElementById('builder-sizes').innerHTML = CUP_SIZES.map(s => \`
        <button type="button" class="choice-btn \${s.id === builderState.sizeId ? 'active' : ''}" onclick="builderState.sizeId='\${s.id}';renderBuilder()">
          <div>\${s.label}</div><div style="font-size:12px;color:var(--subtle);">เริ่มต้น ฿\${s.basePrice}</div>
        </button>\`).join('');

      document.getElementById('builder-scoops').innerHTML = activeScoops.map((sel, idx) => \`
        <div>
          <div style="font-size:12px;color:var(--subtle);margin-bottom:6px;">สกู๊ปที่ \${idx + 1}: <strong>\${sel.name}</strong></div>
          <div class="choice-grid">
            \${SCOOP_FLAVORS.map(f => \`
              <button type="button" class="choice-btn \${f.id === sel.id ? 'active' : ''}" onclick="builderState.scoops[\${idx}]='\${f.id}';renderBuilder()">\${f.name}</button>\`).join('')}
          </div>
        </div>\`).join('');

      document.getElementById('builder-toppings').innerHTML = TOPPINGS.map(t => \`
        <button type="button" class="choice-btn \${builderState.toppings.includes(t.id) ? 'active' : ''}" onclick="toggleBuilderTopping('\${t.id}')">
          \${t.name} (+฿\${t.price})
        </button>\`).join('');
    }

    function toggleBuilderTopping(id) {
      if (builderState.toppings.includes(id)) builderState.toppings = builderState.toppings.filter(x => x !== id);
      else builderState.toppings.push(id);
      renderBuilder();
    }

    function resetBuilder() {
      builderState = { sizeId: 'm', scoops: ['chocolate', 'strawberry', 'cookies'], toppings: ['wafer', 'fudge'] };
      renderBuilder();
    }

    function addCustomCup() {
      const size = CUP_SIZES.find(s => s.id === builderState.sizeId) || CUP_SIZES[1];
      const activeScoops = Array.from({ length: size.scoops }, (_, i) => SCOOP_FLAVORS.find(f => f.id === builderState.scoops[i]) || SCOOP_FLAVORS[0]);
      const toppingSum = builderState.toppings.reduce((s, id) => s + ((TOPPINGS.find(t => t.id === id) || {}).price || 0), 0);
      const total = size.basePrice + toppingSum;
      const cid = 'custom-' + size.id + '-' + activeScoops.map(s => s.id).join('-');
      const existing = cart.find(c => c.id === cid);
      if (existing) existing.quantity += 1;
      else cart.push({ id: cid, name: 'ถ้วยจัดเซ็ตเอง (' + size.scoops + ' สกู๊ป)', detail: activeScoops.map(s => s.name).join(' + '), unitPrice: total, quantity: 1 });
      saveCart();
      openCart();
    }

    function openCart() {
      renderCart();
      document.getElementById('cart-drawer').classList.add('open');
    }
    function closeCart() { document.getElementById('cart-drawer').classList.remove('open'); }

    function updateQty(idx, delta) {
      cart[idx].quantity += delta;
      if (cart[idx].quantity <= 0) cart.splice(idx, 1);
      saveCart();
      renderCart();
    }

    function renderCart() {
      const body = document.getElementById('cart-body');
      const foot = document.getElementById('cart-foot');
      if (cart.length === 0) {
        body.innerHTML = '<p style="text-align:center;color:var(--subtle);padding:40px 0;">ยังไม่มีสินค้าในตะกร้า</p>';
        foot.innerHTML = '';
        return;
      }
      const subtotal = cart.reduce((s, i) => s + i.unitPrice * i.quantity, 0);
      const delivery = subtotal >= STORE_SETTINGS.freeDeliveryThreshold ? 0 : STORE_SETTINGS.deliveryFee;
      const total = subtotal + delivery;

      body.innerHTML = cart.map((item, idx) => \`
        <div style="padding:12px 0;border-bottom:1px solid var(--border);display:flex;justify-content:space-between;gap:12px;">
          <div>
            <strong>\${item.name}</strong>
            <div style="font-size:12px;color:var(--subtle);">\${item.detail}</div>
            <div style="margin-top:8px;display:flex;gap:8px;align-items:center;">
              <button type="button" class="btn-outline" style="padding:2px 10px;" onclick="updateQty(\${idx}, -1)">-</button>
              <span>\${item.quantity}</span>
              <button type="button" class="btn-outline" style="padding:2px 10px;" onclick="updateQty(\${idx}, 1)">+</button>
            </div>
          </div>
          <strong>฿\${item.unitPrice * item.quantity}</strong>
        </div>\`).join('') + \`
        <div style="margin-top:16px;display:flex;flex-direction:column;gap:10px;">
          <input id="co-name" class="search-input" placeholder="ชื่อผู้สั่ง" />
          <input id="co-phone" class="search-input" placeholder="เบอร์โทรศัพท์" />
          <input id="co-loc" class="search-input" placeholder="จุดรับสินค้า / ห้องเรียน" />
        </div>\`;

      foot.innerHTML = \`
        <div style="display:flex;justify-content:space-between;font-weight:700;margin-bottom:10px;">
          <span>ยอดรวมสุทธิ (ค่าส่ง \${delivery === 0 ? 'ฟรี' : '฿' + delivery})</span>
          <span style="color:var(--accent);">฿\${total}</span>
        </div>
        <button type="button" class="btn-primary" style="width:100%;justify-content:center;" onclick="confirmOfflineOrder(\${subtotal}, \${delivery}, \${total})">ยืนยันคำสั่งซื้อ</button>\`;
    }

    function confirmOfflineOrder(subtotal, delivery, total) {
      const name = document.getElementById('co-name').value.trim();
      const phone = document.getElementById('co-phone').value.trim();
      const loc = document.getElementById('co-loc').value.trim();
      if (!name || !phone || !loc) return;
      const num = 'HS-' + Math.floor(1000 + Math.random() * 9000);
      offlineOrders.unshift({ orderNumber: num, name, phone, loc, items: [...cart], subtotal, delivery, total, createdAt: new Date().toLocaleString('th-TH'), status: 'รอรับออเดอร์' });
      localStorage.setItem('hs_offline_orders', JSON.stringify(offlineOrders));
      cart = [];
      saveCart();
      document.getElementById('cart-body').innerHTML = '<div class="card" style="background:#f0fdf4;border-color:#bbf7d0;color:#166534;"><strong>สั่งซื้อสำเร็จ #' + num + '</strong><p style="margin:6px 0 0;font-size:13px;">บันทึกคำสั่งซื้อไว้ในระบบหลังบ้านเรียบร้อยแล้ว</p></div>';
      document.getElementById('cart-foot').innerHTML = '<button type="button" class="btn-primary" style="width:100%;justify-content:center;" onclick="closeCart()">ปิดหน้าต่าง</button>';
    }

    function openAdminModal() {
      const revenue = offlineOrders.reduce((s, o) => s + o.total, 0);
      document.getElementById('admin-body').innerHTML = \`
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-bottom:16px;">
          <div class="card"><div style="font-size:12px;color:var(--subtle);">ยอดขายรวม (ออฟไลน์)</div><div style="font-size:22px;font-weight:700;">฿\${revenue}</div></div>
          <div class="card"><div style="font-size:12px;color:var(--subtle);">จำนวนออเดอร์</div><div style="font-size:22px;font-weight:700;">\${offlineOrders.length}</div></div>
        </div>
        \${offlineOrders.length === 0 ? '<p style="color:var(--subtle);text-align:center;padding:24px;">ยังไม่มีคำสั่งซื้อในเบราว์เซอร์นี้</p>' : offlineOrders.map(o => \`
          <div class="card" style="margin-bottom:10px;">
            <div style="display:flex;justify-content:space-between;"><strong>#\${o.orderNumber} · \${o.name}</strong><strong style="color:var(--accent);">฿\${o.total}</strong></div>
            <div style="font-size:12px;color:var(--subtle);margin:4px 0;">\${o.phone} · \${o.loc} · \${o.createdAt}</div>
            <div style="font-size:13px;">\${o.items.map(i => i.name + ' x' + i.quantity).join(', ')}</div>
          </div>\`).join('')}\`;
      document.getElementById('admin-modal').classList.add('open');
    }
    function closeAdminModal() { document.getElementById('admin-modal').classList.remove('open'); }

    saveCart();
    renderMenu();
    renderBuilder();
  </script>
</body>
</html>`;
}

export async function downloadStandaloneWebsiteHtml(
  menuItems: FirestoreMenuItem[],
  storeSettings: StoreSettings
): Promise<void> {
  const html = await buildStandaloneWebsiteHtml(menuItems, storeSettings);
  triggerDownload('happy-scoop-website.html', html, 'text/html;charset=utf-8;');
}

export function buildWordReportDoc(
  menuItems: FirestoreMenuItem[],
  storeSettings: StoreSettings,
  orders: OrderRecord[] = []
): string {
  const generatedAt = new Date().toLocaleString('th-TH', {
    dateStyle: 'long',
    timeStyle: 'short',
  });

  const menuRows = menuItems
    .map(
      (item, idx) => `
      <tr>
        <td style="text-align:center;">${idx + 1}</td>
        <td><strong>${escapeHtml(item.name)}</strong><br/><span style="color:#666;font-size:12px;">${escapeHtml(item.englishName)}</span></td>
        <td>${escapeHtml(item.categoryLabel)}</td>
        <td>${escapeHtml(item.shortDesc)}</td>
        <td style="text-align:right;">฿${escapeHtml(item.price)}</td>
        <td style="text-align:right;">฿${escapeHtml(item.jumboPrice)}</td>
      </tr>`
    )
    .join('');

  const validOrders = orders.filter((o) => o.status !== 'cancelled');
  const totalRevenue = validOrders.reduce((sum, o) => sum + o.total, 0);

  const ordersSection =
    orders.length > 0
      ? `
      <h2>4. สรุปคำสั่งซื้อจากระบบหลังบ้าน (ล่าสุด ${orders.length} รายการ)</h2>
      <p>ยอดขายรวมสุทธิ (ไม่รวมยกเลิก): <strong>฿${escapeHtml(totalRevenue.toLocaleString('th-TH'))}</strong></p>
      <table>
        <thead>
          <tr>
            <th>เลขออเดอร์</th>
            <th>ลูกค้า</th>
            <th>รายการสินค้า</th>
            <th>สถานะ</th>
            <th style="text-align:right;">ยอดรวม</th>
          </tr>
        </thead>
        <tbody>
          ${orders
            .map(
              (o) => `
            <tr>
              <td>#${escapeHtml(o.orderNumber)}</td>
              <td>${escapeHtml(o.customerName)} (${escapeHtml(o.phone)})</td>
              <td>${o.items.map((i) => `${escapeHtml(i.name)} × ${escapeHtml(i.quantity)}`).join(', ')}</td>
              <td>${escapeHtml(ORDER_STATUS_LABELS[o.status])}</td>
              <td style="text-align:right;">฿${escapeHtml(o.total)}</td>
            </tr>`
            )
            .join('')}
        </tbody>
      </table>`
      : '';

  return `\uFEFF<!doctype html>
<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word" lang="th">
<head>
  <meta charset="UTF-8" />
  <title>เอกสารสรุปโครงการธุรกิจ Happy Scoop Ice Cream</title>
  <style>
    body { font-family: 'TH Sarabun New', 'Noto Sans Thai', Tahoma, sans-serif; color: #2B1B17; line-height: 1.55; margin: 28px; }
    h1 { color: #BE1250; font-size: 26pt; margin-bottom: 4px; }
    h2 { color: #2B1B17; font-size: 17pt; border-bottom: 1px solid #EAE2E6; padding-bottom: 4px; margin-top: 22px; }
    p, li { font-size: 14pt; }
    table { width: 100%; border-collapse: collapse; margin-top: 10px; font-size: 13pt; }
    th, td { border: 1px solid #D8CDD1; padding: 6px 8px; text-align: left; vertical-align: top; }
    th { background: #FAF8F6; font-weight: bold; }
    .cover-box { border: 1px solid #EAE2E6; background: #FAF8F6; padding: 16px; margin-bottom: 20px; }
  </style>
</head>
<body>
  <div class="cover-box">
    <h1>Happy Scoop Ice Cream</h1>
    <p><strong>สโลแกน:</strong> ความสุข...ที่ละลายในทุกคำ · เติมความสุขให้ทุกวันของคุณ</p>
    <p><strong>ผู้จัดทำ:</strong> นายนัธวัฒน์ เพ็งแจ่ม · เลขที่ 2 · ชั้น ม.5/12</p>
    <p><strong>วันที่จัดทำเอกสาร:</strong> ${escapeHtml(generatedAt)}</p>
  </div>

  <h2>1. แนวคิดและจุดเด่นของธุรกิจ</h2>
  <ul>
    ${BRAND_HIGHLIGHTS.map(
      (h) => `<li><strong>${escapeHtml(h.title)}:</strong> ${escapeHtml(h.description)}</li>`
    ).join('')}
  </ul>

  <h2>2. เวลาให้บริการและเงื่อนไขการจัดส่ง</h2>
  <p>เวลาเปิดให้บริการ: ${escapeHtml(storeSettings.openHours)} | ค่าจัดส่ง: ฿${escapeHtml(storeSettings.deliveryFee)} (ส่งฟรีเมื่อสั่งครบ ฿${escapeHtml(storeSettings.freeDeliveryThreshold)})</p>
  <p>ประกาศประจำร้าน: ${escapeHtml(storeSettings.announcement)}</p>

  <h2>3. รายการเมนูไอศกรีมและราคา</h2>
  <table>
    <thead>
      <tr>
        <th style="width:40px;text-align:center;">ที่</th>
        <th>ชื่อเมนู</th>
        <th>หมวดหมู่</th>
        <th>รายละเอียด</th>
        <th style="text-align:right;">ปกติ</th>
        <th style="text-align:right;">จัมโบ้</th>
      </tr>
    </thead>
    <tbody>${menuRows}</tbody>
  </table>

  ${ordersSection}
</body>
</html>`;
}

export function downloadWordReportDoc(
  menuItems: FirestoreMenuItem[],
  storeSettings: StoreSettings,
  orders: OrderRecord[] = []
): void {
  const docHtml = buildWordReportDoc(menuItems, storeSettings, orders);
  triggerDownload(
    'happy-scoop-project-report.doc',
    docHtml,
    'application/msword;charset=utf-8;'
  );
}
