(function(){
  const { api, storage, ui } = window.ADB;
  ui.renderHeader();

  const msg = document.getElementById("message");
  const productsHost = document.getElementById("admin-products");
  const opsHost = document.getElementById("admin-ops");

  function role(){
    const token = storage.getToken();
    if(!token) return "";
    const payload = storage.parseJwt(token);
    return (payload && payload.role) ? payload.role : "";
  }

  function ensureAdmin(){
    if(!ui.requireAuth()) return false;
    if(role() !== "admin"){
      ui.showAlert(msg, "This page requires an admin token (role=admin).", "error");
      return false;
    }
    return true;
  }

  function productRow(p){
    const tr = ui.el("tr",null,[
      ui.el("td",null,[p._id]),
      ui.el("td",null,[p.name]),
      ui.el("td",null,["$"+Number(p.price||0).toFixed(2)]),
      ui.el("td",null,[String(p.stockQuantity||0)]),
      ui.el("td",null,[(p.categoryId && p.categoryId.name) ? p.categoryId.name : ""]),
      ui.el("td",null,[
        ui.el("div",{class:"row"},[
          ui.el("button",{class:"btn",onclick:()=>openEdit(p)},["Edit"]),
          ui.el("button",{class:"btn danger",onclick:()=>removeProduct(p._id)},["Delete"])
        ])
      ])
    ]);
    return tr;
  }

  async function loadProducts(){
    productsHost.innerHTML="";
    try{
      const products = await api.products.list();
      const table = ui.el("table",{class:"table"},[]);
      table.appendChild(ui.el("thead",null,[
        ui.el("tr",null,[
          ui.el("th",null,["Id"]),
          ui.el("th",null,["Name"]),
          ui.el("th",null,["Price"]),
          ui.el("th",null,["Stock"]),
          ui.el("th",null,["Category"]),
          ui.el("th",null,["Actions"])
        ])
      ]));
      const tbody = ui.el("tbody");
      products.forEach(p=>tbody.appendChild(productRow(p)));
      table.appendChild(tbody);

      productsHost.appendChild(ui.el("div",{class:"card",style:"padding:16px;"},[
        ui.el("div",{class:"row",style:"justify-content:space-between;align-items:center;"},[
          ui.el("h2",null,["Products"]),
          ui.el("button",{class:"btn primary",onclick:()=>openCreate()},["Add product"])
        ]),
        ui.el("div",{style:"overflow:auto;margin-top:10px;"},[table])
      ]));
    }catch(e){
      ui.showAlert(msg, e.message || "Failed to load products", "error");
    }
  }

  function openCreate(){
    openEditor({ _id:"", name:"", price:0, stockQuantity:0, categoryId:"" }, true);
  }
  function openEdit(p){
    // p.categoryId can be object
    const cid = (p.categoryId && p.categoryId._id) ? p.categoryId._id : (p.categoryId || "");
    openEditor(Object.assign({}, p, { categoryId: cid }), false);
  }

  function openEditor(p, isCreate){
    const modal = document.getElementById("modal");
    const body = document.getElementById("modal-body");
    modal.style.display="block";

    body.innerHTML="";
    const form = ui.el("form",null,[
      ui.el("label",{class:"muted"},["Name"]),
      ui.el("input",{class:"input",name:"name",value:p.name||""}),
      ui.el("label",{class:"muted",style:"margin-top:10px;display:block;"},["Price"]),
      ui.el("input",{class:"input",type:"number",step:"0.01",name:"price",value:String(p.price||0)}),
      ui.el("label",{class:"muted",style:"margin-top:10px;display:block;"},["Stock quantity"]),
      ui.el("input",{class:"input",type:"number",name:"stockQuantity",value:String(p.stockQuantity||0)}),
      ui.el("label",{class:"muted",style:"margin-top:10px;display:block;"},["CategoryId (ObjectId)"]),
      ui.el("input",{class:"input",name:"categoryId",value:String(p.categoryId||"")}),
      ui.el("div",{class:"actions",style:"margin-top:12px;display:flex;gap:10px;"},[
        ui.el("button",{class:"btn primary",type:"submit"},[isCreate?"Create":"Save"]),
        ui.el("button",{class:"btn",type:"button",onclick:()=>{ modal.style.display="none"; }},["Cancel"])
      ])
    ]);

    form.addEventListener("submit", async (e)=>{
      e.preventDefault();
      const payload = {
        name: form.name.value.trim(),
        price: Number(form.price.value||0),
        stockQuantity: Number(form.stockQuantity.value||0),
        categoryId: form.categoryId.value.trim()
      };
      if(!payload.name) { ui.showAlert(msg,"Name is required.","error"); return; }
      if(!payload.categoryId) { ui.showAlert(msg,"categoryId is required (ObjectId).","error"); return; }

      try{
        ui.showAlert(msg, isCreate ? "Creating..." : "Saving...");
        if(isCreate) await api.products.create(payload);
        else await api.products.update(p._id, payload);
        modal.style.display="none";
        ui.showAlert(msg,"Done.","success");
        await loadProducts();
      }catch(ex){
        ui.showAlert(msg, ex.message || "Operation failed", "error");
      }
    });

    body.appendChild(ui.el("div",{class:"card",style:"padding:16px;"},[
      ui.el("h2",null,[isCreate?"Add product":"Edit product"]),
      form
    ]));
  }

  async function removeProduct(id){
    if(!confirm("Delete product?")) return;
    try{
      ui.showAlert(msg,"Deleting...");
      await api.products.remove(id);
      ui.showAlert(msg,"Deleted.","success");
      await loadProducts();
    }catch(e){
      ui.showAlert(msg, e.message || "Delete failed", "error");
    }
  }

  function renderOrderOps(){
    opsHost.innerHTML="";
    opsHost.appendChild(ui.el("div",{class:"card",style:"padding:16px;"},[
      ui.el("h2",null,["Order operations (endpoints)"]),
      ui.el("div",{class:"muted"},["These map directly to your backend order endpoints."]),
      ui.el("div",{class:"row",style:"margin-top:10px;"},[
        ui.el("button",{class:"btn",onclick: async ()=>{
          try{
            ui.showAlert(msg,"Marking all pending as paid...");
            const res = await api.orders.markPaidAll();
            ui.showAlert(msg, "Updated: "+(res.modifiedCount||0), "success");
          }catch(e){ ui.showAlert(msg, e.message || "Failed", "error"); }
        }},["PATCH /orders/mark-paid"]),
        ui.el("button",{class:"btn",onclick: async ()=>{
          const id = prompt("Order id to update status:");
          if(!id) return;
          const status = prompt("New status (pending|paid|shipped):","paid");
          if(!status) return;
          try{
            ui.showAlert(msg,"Updating status...");
            await api.orders.updateStatus(id, { status });
            ui.showAlert(msg,"Updated.","success");
          }catch(e){ ui.showAlert(msg, e.message || "Failed", "error"); }
        }},["PATCH /orders/:id/status"]),
        ui.el("button",{class:"btn danger",onclick: async ()=>{
          if(!confirm("Delete all cancelled orders?")) return;
          try{
            ui.showAlert(msg,"Deleting cancelled...");
            const res = await api.orders.deleteCancelled();
            ui.showAlert(msg, "Deleted: "+(res.deletedCount||0), "success");
          }catch(e){ ui.showAlert(msg, e.message || "Failed", "error"); }
        }},["DELETE /orders/cancelled"]),
        ui.el("button",{class:"btn danger",onclick: async ()=>{
          const id = prompt("Order id to delete:");
          if(!id) return;
          if(!confirm("Delete order "+id+"?")) return;
          try{
            ui.showAlert(msg,"Deleting...");
            await api.orders.remove(id);
            ui.showAlert(msg,"Deleted.","success");
          }catch(e){ ui.showAlert(msg, e.message || "Failed", "error"); }
        }},["DELETE /orders/:id"])
      ])
    ]));
  }

  function wireModal(){
    const modal=document.getElementById("modal");
    modal.addEventListener("click",(e)=>{
      if(e.target===modal) modal.style.display="none";
    });
    document.getElementById("modal-close").addEventListener("click", ()=> modal.style.display="none");
  }

  async function init(){
    if(!ensureAdmin()) return;
    wireModal();
    renderOrderOps();
    await loadProducts();
    ui.showAlert(msg,"Admin panel ready.","success");
  }

  init();
})();
