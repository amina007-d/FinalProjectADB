(function(){
  const TOKEN_KEY="adb_token";
  const CART_KEY="adb_cart";

  function getToken(){ return localStorage.getItem(TOKEN_KEY) || ""; }
  function setToken(t){ if(t) localStorage.setItem(TOKEN_KEY,t); else localStorage.removeItem(TOKEN_KEY); }
  function isLoggedIn(){ return !!getToken(); }

  function getCart(){
    try { return JSON.parse(localStorage.getItem(CART_KEY) || "[]"); }
    catch(e){ return []; }
  }
  function setCart(cart){ localStorage.setItem(CART_KEY, JSON.stringify(cart)); }
  function clearCart(){ localStorage.removeItem(CART_KEY); }

  function cartCount(){
    return getCart().reduce((s,it)=>s + (Number(it.quantity)||0), 0);
  }

  // Very small JWT helper (no verification, just decoding)
  function parseJwt(token){
    try{
      const payload = token.split(".")[1];
      const base64 = payload.replace(/-/g,'+').replace(/_/g,'/');
      const json = decodeURIComponent(atob(base64).split('').map(c => '%' + ('00'+c.charCodeAt(0).toString(16)).slice(-2)).join(''));
      return JSON.parse(json);
    }catch(e){
      return null;
    }
  }

  window.ADB = window.ADB || {};
  window.ADB.storage = { getToken,setToken,isLoggedIn,getCart,setCart,clearCart,cartCount,parseJwt };
})();
