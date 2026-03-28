const categories = [
  { name: "Mobile Cases", icon: "📱" },
  { name: "Screen Cards", icon: "🛡️" },
  { name: "Ear Phones", icon: "🎧" },
  { name: "Ear Buds", icon: "🎶" },
  { name: "Mobile Chargers", icon: "🔌" },
  { name: "Data Cables", icon: "⚡" }
];

const products = [
  { id: 1, name: "Rugged Shockproof Case", category: "Mobile Cases", price: 349 },
  { id: 2, name: "Matte Transparent Case", category: "Mobile Cases", price: 299 },
  { id: 3, name: "Tempered Screen Card", category: "Screen Cards", price: 249 },
  { id: 4, name: "Privacy Screen Card", category: "Screen Cards", price: 399 },
  { id: 5, name: "Bass Boost Ear Phones", category: "Ear Phones", price: 699 },
  { id: 6, name: "Wireless Ear Buds Pro", category: "Ear Buds", price: 1499 },
  { id: 7, name: "33W Fast Mobile Charger", category: "Mobile Chargers", price: 899 },
  { id: 8, name: "USB-C Braided Cable", category: "Data Cables", price: 249 }
];

const phoneCatalog = {
  Apple: [
    { model: "iPhone 14", dimensions: "146.7 x 71.5 mm", previewScale: 0.88 },
    { model: "iPhone 15", dimensions: "147.6 x 71.6 mm", previewScale: 0.9 }
  ],
  Samsung: [
    { model: "Galaxy S23", dimensions: "146.3 x 70.9 mm", previewScale: 0.86 },
    { model: "Galaxy A54", dimensions: "158.2 x 76.7 mm", previewScale: 0.94 }
  ],
  OnePlus: [
    { model: "OnePlus 11R", dimensions: "163.4 x 74.3 mm", previewScale: 0.95 },
    { model: "OnePlus Nord CE 3", dimensions: "162.7 x 75.5 mm", previewScale: 0.95 }
  ],
  Xiaomi: [
    { model: "Redmi Note 13", dimensions: "161.1 x 75 mm", previewScale: 0.94 },
    { model: "Xiaomi 13 Pro", dimensions: "162.9 x 74.6 mm", previewScale: 0.94 }
  ]
};

const state = {
  cart: []
};

const categoryGrid = document.getElementById("categoryGrid");
const productGrid = document.getElementById("productGrid");
const categoryFilter = document.getElementById("categoryFilter");
const cartList = document.getElementById("cartList");
const subtotalNode = document.getElementById("subtotal");
const totalNode = document.getElementById("total");
const cartButton = document.getElementById("cartButton");
const placeOrder = document.getElementById("placeOrder");

const brandSelect = document.getElementById("brandSelect");
const modelSelect = document.getElementById("modelSelect");
const modelSpecs = document.getElementById("modelSpecs");
const stickerForm = document.getElementById("stickerForm");
const imageUpload = document.getElementById("imageUpload");
const stickerLayer = document.getElementById("stickerLayer");
const stickerQty = document.getElementById("stickerQty");

document.getElementById("year").textContent = new Date().getFullYear();

function currency(amount) {
  return `₹${amount.toLocaleString("en-IN")}`;
}

function renderCategories() {
  categoryGrid.innerHTML = categories
    .map(
      (cat) => `
        <article class="category-card">
          <span>${cat.icon}</span>
          <h3>${cat.name}</h3>
          <p>Top-rated ${cat.name.toLowerCase()} available.</p>
        </article>
      `
    )
    .join("");

  categoryFilter.innerHTML += categories
    .map((cat) => `<option value="${cat.name}">${cat.name}</option>`)
    .join("");
}

function renderProducts(selectedCategory = "all") {
  const visibleProducts =
    selectedCategory === "all"
      ? products
      : products.filter((product) => product.category === selectedCategory);

  productGrid.innerHTML = visibleProducts
    .map(
      (product) => `
        <article class="product-card">
          <h3>${product.name}</h3>
          <p>${product.category}</p>
          <p class="price">${currency(product.price)}</p>
          <button class="btn btn-primary" data-product-id="${product.id}" type="button">Add to Cart</button>
        </article>
      `
    )
    .join("");
}

