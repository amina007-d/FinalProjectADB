(function () {
  const $ = (s) => document.querySelector(s);

  function q(name) {
    const url = new URL(location.href);
    return url.searchParams.get(name);
  }

  function escapeHtml(s) {
    return String(s).replace(/[&<"'>]/g, (m) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#039;" }[m])
    );
  }

  function fmtMoney(v) {
    const n = Number(v || 0);
    return n.toLocaleString(undefined, { maximumFractionDigits: 0 });
  }

  function buildSpecsTable(specs) {
    if (!specs || typeof specs !== "object") return "";
    // Hide option-like keys from the table
    const hidden = new Set(["colors", "storageOptions", "memoryOptions", "images"]);
    const entries = Object.entries(specs).filter(([k, v]) => !hidden.has(k) && v !== undefined && v !== null && v !== "");
    if (entries.length === 0) return "";
    return `
      <div class="specs">
        <div class="specs-title">Specifications</div>
        <div class="specs-list">
          ${entries
            .map(([k, v]) => {
              const key = escapeHtml(String(k));
              const val = escapeHtml(Array.isArray(v) ? v.join(", ") : String(v));
              return `<div class="spec-row"><div class="spec-k">${key}</div><div class="spec-dots"></div><div class="spec-v">${val}</div></div>`;
            })
            .join("")}
        </div>
      </div>
    `;
  }

  function buildOptions(specs) {
    if (!specs || typeof specs !== "object") return "";
    const colors = Array.isArray(specs.colors) ? specs.colors : [];
    const storage = Array.isArray(specs.storageOptions)
      ? specs.storageOptions
      : Array.isArray(specs.memoryOptions)
        ? specs.memoryOptions
        : [];

    const colorUi = colors.length
      ? `
        <div class="opt-block">
          <div class="opt-label">Color</div>
          <div class="opt-row" id="colorRow">
            ${colors
              .map((c, i) => `<button type="button" class="opt-chip ${i === 0 ? "active" : ""}" data-color="${escapeHtml(c)}">${escapeHtml(c)}</button>`)
              .join("")}
          </div>
        </div>
      `
      : "";

    const storageUi = storage.length
      ? `
        <div class="opt-block">
          <div class="opt-label">Storage</div>
          <div class="opt-row" id="storageRow">
            ${storage
              .map((s, i) => `<button type="button" class="opt-chip ${i === 0 ? "active" : ""}" data-storage="${escapeHtml(s)}">${escapeHtml(s)}</button>`)
              .join("")}
          </div>
        </div>
      `
      : "";

    return `${colorUi}${storageUi}`;
  }

  async function load() {
    window.UI.buildHeader("catalog");
    const msg = $("#msg");
    const wrap = $("#wrap");
    const id = q("id");

    if (!id) {
      window.UI.flash(msg, "No product id in URL.", "err");
      return;
    }

    try {
      const [categories, product] = await Promise.all([
        window.API.apiFetch("/categories").catch(() => []),
        window.API.apiFetch("/products/" + id)
      ]);

      const categoryMap = new Map((categories || []).map((c) => [String(c._id), c.name]));
      const catName =
        product?.categoryId && typeof product.categoryId === "object" && product.categoryId.name
          ? product.categoryId.name
          : categoryMap.get(String(product?.categoryId)) || "Unknown";

      const stock = Number(product.stockQuantity || 0);
      const price = fmtMoney(product.price);
      const brand = product.brand ? escapeHtml(product.brand) : "";

      wrap.innerHTML = `
        <div class="breadcrumbs"><a href="/index.html">Catalog</a> <span>›</span> <span>${escapeHtml(catName)}</span></div>

        <div class="product-layout">
          <div class="product-media panel">
            <img class="product-img" src="${escapeHtml(window.UI.imgSrc(product.imageUrl || ""))}" alt="${escapeHtml(product.name || "Product")}" onerror="this.onerror=null;this.src='/img/placeholder.svg';" />
          </div>

          <div class="product-info panel">
            <div class="product-title">${escapeHtml(product.name || "Unnamed")}</div>
            <div class="product-sub">${brand}${brand ? " • " : ""}<span class="muted">${escapeHtml(catName)}</span> • <span class="muted">In stock:</span> <b>${stock}</b></div>

            <div class="product-price">${price} ₸</div>
            <div class="muted" style="max-width:640px">${escapeHtml(product.description || "")}</div>

            ${buildOptions(product.specifications)}

            <div class="buy-row">
              <div class="qty">
                <button class="qty-btn" type="button" id="qtyDec">−</button>
                <input id="qty" class="qty-input" type="number" min="1" value="1" />
                <button class="qty-btn" type="button" id="qtyInc">+</button>
              </div>
              <button id="addBtn" class="btn">Add to cart</button>
              <a class="btn secondary" href="/index.html">Back</a>
            </div>

            ${buildSpecsTable(product.specifications)}
          </div>
        </div>

        <div class="panel" style="margin-top:16px">
          <div class="section-title" style="margin-top:0">Reviews</div>
          <form id="reviewForm" class="row" style="align-items:stretch">
            <input id="comment" class="input" placeholder="Write a review…" />
            <button class="btn" type="submit">Send</button>
          </form>
          <div id="reviews" style="margin-top:12px"></div>
        </div>
      `;

      // Option chips behavior (cosmetic only)
      wrap.querySelectorAll(".opt-chip").forEach((btn) => {
        btn.addEventListener("click", () => {
          const row = btn.parentElement;
          row.querySelectorAll(".opt-chip").forEach((b) => b.classList.remove("active"));
          btn.classList.add("active");
        });
      });

      // Qty controls
      const qtyEl = $("#qty");
      $("#qtyInc")?.addEventListener("click", () => {
        qtyEl.value = String(Math.max(1, Number(qtyEl.value || 1) + 1));
      });
      $("#qtyDec")?.addEventListener("click", () => {
        qtyEl.value = String(Math.max(1, Number(qtyEl.value || 1) - 1));
      });

      // Add to cart
      $("#addBtn")?.addEventListener("click", () => {
        const user = window.API.getUser();
        if (!user) {
          location.href = "/login.html";
          return;
        }
        const qty = Math.max(1, parseInt(String(qtyEl.value || "1"), 10) || 1);
        if (stock <= 0) {
          window.UI.toast("Out of stock", "err");
          return;
        }
        window.UI.cartAdd(product, qty);
        window.UI.updateCartBadge?.();
        window.UI.toast("Added to cart", "ok");
      });

      // Reviews
      let current = product;
      function renderReviews(p) {
        const user = window.API.getUser();
        const isAdmin = user && user.role === "admin";
        const list = $("#reviews");
        const items = (p.reviews || []).slice().reverse();
        if (items.length === 0) {
          list.innerHTML = `<div class="muted">No reviews yet.</div>`;
          return;
        }
        list.innerHTML = items
          .map((r) => {
            const date = r.createdAt ? new Date(r.createdAt).toLocaleString() : "";
            const del = isAdmin ? `<button class="btn danger small" data-del="${r._id}">Delete</button>` : "";
            return `
              <div class="review">
                <div class="review-main">
                  <div class="review-text">${escapeHtml(r.comment || "")}</div>
                  <div class="muted" style="font-size:12px">${escapeHtml(date)}</div>
                </div>
                ${isAdmin ? `<div class="review-actions">${del}</div>` : ""}
              </div>
            `;
          })
          .join("");

        if (isAdmin) {
          list.querySelectorAll("[data-del]").forEach((btn) => {
            btn.addEventListener("click", async () => {
              const rid = btn.getAttribute("data-del");
              if (!confirm("Delete this review?")) return;
              try {
                const updated = await window.API.apiFetch(`/products/${p._id}/reviews/${rid}`, { method: "DELETE" });
                current = updated;
                renderReviews(current);
              } catch (err) {
                window.UI.toast(err.message || "Failed to delete review", "err");
              }
            });
          });
        }
      }

      renderReviews(current);

      $("#reviewForm")?.addEventListener("submit", async (e) => {
        e.preventDefault();
        const user = window.API.getUser();
        if (!user) {
          location.href = "/login.html";
          return;
        }
        const comment = String($("#comment").value || "").trim();
        if (comment.length < 2) {
          window.UI.toast("Review is too short", "err");
          return;
        }
        try {
          const updated = await window.API.apiFetch(`/products/${id}/reviews`, {
            method: "POST",
            body: JSON.stringify({ comment })
          });
          current = updated;
          $("#comment").value = "";
          renderReviews(current);
        } catch (err) {
          window.UI.toast(err.message || "Failed to add review", "err");
        }
      });
    } catch (err) {
      window.UI.flash(msg, err.message || "Failed to load product", "err");
    }
  }

  window.ProductPage = { load };
})();
