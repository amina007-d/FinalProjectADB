
(function(){
  function escapeHtml(s){
    return String(s).replace(/[&<>"']/g, (m)=>({
      "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#039;"
    }[m]));
  }

  function requireAdmin(){
    const u = window.API.getUser();
    if(!u){ location.href="/login.html"; return null; }
    if(u.role !== "admin"){
      window.UI.toast("Admin only", "err");
      location.href="/index.html";
      return null;
    }
    return u;
  }

  async function load(){
    window.UI.buildHeader("admin");
    const u = requireAdmin();
    if(!u) return;

    const msg = document.getElementById("msg");
    const prodTbody = document.getElementById("prodTbody");

    async function refreshProducts(){
      prodTbody.innerHTML = `<tr><td colspan="6" class="muted">Loading...</td></tr>`;
      try{
        const products = await window.API.apiFetch("/products");
        prodTbody.innerHTML = products.map(p=>{
          const cat = p.categoryId && p.categoryId.name ? p.categoryId.name : "";
          return `
            <tr>
              <td><b>${escapeHtml(p._id)}</b></td>
              <td>${escapeHtml(p.name||"")}</td>
              <td>${Number(p.price||0).toLocaleString(undefined,{maximumFractionDigits:0})} ₸</td>
              <td>${Number(p.stockQuantity||0)}</td>
              <td class="muted">${escapeHtml(cat)}</td>
              <td>
                <button class="btn secondary small" data-edit="${p._id}">Edit</button>
                <button class="btn danger small" data-del="${p._id}">Delete</button>
              </td>
            </tr>
          `;
        }).join("");

        prodTbody.querySelectorAll("[data-del]").forEach(btn=>{
          btn.addEventListener("click", async ()=>{
            const id = btn.getAttribute("data-del");
            if(!confirm("Delete product?")) return;
            try{
              await window.API.apiFetch("/products/" + id, { method:"DELETE" });
              window.UI.flash(msg, "Product deleted", "ok");
              refreshProducts();
            }catch(err){
              window.UI.flash(msg, err.message || "Delete failed", "err");
            }
          });
        });

        prodTbody.querySelectorAll("[data-edit]").forEach(btn=>{
          btn.addEventListener("click", ()=>{
            const id = btn.getAttribute("data-edit");
            document.getElementById("editId").value = id;
            document.getElementById("editPanel").scrollIntoView({behavior:"smooth"});
          });
        });

      }catch(err){
        window.UI.flash(msg, err.message || "Failed to load products", "err");
        prodTbody.innerHTML = `<tr><td colspan="6" class="muted">Failed to load.</td></tr>`;
      }
    }

    await refreshProducts();

    // Create
    document.getElementById("createForm").addEventListener("submit", async (e)=>{
      e.preventDefault();
      const body = {
        name: document.getElementById("cName").value.trim(),
        price: Number(document.getElementById("cPrice").value||0),
        stockQuantity: Number(document.getElementById("cStock").value||0),
        categoryId: document.getElementById("cCategoryId").value.trim()
      };
      try{
        const created = await window.API.apiFetch("/products", { method:"POST", body: JSON.stringify(body) });
        window.UI.flash(msg, "Created: " + created._id, "ok");
        e.target.reset();
        refreshProducts();
      }catch(err){
        window.UI.flash(msg, err.message || "Create failed", "err");
      }
    });

    // Update
    document.getElementById("editForm").addEventListener("submit", async (e)=>{
      e.preventDefault();
      const id = document.getElementById("editId").value.trim();
      if(!id) return window.UI.flash(msg, "Provide product id to update.", "err");
      const body = {};
      const name = document.getElementById("eName").value.trim();
      const price = document.getElementById("ePrice").value;
      const stock = document.getElementById("eStock").value;
      const catId = document.getElementById("eCategoryId").value.trim();
      if(name) body.name = name;
      if(price !== "") body.price = Number(price);
      if(stock !== "") body.stockQuantity = Number(stock);
      if(catId) body.categoryId = catId;

      try{
        const updated = await window.API.apiFetch("/products/" + id, { method:"PUT", body: JSON.stringify(body) });
        window.UI.flash(msg, "Updated: " + updated._id, "ok");
        refreshProducts();
      }catch(err){
        window.UI.flash(msg, err.message || "Update failed", "err");
      }
    });

    // Stock decrease
    document.getElementById("stockForm").addEventListener("submit", async (e)=>{
      e.preventDefault();
      const id = document.getElementById("sId").value.trim();
      const q = Number(document.getElementById("sQty").value||0);
      if(!id || q<=0) return window.UI.flash(msg, "Provide product id and quantity > 0.", "err");
      try{
        await window.API.apiFetch("/products/" + id + "/decrease-stock", { method:"PATCH", body: JSON.stringify({ quantity: q }) });
        window.UI.flash(msg, "Stock updated", "ok");
        refreshProducts();
      }catch(err){
        window.UI.flash(msg, err.message || "Stock update failed", "err");
      }
    });

    // Order ops
    document.getElementById("markPaidBtn").addEventListener("click", async ()=>{
      try{
        const r = await window.API.apiFetch("/orders/mark-paid", { method:"PATCH" });
        window.UI.flash(msg, "Orders updated. modifiedCount=" + (r.modifiedCount ?? ""), "ok");
      }catch(err){
        window.UI.flash(msg, err.message || "Operation failed", "err");
      }
    });

    document.getElementById("deleteCancelledBtn").addEventListener("click", async ()=>{
      if(!confirm("Delete all cancelled orders?")) return;
      try{
        const r = await window.API.apiFetch("/orders/cancelled", { method:"DELETE" });
        window.UI.flash(msg, "Deleted cancelled orders. deletedCount=" + (r.deletedCount ?? ""), "ok");
      }catch(err){
        window.UI.flash(msg, err.message || "Operation failed", "err");
      }
    });

    document.getElementById("statusForm").addEventListener("submit", async (e)=>{
      e.preventDefault();
      const id = document.getElementById("oId").value.trim();
      const status = document.getElementById("oStatus").value;
      if(!id) return window.UI.flash(msg, "Provide order id.", "err");
      try{
        const o = await window.API.apiFetch("/orders/" + id + "/status", { method:"PATCH", body: JSON.stringify({ status }) });
        window.UI.flash(msg, "Order updated: " + o._id + " -> " + o.status, "ok");
      }catch(err){
        window.UI.flash(msg, err.message || "Update failed", "err");
      }
    });

    // Stats
    document.getElementById("statsBtn").addEventListener("click", async ()=>{
      const out = document.getElementById("statsOut");
      out.innerHTML = "";
      try{
        const rows = await window.API.apiFetch("/stats/top-products");
        if(!rows.length){
          out.innerHTML = `<div class="muted">No stats yet.</div>`;
          return;
        }
        out.innerHTML = `
          <table class="table">
            <thead><tr><th>Product</th><th>Total sold</th></tr></thead>
            <tbody>
              ${rows.map(r=>`<tr><td>${escapeHtml(r.productName||r.productId)}</td><td>${Number(r.totalSold||0)}</td></tr>`).join("")}
            </tbody>
          </table>
        `;
      }catch(err){
        out.innerHTML = `<div class="alert err">Stats endpoint not available: ${escapeHtml(err.message)}</div>`;
      }
    });
  }

  window.AdminPage = { load };
})();
