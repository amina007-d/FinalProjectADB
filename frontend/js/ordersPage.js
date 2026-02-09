(function () {
  const { api, ui } = window.ADB;
  ui.renderHeader();

  const host = document.getElementById("orders");
  const msg = document.getElementById("message");

  async function payOrder(id, method) {
    // эндпоинт из бэка: PATCH /orders/:id/pay
    // если твой api-слой не имеет метода pay, делаем прямой fetch через ui/api если есть.
    // Предполагаю что api.baseFetch или api.request есть НЕ всегда, поэтому делаю fallback на fetch.
    const token = localStorage.getItem("token") || localStorage.getItem("adb_token") || "";
    const res = await fetch(`/orders/${id}/pay`, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        ...(token ? { Authorization: "Bearer " + token } : {}),
      },
      body: JSON.stringify({ method }),
    });

    const ct = res.headers.get("content-type") || "";
    const data = ct.includes("application/json") ? await res.json().catch(() => null) : await res.text().catch(() => null);

    if (!res.ok) {
      const message = (data && data.message) ? data.message : `HTTP ${res.status}`;
      const err = new Error(message);
      err.status = res.status;
      err.data = data;
      throw err;
    }
    return data;
  }

  async function load() {
    if (!ui.requireAuth()) return;

    host.innerHTML = "";
    try {
      ui.showAlert(msg, "Loading orders...");

      const orders = await api.orders.my(); // <-- твой текущий метод
      ui.showAlert(msg, "", "");

      if (!Array.isArray(orders) || orders.length === 0) {
        host.appendChild(ui.el("div", { class: "alert" }, ["No orders yet."]));
        return;
      }

      orders.forEach((o) => {
        const statusRaw = String(o.status || "pending");
        const status = statusRaw.toLowerCase().trim();
        const canPay = status === "pending";

        const paySelect = ui.el("select", { class: "select", style: "margin-right:8px;min-width:160px;" }, [
          ui.el("option", { value: "card" }, ["Bank card"]),
          ui.el("option", { value: "kaspi" }, ["Kaspi"]),
          ui.el("option", { value: "cash" }, ["Cash on delivery"]),
        ]);

        const payBtn = ui.el("button", { class: "btn small", type: "button" }, ["Pay"]);
        payBtn.addEventListener("click", async () => {
          const method = paySelect.value || "card";
          if (!confirm(`Proceed payment via: ${method}?`)) return;
          try {
            ui.showAlert(msg, "Processing payment...");
            await payOrder(o._id, method);
            ui.showAlert(msg, "Paid!", "ok");
            load(); // перерисуем список
          } catch (e) {
            if (e.status === 401) {
              location.href = "login.html?next=" + encodeURIComponent("orders.html");
              return;
            }
            ui.showAlert(msg, e.message || "Payment failed", "error");
          }
        });

        const actionsRow = ui.el("div", { class: "row", style: "margin-top:12px;justify-content:flex-end;" }, []);
        if (canPay) {
          actionsRow.appendChild(paySelect);
          actionsRow.appendChild(payBtn);
        }

        const card = ui.el("div", { class: "card", style: "padding:16px;margin-bottom:14px;" }, [
          ui.el("div", { class: "row", style: "justify-content:space-between;" }, [
            ui.el("div", null, [
              ui.el("div", { style: "font-weight:900;" }, ["Order #" + o._id]),
              ui.el("div", { class: "muted" }, [new Date(o.createdAt).toLocaleString()]),
            ]),
            ui.el("span", { class: "pill " + status }, [statusRaw]),
          ]),
          ui.el("hr", { class: "sep" }),
          ui.el("div", { class: "muted" }, ["Items: " + (o.items ? o.items.length : 0)]),
          ui.el("div", { style: "font-weight:900;margin-top:6px;" }, ["Total: $ " + Number(o.totalPrice || 0).toFixed(2)]),
          actionsRow,
        ]);

        host.appendChild(card);
      });
    } catch (e) {
      if (e.status === 401) {
        location.href = "login.html?next=" + encodeURIComponent("orders.html");
        return;
      }
      ui.showAlert(msg, e.message || "Failed to load orders", "error");
    }
  }

  load();
})();
