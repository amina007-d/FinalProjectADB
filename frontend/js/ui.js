
(function(){
  function $(sel){ return document.querySelector(sel); }

  function cartGet(){
    try{ return JSON.parse(localStorage.getItem("cart")||"[]"); }catch(e){ return []; }
  }
  function cartSet(items){
    localStorage.setItem("cart", JSON.stringify(items||[]));
    updateCartBadge();
  }
  function cartAdd(product, qty){
    const items = cartGet();
    const idx = items.findIndex(i=>i.productId===product._id);
    if(idx>=0) items[idx].quantity += qty;
    else items.push({ productId: product._id, name: product.name, price: product.price, quantity: qty });
    cartSet(items);
  }
  function cartRemove(productId){
    const items = cartGet().filter(i=>i.productId!==productId);
    cartSet(items);
  }
  function cartClear(){ cartSet([]); }
  function cartCount(){
    return cartGet().reduce((s,i)=>s+i.quantity,0);
  }
  function cartTotal(){
    return cartGet().reduce((s,i)=>s+i.price*i.quantity,0);
  }

  function flash(el, msg, type){
    if(!el) return;
    el.className = "alert " + (type||"");
    el.textContent = msg;
    el.style.display = "block";
  }

  function updateCartBadge(){
    const c = cartCount();
    const badgeEls = document.querySelectorAll("[data-cart-count]");
    badgeEls.forEach(el=>{ el.textContent = String(c); });
  }

  function buildHeader(active){
    const user = window.API.getUser();
    const isAuthed = !!user;
    const isAdmin = isAuthed && user.role === "admin";

    const header = document.createElement("div");
    header.className = "header";
    header.innerHTML = `
      <div class="header-inner">
        <a class="logo" href="/index.html">ADB<span>Store</span></a>

        <div class="search-row" id="header-search-slot"></div>

        <nav class="nav">
          <a class="${active==='catalog'?'pill':''}" href="/index.html">Catalog</a>
          <a class="${active==='cart'?'pill':''}" href="/cart.html">Cart <span class="badge" data-cart-count>0</span></a>
          ${isAuthed ? `<a class="${active==='profile'?'pill':''}" href="/profile.html">Account</a>` : ``}
          ${isAdmin ? `<a class="${active==='admin'?'pill':''}" href="/admin.html">Admin</a>` : ``}
          <span class="muted">${isAuthed ? "Logged in" : "Guest"}</span>
          ${isAuthed ? `<button class="btn secondary small" id="logoutBtn">Logout</button>`
                    : `<a class="${active==='login'?'pill':''}" href="/login.html">Login</a>`}
        </nav>
      </div>
    `;
    document.body.prepend(header);

    const logoutBtn = document.getElementById("logoutBtn");
    if(logoutBtn){
      logoutBtn.addEventListener("click", ()=>{
        window.API.setToken("");
        window.UI.cartClear();
        location.href = "/login.html";
      });
    }
    updateCartBadge();
  }

  // Turn an external image URL into a proxied URL to avoid hotlink/CORS/redirect issues.
  function imgSrc(url){
    const u = String(url || "").trim();
    if(!u) return "";
    if(/^https?:\/\//i.test(u)) return `/img-proxy?u=${encodeURIComponent(u)}`;
    return u;
  }

  // Lightweight toast notifications (non-blocking replacement for alert())
  function toast(message, type){
    const t = document.createElement('div');
    t.className = `toast ${type||''}`.trim();
    t.textContent = message;
    document.body.appendChild(t);
    requestAnimationFrame(()=>t.classList.add('show'));
    setTimeout(()=>{
      t.classList.remove('show');
      setTimeout(()=>t.remove(), 220);
    }, 2400);
  }

  window.UI = {
    $,
    flash,
    buildHeader,
    cartGet,
    cartSet,
    cartAdd,
    cartRemove,
    cartClear,
    cartCount,
    cartTotal,
    updateCartBadge,
    imgSrc,
    toast
  };
})();
