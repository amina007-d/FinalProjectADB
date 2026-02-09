
(function(){
  function escapeHtml(s){
    return String(s).replace(/[&<>"']/g, (m)=>({
      "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#039;"
    }[m]));
  }

  async function load(){
    window.UI.buildHeader("cart");
    const user = window.API.getUser();
    if(!user){
      location.href="/login.html";
      return;
    }

    const msg = document.getElementById("msg");
    const tbody = document.getElementById("tbody");
    const totalEl = document.getElementById("total");

    function render(){
      const items = window.UI.cartGet();
      tbody.innerHTML="";
      if(items.length===0){
        tbody.innerHTML = `<tr><td colspan="5" class="muted">Cart is empty.</td></tr>`;
        totalEl.textContent = "$ 0.00";
        return;
      }
      items.forEach(it=>{
        const tr = document.createElement("tr");
        const sum = it.price * it.quantity;
        tr.innerHTML = `
          <td><a href="/product.html?id=${it.productId}"><b>${escapeHtml(it.name)}</b></a></td>
          <td>$ ${Number(it.price).toFixed(2)}</td>
          <td>
            <input class="input" style="max-width:110px" type="number" min="1" value="${it.quantity}" data-qty="${it.productId}">
          </td>
          <td>$ ${sum.toFixed(2)}</td>
          <td><button class="btn danger small" data-rm="${it.productId}">Remove</button></td>
        `;
        tbody.appendChild(tr);
      });

      totalEl.textContent = "$ " + window.UI.cartTotal().toFixed(2);

      tbody.querySelectorAll("[data-rm]").forEach(btn=>{
        btn.addEventListener("click", ()=>{
          const id = btn.getAttribute("data-rm");
          window.UI.cartRemove(id);
          render();
        });
      });
      tbody.querySelectorAll("[data-qty]").forEach(inp=>{
        inp.addEventListener("change", ()=>{
          const id = inp.getAttribute("data-qty");
          const v = Math.max(1, parseInt(inp.value||"1",10));
          const items = window.UI.cartGet();
          const idx = items.findIndex(i=>i.productId===id);
          if(idx>=0){
            items[idx].quantity = v;
            window.UI.cartSet(items);
            render();
          }
        });
      });
    }

    render();

    document.getElementById("checkoutBtn").addEventListener("click", async ()=>{
      const items = window.UI.cartGet();
      if(items.length===0) return;
      // backend expects items: [{productId, quantity, price}], totalPrice
      const payload = {
        items: items.map(i=>({ productId:i.productId, quantity:i.quantity, price:i.price })),
        totalPrice: window.UI.cartTotal()
      };

      try{
        const order = await window.API.apiFetch("/orders", {
          method:"POST",
          body: JSON.stringify(payload)
        });
        window.UI.cartClear();
        render();

        // Show a one-click "Pay" button using the backend endpoint: PATCH /orders/:id/pay
        // (keep the UI minimal and do not alter anything else).
        msg.className = "alert ok";
        msg.style.display = "block";
        msg.innerHTML = `
          <div><b>Order created:</b> ${escapeHtml(order._id)}</div>
          <div style="margin-top:10px;display:flex;gap:10px;flex-wrap:wrap;align-items:center">
            <select class="select" id="payMethod" style="min-width:200px">
              <option value="card">Bank card</option>
              <option value="kaspi">Kaspi</option>
              <option value="cash">Cash on delivery</option>
            </select>
            <button class="btn" id="payNowBtn">Pay</button>
            <a class="btn secondary" href="/profile.html">Go to account</a>
          </div>
        `;

        const payBtn = document.getElementById("payNowBtn");
        const payMethod = document.getElementById("payMethod");
        if(payBtn){
          payBtn.addEventListener("click", async ()=>{
            const method = (payMethod && payMethod.value) ? payMethod.value : "card";
            if(!confirm(`Proceed payment via: ${method}?`)) return;
            try{
              await window.API.apiFetch(`/orders/${order._id}/pay`, {
                method:"PATCH",
                body: JSON.stringify({ method })
              });
              location.href = "/profile.html";
            }catch(err){
              window.UI.flash(msg, err.message || "Payment failed", "err");
            }
          });
        }
      }catch(err){
        window.UI.flash(msg, err.message || "Checkout failed", "err");
      }
    });

    document.getElementById("clearBtn").addEventListener("click", ()=>{
      if(confirm("Clear cart?")){
        window.UI.cartClear();
        render();
      }
    });
  }

  window.CartPage = { load };
})();
