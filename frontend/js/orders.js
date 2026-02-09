
(function(){
  function escapeHtml(s){
    return String(s).replace(/[&<>"']/g, (m)=>({
      "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#039;"
    }[m]));
  }

  async function load(){
    window.UI.buildHeader("orders");
    const user = window.API.getUser();
    if(!user){ location.href="/login.html"; return; }

    const msg = document.getElementById("msg");
    const tbody = document.getElementById("tbody");

    let orders=[];
    try{
      orders = await window.API.apiFetch("/orders/my");
    }catch(err){
      window.UI.flash(msg, err.message || "Failed to load orders", "err");
      return;
    }

    if(!orders.length){
      tbody.innerHTML = `<tr><td colspan="5" class="muted">No orders yet.</td></tr>`;
      return;
    }

    tbody.innerHTML = orders.map(o=>{
      const date = o.createdAt ? new Date(o.createdAt).toLocaleString() : "";
      const items = (o.items||[]).map(i=>`${escapeHtml(i.productId)} × ${i.quantity}`).join("<br>");
      const status = String(o.status||"");
      const pillClass = status === "paid" ? "paid" : (status === "shipped" ? "shipped" : "pending");
      const canPay = status === "pending";
      return `
        <tr>
          <td><b>${escapeHtml(o._id)}</b><div class="muted">${escapeHtml(date)}</div></td>
          <td><span class="status-pill ${pillClass}">${escapeHtml(status||"")}</span></td>
          <td>$ ${Number(o.totalPrice||0).toFixed(2)}</td>
          <td class="muted">${items || "-"}</td>
          <td style="white-space:nowrap">
            ${canPay ? `
              <select class="select" data-pay-method="${o._id}" style="margin-right:8px">
                <option value="card">Bank card</option>
                <option value="kaspi">Kaspi</option>
                <option value="cash">Cash on delivery</option>
              </select>
              <button class="btn small" data-pay="${o._id}">Pay</button>
              <div class="muted" style="font-size:12px;margin-top:6px">The backend will set status to <b>paid</b>.</div>
            ` : ``}
            <button class="btn danger small" data-del="${o._id}" style="margin-left:${canPay?0:0}px">Delete</button>
          </td>
        </tr>
      `;
    }).join("");

    tbody.querySelectorAll("[data-del]").forEach(btn=>{
      btn.addEventListener("click", async ()=>{
        const id = btn.getAttribute("data-del");
        if(!confirm("Delete this order?")) return;
        try{
          await window.API.apiFetch("/orders/" + id, { method:"DELETE" });
          location.reload();
        }catch(err){
          window.UI.flash(msg, err.message || "Failed to delete order", "err");
        }
      });
    });

    // Pay order
    tbody.querySelectorAll("[data-pay]").forEach(btn=>{
      btn.addEventListener("click", async ()=>{
        const id = btn.getAttribute("data-pay");
        const method = (tbody.querySelector(`[data-pay-method="${id}"]`)||{}).value || "card";
        if(!confirm(`Proceed payment via: ${method}?`)) return;
        try{
          await window.API.apiFetch(`/orders/${id}/pay`, { method:"PATCH" });
          location.reload();
        }catch(err){
          window.UI.flash(msg, err.message || "Payment failed", "err");
        }
      });
    });
  }

  window.OrdersPage = { load };
})();
