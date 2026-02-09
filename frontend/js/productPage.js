(function(){
  const { api, storage, ui } = window.ADB;
  ui.renderHeader();

  const msg = document.getElementById("message");
  const host = document.getElementById("product");
  const reviewsHost = document.getElementById("reviews");
  const reviewForm = document.getElementById("review-form");

  const params = new URLSearchParams(location.search);
  const id = params.get("id");

  function isAdmin(){
    const token = storage.getToken();
    if(!token) return false;
    const payload = storage.parseJwt(token);
    return payload && payload.role === "admin";
  }

  function renderReviews(product){
    reviewsHost.innerHTML="";
    const reviews = product.reviews || [];
    if(reviews.length===0){
      reviewsHost.appendChild(ui.el("div",{class:"alert"},["No reviews yet."]));
      return;
    }
    reviews.slice().reverse().forEach(r=>{
      const row = ui.el("div",{class:"card",style:"padding:14px;margin-bottom:10px;"},[
        ui.el("div",{class:"muted"},[new Date(r.createdAt).toLocaleString()]),
        ui.el("div",{style:"font-weight:700;marginTop:'6px'"},[r.comment || ""])
      ]);
      if(isAdmin()){
        row.appendChild(ui.el("div",{class:"row",style:"marginTop:10px;"},[
          ui.el("button",{class:"btn danger",onclick: async ()=>{
            try{
              await api.products.deleteReview(product._id, r._id);
              await load();
            }catch(e){
              ui.showAlert(msg, e.message || "Failed to delete review", "error");
            }
          }},["Delete"])
        ]));
      }
      reviewsHost.appendChild(row);
    });
  }

  async function load(){
    if(!id){
      ui.showAlert(msg,"No product id in URL.","error");
      return;
    }
    try{
      ui.showAlert(msg,"Loading product...");
      const p = await api.products.get(id);
      ui.showAlert(msg,"","");

      host.innerHTML="";
      const stock = Number(p.stockQuantity||0);

      host.appendChild(ui.el("div",{class:"card",style:"padding:18px;"},[
        ui.el("h1",null,[p.name]),
        ui.el("div",{class:"muted"},[(p.categoryId && p.categoryId.name) ? p.categoryId.name : "Uncategorized"]),
        ui.el("div",{class:"price"},["$"+Number(p.price||0).toFixed(2)]),
        ui.el("div",{class:"muted"},["Stock: "+stock]),
        ui.el("div",{class:"row",style:"marginTop:14px;"},[
          ui.el("button",{class:"btn primary",disabled: stock<=0, onclick: ()=>{
            if(!storage.isLoggedIn()){
              location.href="login.html?next="+encodeURIComponent("product.html?id="+encodeURIComponent(p._id));
              return;
            }
            const cart = storage.getCart();
            const existing = cart.find(it=>it.productId===p._id);
            if(existing) existing.quantity += 1;
            else cart.push({ productId: p._id, name: p.name, price: p.price, quantity: 1 });
            storage.setCart(cart);
            ui.updateCartBadge();
            ui.showAlert(msg,"Added to cart.","success");
          }},[stock>0?"Add to cart":"Out of stock"]),
          ui.el("a",{class:"btn",href:"index.html"},["Back"])
        ])
      ]));

      renderReviews(p);

      // review form
      if(reviewForm){
        if(!storage.isLoggedIn()){
          reviewForm.innerHTML = "<div class='alert'>Login to add a review.</div>";
        }else{
          reviewForm.style.display="block";
          reviewForm.onsubmit = async (e)=>{
            e.preventDefault();
            const comment = reviewForm.comment.value.trim();
            if(!comment){ ui.showAlert(msg,"Write a comment.","error"); return; }
            try{
              await api.products.addReview(p._id, { comment });
              reviewForm.comment.value="";
              await load();
              ui.showAlert(msg,"Review added.","success");
            }catch(ex){
              ui.showAlert(msg, ex.message || "Failed to add review", "error");
            }
          };
        }
      }
    }catch(e){
      ui.showAlert(msg, e.message || "Failed to load product", "error");
    }
  }

  load();
})();
