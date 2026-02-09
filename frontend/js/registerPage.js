(function(){
  const { api, ui } = window.ADB;
  ui.renderHeader();

  const form = document.getElementById("register-form");
  const msg = document.getElementById("message");

  // делаем блок сообщений стабильным по высоте (чтобы не было "прыжков")
  if (msg) msg.textContent = "";

  function showMessage(text, type){
    // type: "error" | "success" | "" (neutral)
    msg.classList.remove("alert", "ok", "err");
    msg.textContent = text || "";

    if(!text) return;

    msg.classList.add("alert");
    if(type === "success") msg.classList.add("ok");
    if(type === "error") msg.classList.add("err");
  }

  function validate(fullName, email, password){
    if(!fullName || fullName.length < 2) return "Full name is required.";
    if(/^\d+$/.test(fullName)) return "Full name cannot be only digits.";
    if(!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return "Enter a valid email.";
    if(!password || password.length < 6) return "Password must be at least 6 characters.";
    return "";
  }

  form.addEventListener("submit", async (e)=>{
    e.preventDefault();

    const fullName = form.fullName.value.trim();
    const email = form.email.value.trim();
    const password = form.password.value;

    const err = validate(fullName,email,password);
    if(err){
      showMessage(err, "error");
      return;
    }

    try{
      showMessage("Creating account...", "");
      await api.auth.register({ fullName, email, password });
      showMessage("Account created. You can login now.", "success");
      setTimeout(()=>location.href="login.html", 700);
    }catch(ex){
      showMessage(ex.message || "Registration failed", "error");
    }
  });
})();
