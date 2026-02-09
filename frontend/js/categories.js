import { api } from "./api.js";

const categoriesSection = document.querySelector(".categories");

async function loadCategories() {
  try {
    // Create "All" button
    const allBtn = document.createElement("button");
    allBtn.className = "cat active";
    allBtn.textContent = "All";
    allBtn.dataset.category = "";
    categoriesSection.appendChild(allBtn);

    const categories = await api("/categories");

    // Add category buttons dynamically
    categories.forEach(cat => {
      const btn = document.createElement("button");
      btn.className = "cat";
      btn.textContent = cat.name;
      btn.dataset.category = cat._id;
      categoriesSection.appendChild(btn);
    });

    // Attach event listeners
    attachCategoryListeners();
  } catch (error) {
    console.error("Failed to load categories:", error);
  }
}

function attachCategoryListeners() {
  const categoryButtons = document.querySelectorAll(".cat");
  categoryButtons.forEach(btn => {
    btn.addEventListener("click", (e) => {
      categoryButtons.forEach(b => b.classList.remove("active"));
      e.target.classList.add("active");
      // Trigger products reload from products.js
      window.dispatchEvent(new CustomEvent("categorychange", { 
        detail: { categoryId: e.target.dataset.category } 
      }));
    });
  });
}

// Load categories immediately
loadCategories();
