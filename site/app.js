(() => {
  const FALLBACK_DATA = {
    siteName: "Shopee-Catalog",
    updatedAt: "ตัวอย่างข้อมูล (รันผ่านเว็บเซิร์ฟเวอร์หรือ Cloudflare Pages เพื่อโหลด data.json)",
    categories: [
      { id: "ev-car", name: "ของแต่งรถ & อุปกรณ์ในรถ", group: "ยานยนต์", emoji: "🚗", description: "คัดเฉพาะของตรงรุ่น ยอดขายดี รีวิวแน่น" },
      { id: "desk-setup", name: "จัดโต๊ะคอม & แกดเจ็ต", group: "ไอที & ทำงาน", emoji: "💻", description: "ไฟหน้าจอ แขนจับจอ คีย์บอร์ดไร้สาย" }
    ],
    products: [
      {
        id: "fallback-1",
        catId: "ev-car",
        subcat: "ภายใน",
        title: "พรมปูพื้นรถยนต์ TPE 3D ตรงรุ่น กันน้ำ ไม่มีกลิ่น ขอบยกสูง",
        price: 1290,
        originalPrice: 1890,
        sold: 1350,
        rating: 4.9,
        pinned: true,
        voucher: "ส่งฟรี",
        note: "ตัวอย่างสินค้าเมื่อเปิดแบบไฟล์โลคอล",
        image: "",
        url: "https://shopee.co.th/",
        updated: "วันนี้"
      }
    ]
  };

  let DATA = FALLBACK_DATA;
  const state = {
    catId: null,
    subcat: "ทั้งหมด",
    sortBy: "recommended",
    search: ""
  };

  // Theme setup
  const savedTheme = localStorage.getItem("sc_theme");
  const prefersDark = window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches;
  applyTheme(savedTheme || (prefersDark ? "dark" : "light"));

  function applyTheme(theme) {
    document.documentElement.setAttribute("data-theme", theme);
    localStorage.setItem("sc_theme", theme);
    const sun = document.getElementById("iconSun");
    const moon = document.getElementById("iconMoon");
    if (sun && moon) {
      sun.style.display = theme === "dark" ? "block" : "none";
      moon.style.display = theme === "dark" ? "none" : "block";
    }
  }

  document.getElementById("themeToggle")?.addEventListener("click", () => {
    const curr = document.documentElement.getAttribute("data-theme") || "light";
    applyTheme(curr === "dark" ? "light" : "dark");
  });

  // Search
  const searchInput = document.getElementById("searchInput");
  searchInput?.addEventListener("input", (e) => {
    state.search = e.target.value.trim().toLowerCase();
    render();
  });

  // Helpers
  const esc = (str = "") =>
    String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");

  const fmtPrice = (n) => "฿" + Number(n || 0).toLocaleString("th-TH");
  const fmtSold = (n) => {
    const num = Number(n || 0);
    if (num >= 1000) return (num / 1000).toFixed(1).replace(/\.0$/, "") + "พัน";
    return String(num);
  };
  const calcDiscount = (price, orig) => {
    if (!orig || orig <= price) return 0;
    return Math.round((1 - price / orig) * 100);
  };

  // Clean URL helpers
  const isFileProtocol = location.protocol === "file:";
  const getHomeUrl = () => (isFileProtocol ? "index.html" : "/");
  const getCategoryUrl = (id) =>
    isFileProtocol ? `category.html?c=${encodeURIComponent(id)}` : `/c/${encodeURIComponent(id)}`;

  function detectCategoryIdFromUrl() {
    const params = new URLSearchParams(location.search);
    const fromQuery = params.get("c");
    if (fromQuery) return fromQuery.trim();

    const segments = location.pathname.split("/").filter(Boolean);
    if (!segments.length) return null;
    if (segments[0] === "c" && segments[1]) return decodeURIComponent(segments[1]);
    const first = decodeURIComponent(segments[0]);
    if (first === "index.html" || first === "category.html" || first === "category") return null;
    return first;
  }

  function syncRouteFromUrl() {
    const pageType = document.body.getAttribute("data-page");
    const catId = detectCategoryIdFromUrl();
    state.catId = pageType === "category" || catId ? catId : null;
    state.subcat = "ทั้งหมด";
    state.sortBy = "recommended";
    render();
  }

  // Render Product Card
  function renderProductCard(p) {
    const disc = calcDiscount(p.price, p.originalPrice);
    const imgHtml = p.image
      ? `<img src="${esc(p.image)}" alt="${esc(p.title)}" loading="lazy" referrerpolicy="no-referrer" onerror="this.outerHTML='<div class=img-placeholder>🛍️ ไม่มีรูปภาพ</div>'" />`
      : `<div class="img-placeholder">🛍️ ${esc(p.subcat || "Shopee")}</div>`;

    return `
      <article class="product-card">
        <div class="product-img-wrap">
          ${imgHtml}
          ${disc > 0 ? `<span class="badge badge-discount">-${disc}%</span>` : ""}
          ${p.pinned ? `<span class="badge badge-pin">📌 แนะนำ</span>` : ""}
          ${p.voucher ? `<span class="badge badge-voucher">${esc(p.voucher)}</span>` : ""}
        </div>
        <div class="product-body">
          <h3 class="product-title" title="${esc(p.title)}">${esc(p.title)}</h3>
          <div class="product-price-row">
            <span class="product-price">${fmtPrice(p.price)}</span>
            ${p.originalPrice > p.price ? `<span class="product-orig">${fmtPrice(p.originalPrice)}</span>` : ""}
          </div>
          <div class="product-meta">
            <span>${p.rating ? `★ ${p.rating}` : ""}${p.rating && p.sold ? " · " : ""}${p.sold ? `ขายแล้ว ${fmtSold(p.sold)}` : ""}</span>
            <span>${esc(p.updated || "")}</span>
          </div>
          ${p.note ? `<div class="product-note">💬 ${esc(p.note)}</div>` : ""}
          <a class="buy-btn" href="${esc(p.url)}" target="_blank" rel="nofollow sponsored noopener">
            ดูราคาล่าสุดที่ Shopee ↗
          </a>
        </div>
      </article>
    `;
  }

  // Render Home
  function renderHome() {
    const products = DATA.products || [];
    const categories = DATA.categories || [];

    if (state.search) {
      const matched = products.filter((p) =>
        (p.title || "").toLowerCase().includes(state.search) ||
        (p.subcat || "").toLowerCase().includes(state.search) ||
        (p.note || "").toLowerCase().includes(state.search)
      );
      return `
        <section class="section">
          <div class="section-head">
            <div>
              <h2 class="section-title">ผลการค้นหา "${esc(state.search)}"</h2>
              <p class="section-sub">พบ ${matched.length} รายการ</p>
            </div>
          </div>
          <div class="product-grid">
            ${matched.length ? matched.map(renderProductCard).join("") : `<div class="empty-state">ไม่พบสินค้าที่ตรงกับคำค้นหา</div>`}
          </div>
        </section>
      `;
    }

    const groups = [...new Set(categories.map((c) => c.group || "หมวดหมู่สินค้า"))];

    return `
      <section class="hero hero-minimal">
        <div class="hero-badge">Curated from Shopee · อัปเดต ${esc(DATA.updatedAt || "วันนี้")}</div>
        <h1>เลือกหมวดหมู่สินค้า</h1>
        <p>คัดเฉพาะของดี รีวิวแน่น แยกหมวดหมู่ชัดเจน หาของง่าย กดเข้าไปดูสินค้าในแต่ละหมวดได้เลย</p>
      </section>

      ${groups.map((group) => {
        const groupCats = categories.filter((c) => (c.group || "หมวดหมู่สินค้า") === group);
        return `
          <section class="section">
            <h2 class="section-label">${esc(group)}</h2>
            <div class="cat-grid">
              ${groupCats.map((c) => {
                const count = products.filter((p) => p.catId === c.id).length;
                return `
                  <a class="cat-card" href="${getCategoryUrl(c.id)}">
                    <div class="cat-top">
                      <span class="cat-emoji">${esc(c.emoji || "📦")}</span>
                      <span class="cat-count">${count} ชิ้น</span>
                    </div>
                    <h3>${esc(c.name)}</h3>
                    <p>${esc(c.description || "")}</p>
                    <span class="cat-link">ดูสินค้าในหมวดนี้ →</span>
                  </a>
                `;
              }).join("")}
            </div>
          </section>
        `;
      }).join("")}
    `;
  }

  // Render Category View
  function renderCategory() {
    const cat = (DATA.categories || []).find((c) => c.id === state.catId);
    if (!cat) {
      document.title = "ไม่พบหมวดหมู่ | Shopee-Catalog";
      return `
        <div class="empty-state">
          ไม่พบหมวดหมู่ "${esc(state.catId || "")}"<br /><br />
          <a href="${getHomeUrl()}" class="cat-link">← กลับไปหน้าหมวดหมู่ทั้งหมด</a>
        </div>
      `;
    }

    document.title = `${cat.name} | Shopee-Catalog`;

    const allInCat = (DATA.products || []).filter((p) => p.catId === cat.id);
    const subcats = ["ทั้งหมด", ...new Set(allInCat.map((p) => p.subcat).filter(Boolean))];
    const pinnedInCat = allInCat.filter((p) => p.pinned);

    let list = allInCat;
    if (state.subcat !== "ทั้งหมด") {
      list = list.filter((p) => p.subcat === state.subcat);
    }
    if (state.search) {
      list = list.filter((p) =>
        (p.title || "").toLowerCase().includes(state.search) ||
        (p.note || "").toLowerCase().includes(state.search)
      );
    }

    list = [...list].sort((a, b) => {
      if (state.sortBy === "price-asc") return (a.price || 0) - (b.price || 0);
      if (state.sortBy === "price-desc") return (b.price || 0) - (a.price || 0);
      if (state.sortBy === "sold") return (b.sold || 0) - (a.sold || 0);
      if (state.sortBy === "rating") return (b.rating || 0) - (a.rating || 0);
      return (b.pinned ? 1 : 0) - (a.pinned ? 1 : 0) || (b.sold || 0) - (a.sold || 0);
    });

    return `
      <nav class="breadcrumb" aria-label="Breadcrumb">
        <a href="${getHomeUrl()}">หน้าแรก</a>
        <span>/</span>
        <span>${esc(cat.group || "หมวดหมู่")}</span>
        <span>/</span>
        <strong>${esc(cat.name)}</strong>
      </nav>

      <section class="cat-hero">
        <h1>${esc(cat.emoji || "")} ${esc(cat.name)}</h1>
        <p>${esc(cat.description || "")}</p>
      </section>

      ${pinnedInCat.length && state.subcat === "ทั้งหมด" && !state.search ? `
        <section class="pin-box">
          <div class="section-head">
            <div>
              <h2 class="section-title">📌 แอดมินแนะนำในหมวดนี้</h2>
              <p class="section-sub">คัดเน้นๆ คุณภาพดี คุ้มราคา</p>
            </div>
          </div>
          <div class="product-grid">
            ${pinnedInCat.map(renderProductCard).join("")}
          </div>
        </section>
      ` : ""}

      <section class="section">
        <div class="toolbar">
          <div class="tabs" role="tablist">
            ${subcats.map((sub) => `
              <button type="button" class="tab ${state.subcat === sub ? "active" : ""}" data-subcat="${esc(sub)}">
                ${esc(sub)}
              </button>
            `).join("")}
          </div>
          <div class="sort-wrap">
            <label for="sortSelect">เรียงตาม:</label>
            <select id="sortSelect" class="sort-select">
              <option value="recommended" ${state.sortBy === "recommended" ? "selected" : ""}>แนะนำ</option>
              <option value="sold" ${state.sortBy === "sold" ? "selected" : ""}>ขายดีที่สุด</option>
              <option value="price-asc" ${state.sortBy === "price-asc" ? "selected" : ""}>ราคาต่ำ → สูง</option>
              <option value="price-desc" ${state.sortBy === "price-desc" ? "selected" : ""}>ราคาสูง → ต่ำ</option>
              <option value="rating" ${state.sortBy === "rating" ? "selected" : ""}>คะแนนสูงสุด</option>
            </select>
          </div>
        </div>

        <div class="product-grid">
          ${list.length ? list.map(renderProductCard).join("") : `<div class="empty-state">ยังไม่มีสินค้าในหมวดนี้</div>`}
        </div>
      </section>
    `;
  }

  function render() {
    const app = document.getElementById("app");
    if (!app) return;
    app.innerHTML = state.catId ? renderCategory() : renderHome();

    // Bind dynamic events
    app.querySelectorAll("[data-subcat]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.subcat = btn.getAttribute("data-subcat");
        render();
      });
    });

    const sortSel = document.getElementById("sortSelect");
    sortSel?.addEventListener("change", (e) => {
      state.sortBy = e.target.value;
      render();
    });
  }

  // Load /data.json
  async function init() {
    try {
      const dataUrl = isFileProtocol ? "./data.json" : "/data.json";
      const res = await fetch(dataUrl, { cache: "no-cache" });
      if (res.ok) {
        DATA = await res.json();
      }
    } catch (_) {
      // Uses FALLBACK_DATA when opened via file://
    }
    syncRouteFromUrl();
  }

  init();
})();
