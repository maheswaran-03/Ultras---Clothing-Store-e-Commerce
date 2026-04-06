// GLOBAL VARIABLES
let currentPage = 1;
const itemsPerPage = 8;

let bestProducts = [];
let filteredProducts = [];

const cartIcon = document.querySelector(".cart-icon");
const cart = document.querySelector("#cart-content");
const cartClose = document.querySelector("#cart-remove");

const cartItemsContainer = document.querySelector("#cart-items");
const pagination = document.querySelector("#pagination");
const bestContainer = document.querySelector("#product-container");
const featuredContainer = document.querySelector("#featured-products");
const flashContainer = document.querySelector("#flash-products");

// CART OPEN / CLOSE
if (cartIcon && cartClose) {
  cartIcon.addEventListener("click", () => cart.classList.add("cart-active"));
  cartClose.addEventListener("click", () => cart.classList.remove("cart-active"));
}

// LOAD ALL DATA (ONE FETCH)
async function loadData() {
  try {
    const res = await fetch("./data.json");
    const data = await res.json();

    // Featured
    loadFeaturedProducts(data.featuredProducts);

    // Best Products
    bestProducts = data.bestProducts;
    filteredProducts = [...bestProducts];
    displayProducts();
    createPagination();

    // Flash
    loadFlashProducts(data.flashProducts);

  } catch (error) {
    console.error("Data Fetch Error:", error);
  }
}
loadData();

// FEATURED PRODUCTS
function loadFeaturedProducts(products) {
  if (!featuredContainer) return;

  featuredContainer.innerHTML = "";
  products.forEach(product => {
    featuredContainer.innerHTML += `
    <div class="col-12 col-md-6 col-xl-3 product-card text-center">
      <img src="${product.image}" class="img-fluid border rounded p-3">
      <h5 class="product-title mt-2 fw-bold">${product.title}</h5>
      <p class="price text-primary">$${product.price}</p>
      <button class="btn btn-outline-dark add-cart">Add To Cart</button>
    </div>`;
  });
}

// FLASH PRODUCTS
function loadFlashProducts(products) {
  if (!flashContainer) return;

  flashContainer.innerHTML = "";
  products.forEach(product => {
    flashContainer.innerHTML += `
    <div class="col-12 col-md-6 col-xl-3 product-card text-center">
      <img src="${product.image}" class="img-fluid border rounded p-3">
      <h5 class="product-title mt-2 fw-bold">${product.title}</h5>
      <p class="price text-primary">$${product.price}</p>
      <button class="btn btn-outline-dark add-cart">Add To Cart</button>
    </div>`;
  });
}

// DISPLAY PRODUCTS (PAGINATION)
function displayProducts() {
  if (!bestContainer) return;

  bestContainer.innerHTML = "";

  let start = (currentPage - 1) * itemsPerPage;
  let end = start + itemsPerPage;

  const pageItems = filteredProducts.slice(start, end);

  pageItems.forEach(product => {
    bestContainer.innerHTML += `
    <div class="col-12 col-md-6 col-xl-3 product-card text-center">
      <img src="${product.image}" class="img-fluid border rounded p-3">
      <h5 class="product-title mt-2 fw-bold">${product.title}</h5>
      <p class="price text-primary">$${product.price}</p>
      <button class="btn btn-outline-dark add-cart">Add To Cart</button>
    </div>`;
  });
}

// PAGINATION
function createPagination() {
  if (!pagination) return;

  pagination.innerHTML = "";

  const totalPages = Math.ceil(filteredProducts.length / itemsPerPage);

  for (let i = 1; i <= totalPages; i++) {
    pagination.innerHTML += `
      <button class="btn btn-danger mt-3 page-btn" data-page="${i}">
        ${i}
      </button>`;
  }

  document.querySelectorAll(".page-btn").forEach(btn => {
    btn.addEventListener("click", function () {
      currentPage = parseInt(this.dataset.page);
      displayProducts();
    });
  });
}

