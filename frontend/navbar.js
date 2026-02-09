const token = localStorage.getItem("token");

const loginLink = document.getElementById("loginLink");
const profileLink = document.getElementById("profileLink");
const cartLink = document.getElementById("cartLink");
const logoutBtn = document.getElementById("logoutBtn");

if (token) {
  loginLink.style.display = "none";
  profileLink.style.display = "inline";
  cartLink.style.display = "inline";
  logoutBtn.style.display = "inline";
} else {
  loginLink.style.display = "inline";
  profileLink.style.display = "none";
  cartLink.style.display = "none";
  logoutBtn.style.display = "none";
}

logoutBtn?.addEventListener("click", () => {
  localStorage.removeItem("token");
  localStorage.removeItem("cart");
  window.location.href = "catalog.html";
});
