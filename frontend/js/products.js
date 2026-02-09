import { api, isLoggedIn, updateAuthUI, updateCartCount } from "./api.js";

let allProducts = [];
let filteredProducts = [];

// Initialize
document.addEventListener("DOMContentLoaded", async () => {
  updateAuthUI();
  updateCartCount();
  await loadProducts();
  setupEventListeners();
});

// Load products
async function loadProducts() {
  try {
    const data = await api("/api/products");
    allProducts = data.products || [];
    filteredProducts = [...allProducts];
    renderProducts();
  } catch (error) {
    console.error("Error loading products:", error);
    showError("Failed to load products");
  }
}

// Render products
function renderProducts() {
  const grid = document.getElementById("products-grid");
  
  if (filteredProducts.length === 0) {
    grid.innerHTML = `
      <div class="empty-state">
        <h2>No Products Found</h2>
        <p>Try changing your filters or search query</p>
      </div>
    `;
    return;
  }

  grid.innerHTML = filteredProducts.map(product => `
    <div class="product-card" data-id="${product._id}">
      <img 
        src="${product.image || 'https://via.placeholder.com/280x200?text=No+Image'}" 
        alt="${product.name}"
        class="product-image"
      >
      <div class="product-info">
        <h3 class="product-name">${product.name}</h3>
        <div class="product-price">₸${product.price.toLocaleString()}</div>
        <div class="product-stock ${product.stock === 0 ? 'out-of-stock' : ''}">
          ${product.stock > 0 ? `In Stock: ${product.stock}` : 'Out of Stock'}
        </div>
        <button 
          class="btn-add-cart" 
          onclick="addToCart('${product._id}')"
          ${!isLoggedIn() || product.stock === 0 ? 'disabled' : ''}
        >
          ${!isLoggedIn() ? 'Login to Buy' : product.stock === 0 ? 'Out of Stock' : 'Add to Cart'}
        </button>
      </div>
    </div>
  `).join("");
}

// Add to cart
window.addToCart = function(productId) {
  if (!isLoggedIn()) {
    window.UI.toast("Please login first", "err");
    window.location.href = "login.html";
    return;
  }

  const product = allProducts.find(p => p._id === productId);
  if (!product || product.stock === 0) return;

  let cart = JSON.parse(localStorage.getItem("cart") || "[]");
  const existingItem = cart.find(item => item.productId === productId);

  if (existingItem) {
    if (existingItem.quantity < product.stock) {
      existingItem.quantity++;
    } else {
      window.UI.toast("Maximum quantity reached", "err");
      return;
    }
  } else {
    cart.push({
      productId,
      name: product.name,
      price: product.price,
      image: product.image,
      quantity: 1,
      maxStock: product.stock
    });
  }

  localStorage.setItem("cart", JSON.stringify(cart));
  updateCartCount();
  showSuccess("Product added to cart");
};

// Setup event listeners
function setupEventListeners() {
  // Search
  const searchInput = document.getElementById("search-input");
  searchInput.addEventListener("input", () => {
    filterProducts();
  });

  // Categories
  const categoryButtons = document.querySelectorAll(".category-btn");
  categoryButtons.forEach(btn => {
    btn.addEventListener("click", (e) => {
      categoryButtons.forEach(b => b.classList.remove("active"));
      e.target.classList.add("active");
      filterProducts();
    });
  });

  // Sort
  const sortSelect = document.getElementById("sort-select");
  sortSelect.addEventListener("change", () => {
    sortProducts();
  });
}

// Filter products
function filterProducts() {
  const searchTerm = document.getElementById("search-input").value.toLowerCase();
  const activeCategory = document.querySelector(".category-btn.active").dataset.category;

  filteredProducts = allProducts.filter(product => {
    const matchesSearch = product.name.toLowerCase().includes(searchTerm) ||
                         (product.description || "").toLowerCase().includes(searchTerm);
    
    const matchesCategory = activeCategory === "all" || 
                           product.category?.toLowerCase() === activeCategory;

    return matchesSearch && matchesCategory;
  });

  sortProducts();
}

// Sort products
function sortProducts() {
  const sortValue = document.getElementById("sort-select").value;

  switch (sortValue) {
    case "price-asc":
      filteredProducts.sort((a, b) => a.price - b.price);
      break;
    case "price-desc":
      filteredProducts.sort((a, b) => b.price - a.price);
      break;
    case "name-asc":
      filteredProducts.sort((a, b) => a.name.localeCompare(b.name));
      break;
    case "name-desc":
      filteredProducts.sort((a, b) => b.name.localeCompare(a.name));
      break;
  }

  renderProducts();
}

// Show success message
function showSuccess(message) {
  window.UI.toast(String(message || ""));
}

// Show error
function showError(message) {
  const grid = document.getElementById("products-grid");
  grid.innerHTML = `
    <div class="empty-state">
      <h2>Error</h2>
      <p>${message}</p>
    </div>
  `;
}