// FILTER PRODUCTS
function filterProducts(category) {
  currentPage = 1;

  if (category === "all") {
    filteredProducts = [...bestProducts];
  } else {
    filteredProducts = bestProducts.filter(p => p.category === category);
  }

  displayProducts();
  createPagination();
}

// ADD TO CART
document.addEventListener("click", function (e) {
  if (e.target.classList.contains("add-cart")) {
    const productBox = e.target.closest(".product-card");
    addToCart(productBox);
  }
});

function addToCart(productBox) {
  const img = productBox.querySelector("img").src;
  const title = productBox.querySelector(".product-title").textContent;
  const price = productBox.querySelector(".price").textContent;

  let cartData = JSON.parse(localStorage.getItem("cart")) || [];

  const existing = cartData.find(item => item.title === title);

  if (existing) {
    existing.quantity++;
  } else {
    cartData.push({ img, title, price, quantity: 1 });
  }

  localStorage.setItem("cart", JSON.stringify(cartData));
  displayCart();
}

// DISPLAY CART
function displayCart() {
  if (!cartItemsContainer) return;

  cartItemsContainer.innerHTML = "";

  let cartData = JSON.parse(localStorage.getItem("cart")) || [];

  cartData.forEach(product => {
    const cartBox = document.createElement("div");
    cartBox.classList.add("cart-box");

    cartBox.innerHTML = `
    <div class="d-flex align-items-center gap-3 py-2">
      <img src="${product.img}" width="60">
      <div>
        <h6 class="cart-product-title">${product.title}</h6>
        <span class="cart-price">${product.price}</span>
        <div class="d-flex gap-2 mt-1">
          <button class="decrement btn btn-sm btn-outline-dark">-</button>
          <span>${product.quantity}</span>
          <button class="increment btn btn-sm btn-outline-dark">+</button>
        </div>
      </div>
      <i class="fa-solid fa-trash cart-remove ms-auto text-danger"></i>
    </div>`;

    cartItemsContainer.appendChild(cartBox);
  });

  updateTotal();
  updateBadge();
}

// REMOVE / UPDATE CART
document.addEventListener("click", function (e) {
  let cartData = JSON.parse(localStorage.getItem("cart")) || [];
  // REMOVE
  if (e.target.classList.contains("cart-remove")) {
    const title = e.target.closest(".cart-box")
      .querySelector(".cart-product-title").textContent;

    cartData = cartData.filter(item => item.title !== title);
  }
  // INCREMENT / DECREMENT
  if (e.target.classList.contains("increment") || e.target.classList.contains("decrement")) {
    const title = e.target.closest(".cart-box")
      .querySelector(".cart-product-title").textContent;

    cartData.forEach(item => {
      if (item.title === title) {
        if (e.target.classList.contains("increment")) item.quantity++;
        if (e.target.classList.contains("decrement") && item.quantity > 1) item.quantity--;
      }
    });
  }

  localStorage.setItem("cart", JSON.stringify(cartData));
  displayCart();
});

// TOTAL + BADGE
function updateTotal() {
  const totalElement = document.querySelector("#cart-total");
  let cartData = JSON.parse(localStorage.getItem("cart")) || [];

  let total = 0;

  cartData.forEach(item => {
    const price = parseFloat(item.price.replace("$", ""));
    total += price * item.quantity;
  });

  if (totalElement) {
    totalElement.textContent = "$" + total.toFixed(2);
  }
}

function updateBadge() {
  const badge = document.querySelector(".badge");
  let cartData = JSON.parse(localStorage.getItem("cart")) || [];

  let count = cartData.reduce((sum, item) => sum + item.quantity, 0);

  if (badge) {
    badge.style.display = count > 0 ? "inline-block" : "none";
    badge.textContent = count;
  }
}

// BUY BUTTON
const buyBtn = document.querySelector(".btn-buy");

if (buyBtn) {
  buyBtn.addEventListener("click", () => {
    let cartData = JSON.parse(localStorage.getItem("cart")) || [];

    if (cartData.length === 0) {
      alert("Your cart is empty!");
      return;
    }

    localStorage.removeItem("cart");
    displayCart();
    alert("Thank you for your purchase!");
  });
}
displayCart();