(function(){
  const { api, storage, ui } = window.ADB;
  ui.renderHeader();

  const form = document.getElementById("login-form");
  const msg = document.getElementById("message");

  function nextPage(){
    const params = new URLSearchParams(location.search);
    return params.get("next") || "index.html";
  }

  function validate(email, password){
    if(!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return "Enter a valid email.";
    if(!password || password.length < 6) return "Password must be at least 6 characters.";
    return "";
  }

  form.addEventListener("submit", async (e)=>{
    e.preventDefault();
    const email = form.email.value.trim();
    const password = form.password.value;

    const err = validate(email,password);
    if(err){ ui.showAlert(msg, err, "error"); return; }

    try{
      ui.showAlert(msg, "Signing in...");
      const res = await api.auth.login({ email, password });
      storage.setToken(res.token);
      location.href = nextPage();
    }catch(ex){
      ui.showAlert(msg, ex.message || "Login failed", "error");
    }
  });
})();
