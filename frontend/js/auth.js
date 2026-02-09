
(function(){
  function $(s){ return document.querySelector(s); }

  function validateEmail(email){
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  }
  function validateName(name){
    if(!name) return false;
    const trimmed = name.trim();
    if(trimmed.length < 2) return false;
    if(/^\d+$/.test(trimmed)) return false; // only digits
    return true;
  }

  async function login(email, password){
    return window.API.apiFetch("/auth/login", {
      method:"POST",
      body: JSON.stringify({ email, password })
    });
  }

  async function register(fullName, email, password){
    return window.API.apiFetch("/auth/register", {
      method:"POST",
      body: JSON.stringify({ fullName, email, password })
    });
  }

  function initLoginPage(){
    // Login page renders a static header in HTML to avoid layout shifts.
    // Still support dynamic header if the page doesn't have one.
    try{
      if(!document.querySelector('.header')) window.UI.buildHeader("login");
      else window.UI.updateCartBadge && window.UI.updateCartBadge();
    }catch(e){}
    const msg = $("#msg");

    $("#loginForm").addEventListener("submit", async (e)=>{
      e.preventDefault();
      window.UI.flash(msg, "", "");
      const email = $("#email").value.trim();
      const password = $("#password").value;

      if(!validateEmail(email)){
        return window.UI.flash(msg, "Please enter a valid email.", "err");
      }
      if(!password || password.length < 6){
        return window.UI.flash(msg, "Password must be at least 6 characters.", "err");
      }

      try{
        const data = await login(email, password);
        window.API.setToken(data.token);
        location.href = "/index.html";
      }catch(err){
        window.UI.flash(msg, err.message || "Login failed", "err");
      }
    });

    $("#goRegister").addEventListener("click", ()=>{
      const loginP = $("#loginPanel");
      const regP = $("#registerPanel");
      if(loginP) loginP.classList.add("is-hidden");
      if(regP) regP.classList.remove("is-hidden");
    });
    $("#goLogin").addEventListener("click", ()=>{
      const loginP = $("#loginPanel");
      const regP = $("#registerPanel");
      if(regP) regP.classList.add("is-hidden");
      if(loginP) loginP.classList.remove("is-hidden");
    });

    $("#registerForm").addEventListener("submit", async (e)=>{
      e.preventDefault();
      window.UI.flash(msg, "", "");
      const fullName = $("#fullName").value.trim();
      const email = $("#regEmail").value.trim();
      const password = $("#regPassword").value;

      if(!validateName(fullName)){
        return window.UI.flash(msg, "Full name must contain letters and be at least 2 characters (not only digits).", "err");
      }
      if(!validateEmail(email)){
        return window.UI.flash(msg, "Please enter a valid email.", "err");
      }
      if(!password || password.length < 6){
        return window.UI.flash(msg, "Password must be at least 6 characters.", "err");
      }

      try{
        await register(fullName, email, password);
        window.UI.flash(msg, "Registered! Now login.", "ok");
        const loginP = $("#loginPanel");
        const regP = $("#registerPanel");
        if(regP) regP.classList.add("is-hidden");
        if(loginP) loginP.classList.remove("is-hidden");
        $("#email").value = email;
      }catch(err){
        window.UI.flash(msg, err.message || "Registration failed", "err");
      }
    });
  }

  window.Auth = { initLoginPage };
})();