function renderCart() {
  if (!state.cart.length) {
    cartList.innerHTML = "<li class='cart-item'>Your cart is empty.</li>";
  } else {
    cartList.innerHTML = state.cart
      .map(
        (item, index) => `
          <li class="cart-item">
            <div>
              <strong>${item.name}</strong>
              <p>Qty: ${item.qty}</p>
            </div>
            <div>
              <strong>${currency(item.price * item.qty)}</strong>
              <button class="btn" data-remove-index="${index}" type="button">Remove</button>
            </div>
          </li>
        `
      )
      .join("");
  }

  const subtotal = state.cart.reduce((sum, item) => sum + item.price * item.qty, 0);
  const delivery = subtotal > 0 ? 49 : 0;
  subtotalNode.textContent = currency(subtotal);
  totalNode.textContent = currency(subtotal + delivery);
  cartButton.textContent = `Cart (${state.cart.length})`;
}

function addToCart(item) {
  const existing = state.cart.find((cartItem) => cartItem.name === item.name && cartItem.price === item.price);

  if (existing) {
    existing.qty += item.qty;
  } else {
    state.cart.push({ ...item });
  }

  renderCart();
}

function initPhoneCatalog() {
  Object.keys(phoneCatalog).forEach((brand) => {
    const option = document.createElement("option");
    option.value = brand;
    option.textContent = brand;
    brandSelect.appendChild(option);
  });
}

function updateModelOptions() {
  const brand = brandSelect.value;
  modelSelect.innerHTML = "<option value=''>Select model</option>";

  if (!brand) {
    modelSelect.disabled = true;
    modelSpecs.textContent = "Select a model to view dimensions.";
    return;
  }

  phoneCatalog[brand].forEach((entry) => {
    const option = document.createElement("option");
    option.value = entry.model;
    option.textContent = entry.model;
    option.dataset.scale = entry.previewScale;
    option.dataset.dimensions = entry.dimensions;
    modelSelect.appendChild(option);
  });

  modelSelect.disabled = false;
}

function updatePreviewScale() {
  const selectedOption = modelSelect.options[modelSelect.selectedIndex];

  if (!selectedOption || !selectedOption.dataset.scale) {
    modelSpecs.textContent = "Select a model to view dimensions.";
    stickerLayer.style.inset = "8% 8%";
    return;
  }

  const scale = Number(selectedOption.dataset.scale);
  const margin = Math.round((1 - scale) * 30);
  stickerLayer.style.inset = `${8 + margin}% ${8 + Math.max(0, margin - 2)}%`;
  modelSpecs.textContent = `${brandSelect.value} ${selectedOption.value} • ${selectedOption.dataset.dimensions}`;
}

function uploadPreviewImage(file) {
  if (!file) {
    stickerLayer.style.backgroundImage = "none";
    return;
  }

  const reader = new FileReader();
  reader.onload = (event) => {
    stickerLayer.style.backgroundImage = `url('${event.target.result}')`;
  };
  reader.readAsDataURL(file);
}

categoryFilter.addEventListener("change", (event) => {
  renderProducts(event.target.value);
});

productGrid.addEventListener("click", (event) => {
  const button = event.target.closest("button[data-product-id]");
  if (!button) {
    return;
  }

  const productId = Number(button.dataset.productId);
  const product = products.find((item) => item.id === productId);
  addToCart({ name: product.name, price: product.price, qty: 1 });
});

cartList.addEventListener("click", (event) => {
  const button = event.target.closest("button[data-remove-index]");
  if (!button) {
    return;
  }

  const index = Number(button.dataset.removeIndex);
  state.cart.splice(index, 1);
  renderCart();
});

brandSelect.addEventListener("change", () => {
  updateModelOptions();
  updatePreviewScale();
});

modelSelect.addEventListener("change", updatePreviewScale);

imageUpload.addEventListener("change", (event) => {
  uploadPreviewImage(event.target.files[0]);
});

stickerForm.addEventListener("submit", (event) => {
  event.preventDefault();

  const brand = brandSelect.value;
  const model = modelSelect.value;
  const file = imageUpload.files[0];
  const qty = Number(stickerQty.value);

  if (!brand || !model || !file || qty < 1) {
    alert("Please complete all custom sticker options.");
    return;
  }

  addToCart({
    name: `Custom Back Sticker (${brand} ${model})`,
    price: 499,
    qty
  });

  alert("Custom sticker added to cart!");
});

placeOrder.addEventListener("click", () => {
  if (!state.cart.length) {
    alert("Your cart is empty.");
    return;
  }

  alert("Order placed successfully! Integrate this with payment + backend APIs.");
  state.cart = [];
  renderCart();
});

renderCategories();
renderProducts();
renderCart();
initPhoneCatalog();
