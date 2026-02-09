(function(){
  const { api, storage, ui } = window.ADB;
  ui.renderHeader();

  const host = document.getElementById("orders");
  const msg = document.getElementById("message");

  async function load(){
    if(!ui.requireAuth()) return;

    host.innerHTML="";
    try{
      ui.showAlert(msg,"Loading orders...");
      const orders = await api.orders.my();
      ui.showAlert(msg,"","");

      if(!Array.isArray(orders) || orders.length===0){
        host.appendChild(ui.el("div",{class:"alert"},["No orders yet."]));
        return;
      }

      orders.forEach(o=>{
        const status = String(o.status||"pending");
        const card = ui.el("div",{class:"card",style:"padding:16px;margin-bottom:14px;"},[
          ui.el("div",{class:"row",style:"justify-content:space-between;"},[
            ui.el("div",null,[
              ui.el("div",{style:"font-weight:900;"},["Order #"+o._id]),
              ui.el("div",{class:"muted"},[new Date(o.createdAt).toLocaleString()])
            ]),
            ui.el("span",{class:"pill "+status},[status])
          ]),
          ui.el("hr",{class:"sep"}),
          ui.el("div",{class:"muted"},["Items: "+(o.items ? o.items.length : 0)]),
          ui.el("div",{style:"font-weight:900;marginTop:'6px'"},["Total: $"+Number(o.totalPrice||0).toFixed(2)])
        ]);
        host.appendChild(card);
      });
    }catch(e){
      if(e.status===401){ location.href="login.html?next="+encodeURIComponent("orders.html"); return; }
      ui.showAlert(msg, e.message || "Failed to load orders", "error");
    }
  }

  load();
})();
