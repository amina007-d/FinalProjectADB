(function () {
  const $ = (s) => document.querySelector(s);

  const state = {
    q: "",
    categoryId: "",
    min: "",
    max: "",
    sort: ""
  };

  let products = [];
  let categories = [];
  let categoryMap = new Map();

  function safeCategoryId(p) {
    if (!p || !p.categoryId) return "";
    if (typeof p.categoryId === "string") return p.categoryId;
    return p.categoryId._id || "";
  }

  function safeCategoryName(p) {
    if (!p || !p.categoryId) return "Unknown";
    if (typeof p.categoryId === "object" && p.categoryId.name) return p.categoryId.name;
    const id = safeCategoryId(p);
    return categoryMap.get(id) || "Unknown";
  }

  function renderCategories() {
    const select = $("#categoryFilter");
    const chips = $("#categoryChips");

    select.innerHTML = `<option value="">All</option>` + categories
      .map(c => `<option value="${c._id}">${escapeHtml(c.name)}</option>`)
      .join("");

    categoryMap = new Map(categories.map(c => [c._id, c.name]));

    chips.innerHTML = categories
      .map(c => `<button class="chip" type="button" data-id="${c._id}">${escapeHtml(c.name)}</button>`)
      .join("");

    setActiveChip(state.categoryId);

    chips.querySelectorAll(".chip").forEach(btn => {
      btn.addEventListener("click", () => {
        state.categoryId = btn.dataset.id || "";
        select.value = state.categoryId;
        setActiveChip(state.categoryId);
        renderProducts();
      });
    });
  }

  function setActiveChip(categoryId) {
    const chips = $("#categoryChips");
    if (!chips) return;
    chips.querySelectorAll(".chip").forEach(ch => {
      const id = ch.getAttribute("data-id");
      ch.classList.toggle("active", !!categoryId && id === categoryId);
    });
  }

  function getFiltered() {
    let list = [...products];

    // category filter
    if (state.categoryId) {
      list = list.filter(p => safeCategoryId(p) === state.categoryId);
    }

    // search
    if (state.q) {
      const q = state.q.trim().toLowerCase();
      list = list.filter(p => (p.name || "").toLowerCase().includes(q));
    }

    // price range
    const min = state.min !== "" ? Number(state.min) : null;
    const max = state.max !== "" ? Number(state.max) : null;

    if (min !== null && !Number.isNaN(min)) {
      list = list.filter(p => Number(p.price || 0) >= min);
    }
    if (max !== null && !Number.isNaN(max)) {
      list = list.filter(p => Number(p.price || 0) <= max);
    }

    // sorting
    switch (state.sort) {
      case "price_asc":
        list.sort((a, b) => Number(a.price || 0) - Number(b.price || 0));
        break;
      case "price_desc":
        list.sort((a, b) => Number(b.price || 0) - Number(a.price || 0));
        break;
      case "name_asc":
        list.sort((a, b) => String(a.name || "").localeCompare(String(b.name || "")));
        break;
      case "name_desc":
        list.sort((a, b) => String(b.name || "").localeCompare(String(a.name || "")));
        break;
    }

    return list;
  }

  function renderProducts() {
    const grid = $("#products");
    const msg = $("#msg");
    msg.style.display = "none";

    const list = getFiltered();
    grid.innerHTML = "";

    if (list.length === 0) {
      const empty = document.createElement("div");
      empty.className = "panel";
      empty.style.gridColumn = "span 12";
      empty.innerHTML = `<b>No products</b><div class="muted">Try different filters.</div>`;
      grid.appendChild(empty);
      return;
    }

    list.forEach(p => {
      const stock = typeof p.stockQuantity === "number" ? p.stockQuantity : 0;
      const catName = safeCategoryName(p);

      const card = document.createElement("div");
      card.className = "card";
      card.innerHTML = `
        <div class="card-media">
          <img class="card-img" src="${escapeHtml(window.UI.imgSrc(p.imageUrl || ""))}" alt="${escapeHtml(p.name || "Product")}" loading="lazy" onerror="this.onerror=null;this.src='/img/placeholder.svg';"/>
        </div>
        <div class="card-body">
          <div class="card-title">${escapeHtml(p.name || "Unnamed")}</div>
          <div class="card-meta">
            <span class="kv"><b>Category:</b> ${escapeHtml(catName)}</span>
            <span class="kv"><b>Stock:</b> ${stock}</span>
          </div>
          <div class="price">${Number(p.price || 0).toLocaleString(undefined,{maximumFractionDigits:0})} ₸</div>
          <div class="row">
            <a class="btn secondary" href="/product.html?id=${p._id}">View</a>
            <button class="btn" data-add="${p._id}">Add to cart</button>
          </div>
        </div>
      `;

      grid.appendChild(card);
    });

    // add-to-cart handlers
    grid.querySelectorAll("[data-add]").forEach(btn => {
      btn.addEventListener("click", () => {
        const user = window.API.getUser();
        if (!user) {
          location.href = "/login.html";
          return;
        }
        const id = btn.getAttribute("data-add");
        const p = products.find(x => x._id === id);
        if (!p) return;

        if ((p.stockQuantity || 0) <= 0) {
          window.UI.toast?.("Out of stock", "err");
          return;
        }
        window.UI.cartAdd(p, 1);
        window.UI.updateCartBadge?.();
        window.UI.toast?.("Added to cart", "ok");
      });
    });
  }

  function bindEvents() {
    $("#searchInput")?.addEventListener("input", (e) => {
      state.q = e.target.value || "";
      renderProducts();
    });

    $("#categoryFilter")?.addEventListener("change", (e) => {
      state.categoryId = e.target.value || "";
      setActiveChip(state.categoryId);
      renderProducts();
    });

    $("#priceMin")?.addEventListener("input", (e) => {
      state.min = e.target.value;
      renderProducts();
    });

    $("#priceMax")?.addEventListener("input", (e) => {
      state.max = e.target.value;
      renderProducts();
    });

    $("#sort")?.addEventListener("change", (e) => {
      state.sort = e.target.value || "";
      renderProducts();
    });

    $("#resetFilters")?.addEventListener("click", () => {
      state.q = "";
      state.categoryId = "";
      state.min = "";
      state.max = "";
      state.sort = "";

      $("#searchInput").value = "";
      $("#categoryFilter").value = "";
      $("#priceMin").value = "";
      $("#priceMax").value = "";
      $("#sort").value = "";

      setActiveChip("");
      renderProducts();
    });
  }

  async function load() {
    window.UI.buildHeader("catalog");
    bindEvents();

    const msg = $("#msg");
    try {
      // load categories for filters
      categories = await window.API.apiFetch("/categories");

      // load products (with populated category)
      products = await window.API.apiFetch("/products");

      renderCategories();
      renderProducts();
    } catch (err) {
      window.UI.flash(msg, err.message || "Failed to load catalog", "err");
    }
  }

  function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, (m) => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#039;"
    }[m]));
  }

  window.Catalog = { load };
})();
