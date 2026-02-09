(function () {
  function escapeHtml(s) {
    return String(s).replace(/[&<>"]/g, (m) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[m] || m)
    );
  }

  function fmtDate(d) {
    try {
      return new Date(d).toLocaleString();
    } catch {
      return "";
    }
  }

  async function load() {
    window.UI.buildHeader("profile");
    const jwtUser = window.API.getUser();
    const box = document.getElementById("box");

    if (!jwtUser) {
      box.innerHTML = `<div class="alert err">Not logged in. <a href="/login.html"><b>Login</b></a></div>`;
      return;
    }

    let me = null;
    let orders = [];
    try {
      me = await window.API.apiFetch("/auth/me");
    } catch {
      me = null;
    }

    try {
      orders = await window.API.apiFetch("/orders/my");
    } catch {
      orders = [];
    }

    const totalOrders = orders.length;
    const paidOrders = orders.filter((o) => o.status === "paid").length;
    const pendingOrders = orders.filter((o) => o.status === "pending").length;
    const spent = orders
      .filter((o) => o.status === "paid")
      .reduce((s, o) => s + Number(o.totalPrice || 0), 0);

    box.innerHTML = `
      <div class="panel">
        <div class="section-title" style="margin-top:0">Account</div>
        <div class="muted">Your profile, stats and orders — all in one place.</div>

        <div class="hr"></div>

        <div class="grid" style="gap:14px">
          <div class="card" style="grid-column: span 5">
            <div class="card-body">
              <div class="card-title">Profile details</div>
              <div class="kv"><b>Name:</b> ${escapeHtml(me?.fullName || "—")}</div>
              <div class="kv"><b>Email:</b> ${escapeHtml(me?.email || "—")}</div>
              <div class="kv"><b>Role:</b> ${escapeHtml(me?.role || jwtUser.role || "user")}</div>
              <div class="kv"><b>User ID:</b> ${escapeHtml(jwtUser.userId || "")}</div>
              <div class="kv"><b>Created:</b> ${me?.createdAt ? escapeHtml(fmtDate(me.createdAt)) : "—"}</div>

              <div class="hr"></div>
              <div class="muted" style="font-size:13px">
                Tip: you can extend the profile with phone, shipping address, wishlist, and saved payment methods (requires DB fields).
              </div>
            </div>
          </div>

          <div class="card" style="grid-column: span 7">
            <div class="card-body">
              <div class="card-title">Orders</div>
              <div class="row" style="margin-top:6px">
                <span class="status-pill pending">Pending: <b>${pendingOrders}</b></span>
                <span class="status-pill paid">Paid: <b>${paidOrders}</b></span>
                <span class="status-pill">Total: <b>${totalOrders}</b></span>
                <span class="right muted">Paid sum: <b>${spent.toLocaleString(undefined,{maximumFractionDigits:0})} ₸</b></span>
              </div>
              <div class="hr"></div>

              <div id="ordersArea"></div>
            </div>
          </div>
        </div>
      </div>
    `;

    renderOrders(orders);

    function renderOrders(list) {
      const area = document.getElementById("ordersArea");
      if (!area) return;

      if (!list.length) {
        area.innerHTML = `<div class="muted">You don't have any orders yet. <a href="/index.html"><b>Browse the catalog</b></a></div>`;
        return;
      }

      area.innerHTML = `
        <table class="table">
          <thead>
            <tr>
              <th>Order</th>
              <th>Status</th>
              <th>Total</th>
              <th>Items</th>
              <th>Pay</th>
            </tr>
          </thead>
          <tbody>
            ${list.map((o) => {
              const date = o.createdAt ? new Date(o.createdAt).toLocaleString() : "";
              const items = (o.items || [])
                .map((i) => `${escapeHtml(i.productId)} × ${i.quantity}`)
                .join("<br>");

              const status = String(o.status || "");
              const pillClass =
                status === "paid" ? "paid" : status === "shipped" ? "shipped" : "pending";

              const canPay = status === "pending";

              return `
                <tr>
                  <td><b>${escapeHtml(o._id)}</b><div class="muted">${escapeHtml(date)}</div></td>
                  <td><span class="status-pill ${pillClass}">${escapeHtml(status)}</span></td>
                  <td>${Number(o.totalPrice || 0).toLocaleString(undefined,{maximumFractionDigits:0})} ₸</td>
                  <td class="muted">${items || "-"}</td>
                  <td style="white-space:nowrap">
                    ${canPay ? `
                      <select class="select" data-pay-method="${escapeHtml(o._id)}" style="margin-right:8px">
                        <option value="card">Bank card</option>
                        <option value="kaspi">Kaspi</option>
                        <option value="cash">Cash on delivery</option>
                      </select>
                      <button class="btn small" data-pay="${escapeHtml(o._id)}">Pay</button>
                    ` : `<span class="muted">—</span>`}
                  </td>
                </tr>
              `;
            }).join("")}
          </tbody>
        </table>
      `;

      // Payment handlers: PATCH /orders/:id/pay
      area.querySelectorAll("[data-pay]").forEach((btn) => {
        btn.addEventListener("click", async () => {
          const id = btn.getAttribute("data-pay");
          const sel = area.querySelector(`[data-pay-method="${CSS.escape(id)}"]`);
          const method = (sel && sel.value) ? sel.value : "card";

          if (!confirm(`Proceed payment via: ${method}?`)) return;

          try {
            await window.API.apiFetch(`/orders/${id}/pay`, {
              method: "PATCH",
              body: JSON.stringify({ method }),
            });
            location.reload();
          } catch (err) {
            window.UI.toast(err.message || "Payment failed", "err");
          }
        });
      });
    }
  }

  window.ProfilePage = { load };
})();
