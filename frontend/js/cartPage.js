(function(){
  const { api, storage, ui } = window.ADB;
  ui.renderHeader();

  const host = document.getElementById("cart");
  const msg = document.getElementById("message");

  function render(){
    const cart = storage.getCart();
    ui.updateCartBadge();
    host.innerHTML="";

    if(cart.length===0){
      host.appendChild(ui.el("div",{class:"alert"},["Your cart is empty."]));
      return;
    }

    const table = ui.el("table",{class:"table"},[]);
    table.appendChild(ui.el("thead",null,[
      ui.el("tr",null,[
        ui.el("th",null,["Product"]),
        ui.el("th",null,["Price"]),
        ui.el("th",null,["Qty"]),
        ui.el("th",null,["Subtotal"]),
        ui.el("th",null,[""])
      ])
    ]));
    const tbody = ui.el("tbody");
    table.appendChild(tbody);

    let total = 0;
    cart.forEach((it, idx)=>{
      const price = Number(it.price||0);
      const qty = Number(it.quantity||0);
      const sub = price * qty;
      total += sub;

      const qtyInput = ui.el("input",{class:"input",type:"number",min:"1",value:String(qty)});
      qtyInput.style.maxWidth="90px";
      qtyInput.addEventListener("change", ()=>{
        const next = Math.max(1, Number(qtyInput.value||1));
        const cart2 = storage.getCart();
        cart2[idx].quantity = next;
        storage.setCart(cart2);
        render();
      });

      const removeBtn = ui.el("button",{class:"btn danger",onclick:()=>{
        const cart2 = storage.getCart().filter((_,i)=>i!==idx);
        storage.setCart(cart2);
        render();
      }},["Remove"]);

      tbody.appendChild(ui.el("tr",null,[
        ui.el("td",null,[it.name]),
        ui.el("td",null,["$"+price.toFixed(2)]),
        ui.el("td",null,[qtyInput]),
        ui.el("td",null,["$"+sub.toFixed(2)]),
        ui.el("td",null,[removeBtn])
      ]));
    });

    host.appendChild(ui.el("div",{class:"card",style:"padding:16px;margin-bottom:14px;"},[
      ui.el("h2",null,["Cart items"]),
      table
    ]));

    const actions = ui.el("div",{class:"card",style:"padding:16px;"},[
      ui.el("div",{class:"row",style:"justify-content:space-between;"},[
        ui.el("div",null,[ui.el("div",{class:"muted"},["Total"]), ui.el("div",{style:"font-size:22px;font-weight:900;"},["$"+total.toFixed(2)])]),
        ui.el("div",{class:"row"},[
          ui.el("button",{class:"btn",onclick:()=>{ storage.clearCart(); render(); }},["Clear cart"]),
          ui.el("button",{class:"btn primary",onclick:checkout},["Checkout"])
        ])
      ])
    ]);
    host.appendChild(actions);
  }

  async function checkout(){
    if(!ui.requireAuth()) return;

    const cart = storage.getCart();
    if(cart.length===0) return;

    // Backend expects items: [{productId, quantity, price}], totalPrice
    const items = cart.map(it=>({ productId: it.productId, quantity: Number(it.quantity||0), price: Number(it.price||0) }));
    const totalPrice = items.reduce((s,it)=>s + it.quantity*it.price, 0);

    try{
      ui.showAlert(msg,"Creating order...");
      const order = await api.orders.create({ items, totalPrice });
      storage.clearCart();
      ui.updateCartBadge();
      ui.showAlert(msg,"Order created: "+order._id, "success");
      setTimeout(()=>location.href="orders.html", 700);
    }catch(e){
      if(e.status===401){ location.href="login.html?next="+encodeURIComponent("cart.html"); return; }
      ui.showAlert(msg, e.message || "Checkout failed", "error");
    }
  }

  render();
})();
