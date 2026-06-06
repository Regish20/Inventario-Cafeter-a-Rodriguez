const seedProducts = [
  { id: 1, name: "Café arábica premium", category: "Café", stock: 18, minimum: 8, unit: "kg", price: 42, symbol: "☕" },
  { id: 2, name: "Café descafeinado", category: "Café", stock: 4, minimum: 6, unit: "kg", price: 46, symbol: "☕" },
  { id: 3, name: "Leche entera", category: "Lácteos", stock: 8, minimum: 12, unit: "litros", price: 5.2, symbol: "▯" },
  { id: 4, name: "Leche vegetal", category: "Lácteos", stock: 14, minimum: 8, unit: "litros", price: 11, symbol: "▯" },
  { id: 5, name: "Jarabe de vainilla", category: "Insumos", stock: 3, minimum: 5, unit: "botellas", price: 24, symbol: "♨" },
  { id: 6, name: "Chocolate en polvo", category: "Insumos", stock: 9, minimum: 4, unit: "kg", price: 28, symbol: "◐" },
  { id: 7, name: "Vasos de 12 oz", category: "Descartables", stock: 42, minimum: 50, unit: "unidades", price: .45, symbol: "♜" },
  { id: 8, name: "Tapas para vaso", category: "Descartables", stock: 76, minimum: 40, unit: "unidades", price: .18, symbol: "◯" },
  { id: 9, name: "Azúcar rubia", category: "Insumos", stock: 16, minimum: 7, unit: "kg", price: 5.8, symbol: "◇" },
  { id: 10, name: "Servilletas", category: "Descartables", stock: 12, minimum: 8, unit: "paquetes", price: 7.5, symbol: "▱" },
  { id: 11, name: "Canela molida", category: "Insumos", stock: 5, minimum: 3, unit: "kg", price: 18, symbol: "✦" },
  { id: 12, name: "Crema de leche", category: "Lácteos", stock: 10, minimum: 5, unit: "litros", price: 13.5, symbol: "▯" }
];

const movements = [
  { name: "Café arábica premium", detail: "Entrada · Compra a proveedor", amount: "+ 6 kg", time: "Hace 24 min", type: "in" },
  { name: "Leche entera", detail: "Salida · Consumo en barra", amount: "− 4 litros", time: "Hace 48 min", type: "out" },
  { name: "Vasos de 12 oz", detail: "Salida · Consumo diario", amount: "− 18 und.", time: "Hace 1 h", type: "out" },
  { name: "Chocolate en polvo", detail: "Entrada · Ajuste de stock", amount: "+ 2 kg", time: "Ayer, 5:40 pm", type: "in" },
  { name: "Leche vegetal", detail: "Entrada · Compra a proveedor", amount: "+ 8 litros", time: "Ayer, 3:12 pm", type: "in" },
  { name: "Jarabe de vainilla", detail: "Salida · Consumo en barra", amount: "− 1 botella", time: "Ayer, 11:05 am", type: "out" }
];

const suppliers = [
  { name: "Tostaduría Andina", initials: "TA", category: "Café de especialidad", contact: "Ana Salazar", frequency: "Cada 15 días" },
  { name: "Lácteos del Valle", initials: "LV", category: "Leche y derivados", contact: "Luis Mendoza", frequency: "Cada semana" },
  { name: "EcoPack Perú", initials: "EP", category: "Vasos y descartables", contact: "Claudia Ríos", frequency: "Cada mes" }
];

let products = JSON.parse(localStorage.getItem("cafeRodriguezProducts")) || seedProducts;
let activeCategory = "Todos";

const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => [...document.querySelectorAll(selector)];
const money = (value) => `S/ ${value.toLocaleString("es-PE", { minimumFractionDigits: value % 1 ? 2 : 0, maximumFractionDigits: 2 })}`;

function statusFor(product) {
  if (product.stock === 0) return { text: "Agotado", className: "status-out" };
  if (product.stock <= product.minimum) return { text: "Stock bajo", className: "status-low" };
  return { text: "Disponible", className: "status-ok" };
}

function renderMetrics() {
  const low = products.filter((product) => product.stock <= product.minimum);
  const value = products.reduce((sum, product) => sum + product.stock * product.price, 0);
  $("#metricProducts").textContent = products.length;
  $("#inventoryCount").textContent = products.length;
  $("#metricLow").textContent = low.length;
  $("#metricValue").textContent = money(value);
  $("#donutTotal").textContent = products.length;
}

function renderLowStock() {
  const list = products.filter((product) => product.stock <= product.minimum).slice(0, 4);
  $("#lowStockList").innerHTML = list.length ? list.map((product) => {
    const percent = Math.min(100, (product.stock / product.minimum) * 100);
    return `<div class="stock-row">
      <div class="product-symbol">${product.symbol || "□"}</div>
      <div class="stock-info"><strong>${product.name}</strong><span>Mínimo: ${product.minimum} ${product.unit}</span></div>
      <div class="stock-level"><i style="width:${percent}%"></i></div>
      <div class="stock-quantity">${product.stock} ${product.unit}</div>
    </div>`;
  }).join("") : `<div class="empty-state" style="display:block;padding:30px"><strong>Todo abastecido</strong><span>No hay productos con stock bajo.</span></div>`;
}

function renderCategories() {
  const names = ["Café", "Lácteos", "Insumos", "Descartables"];
  const colors = ["var(--green)", "var(--gold)", "var(--orange)", "var(--rose)"];
  const counts = names.map((name) => products.filter((product) => product.category === name).length);
  $("#categoryLegend").innerHTML = names.map((name, index) => `<div class="legend-row"><i style="background:${colors[index]}"></i><span>${name}</span><strong>${counts[index]}</strong></div>`).join("");
  const total = products.length || 1;
  let acc = 0;
  const ranges = counts.map((count, index) => {
    const start = acc;
    acc += (count / total) * 100;
    return `${colors[index]} ${start}% ${acc}%`;
  });
  $("#categoryDonut").style.background = `conic-gradient(${ranges.join(",")})`;
}

function renderMovements() {
  const movementMarkup = (movement) => `<div class="movement-row">
    <div class="movement-symbol ${movement.type === "in" ? "green" : "orange"}">${movement.type === "in" ? "↘" : "↗"}</div>
    <div class="movement-info"><strong>${movement.name}</strong><span>${movement.detail}</span></div>
    <div class="movement-amount ${movement.type === "in" ? "positive" : ""}">${movement.amount}<span>${movement.time}</span></div>
  </div>`;
  $("#movementList").innerHTML = movements.slice(0, 4).map(movementMarkup).join("");
  $("#fullMovementList").innerHTML = movements.map((movement) => `<div class="movement-row">
    <div class="movement-symbol ${movement.type === "in" ? "green" : "orange"}">${movement.type === "in" ? "↘" : "↗"}</div>
    <div class="movement-info"><strong>${movement.name}</strong><span>${movement.detail}</span></div>
    <div class="movement-date">${movement.time}</div>
    <div class="movement-amount ${movement.type === "in" ? "positive" : ""}">${movement.amount}</div>
  </div>`).join("");
}

function renderInventory() {
  const query = $("#inventorySearch").value.trim().toLowerCase();
  const filtered = products.filter((product) => (activeCategory === "Todos" || product.category === activeCategory) && product.name.toLowerCase().includes(query));
  $("#inventoryTable").innerHTML = filtered.map((product) => {
    const status = statusFor(product);
    return `<tr>
      <td><div class="table-product"><div class="product-symbol">${product.symbol || "□"}</div><div><strong>${product.name}</strong><span>Actualizado hoy</span></div></div></td>
      <td><span class="category-tag">${product.category}</span></td>
      <td><strong>${product.stock}</strong> ${product.unit}<br><span style="color:var(--muted);font-size:8px">Mín. ${product.minimum}</span></td>
      <td><span class="status-tag ${status.className}">${status.text}</span></td>
      <td>${money(product.stock * product.price)}</td>
      <td><button class="row-action" data-product-id="${product.id}">•••</button></td>
    </tr>`;
  }).join("");
  $("#inventoryEmpty").style.display = filtered.length ? "none" : "block";
  $(".table-wrap").style.display = filtered.length ? "block" : "none";
}

function renderSuppliers() {
  $("#supplierGrid").innerHTML = suppliers.map((supplier, index) => `<article class="panel supplier-card">
    <div class="supplier-top"><div class="supplier-logo" style="${index === 1 ? "background:var(--gold-light);color:var(--gold)" : index === 2 ? "background:var(--rose-light);color:var(--rose)" : ""}">${supplier.initials}</div><button class="icon-button">•••</button></div>
    <h3>${supplier.name}</h3><p>${supplier.category}</p>
    <div class="supplier-meta"><span>Contacto<strong>${supplier.contact}</strong></span><span>Pedidos<strong>${supplier.frequency}</strong></span></div>
  </article>`).join("");
}

function renderAll() {
  renderMetrics();
  renderLowStock();
  renderCategories();
  renderMovements();
  renderInventory();
  renderSuppliers();
}

function showView(view) {
  $$(".view").forEach((section) => section.classList.remove("active"));
  $$(".nav-item").forEach((button) => button.classList.toggle("active", button.dataset.view === view));
  $(`#${view}View`).classList.add("active");
  const titles = { dashboard: "Buenos días, María", inventario: "Inventario", movimientos: "Movimientos", proveedores: "Proveedores", reportes: "Reportes" };
  $("#pageTitle").textContent = titles[view];
  $("#sidebar").classList.remove("open");
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function openModal() {
  $("#productForm").reset();
  $("#modalBackdrop").classList.add("open");
  setTimeout(() => $("#productForm input").focus(), 100);
}

function closeModal() { $("#modalBackdrop").classList.remove("open"); }
function showToast(message) {
  $("#toastMessage").textContent = message;
  $("#toast").classList.add("show");
  clearTimeout(window.toastTimer);
  window.toastTimer = setTimeout(() => $("#toast").classList.remove("show"), 2800);
}

$$(".nav-item").forEach((button) => button.addEventListener("click", () => showView(button.dataset.view)));
$$("[data-view-link]").forEach((button) => button.addEventListener("click", () => showView(button.dataset.viewLink)));
$("#menuButton").addEventListener("click", () => $("#sidebar").classList.toggle("open"));
["#addProductButton", "#addProductButtonTwo"].forEach((selector) => $(selector).addEventListener("click", openModal));
["#modalClose", "#modalCancel"].forEach((selector) => $(selector).addEventListener("click", closeModal));
$("#modalBackdrop").addEventListener("click", (event) => { if (event.target === $("#modalBackdrop")) closeModal(); });
$("#inventorySearch").addEventListener("input", renderInventory);
$("#globalSearch").addEventListener("input", (event) => { showView("inventario"); $("#inventorySearch").value = event.target.value; renderInventory(); });

$("#categoryFilters").addEventListener("click", (event) => {
  const button = event.target.closest("[data-category]");
  if (!button) return;
  activeCategory = button.dataset.category;
  $$(".filter-chip").forEach((chip) => chip.classList.toggle("active", chip === button));
  renderInventory();
});

$("#productForm").addEventListener("submit", (event) => {
  event.preventDefault();
  const data = new FormData(event.currentTarget);
  const category = data.get("category");
  const symbols = { "Café": "☕", "Lácteos": "▯", "Insumos": "◇", "Descartables": "♜" };
  products.unshift({
    id: Date.now(),
    name: data.get("name"),
    category,
    stock: Number(data.get("stock")),
    minimum: Number(data.get("minimum")),
    unit: data.get("unit"),
    price: Number(data.get("price")),
    symbol: symbols[category]
  });
  localStorage.setItem("cafeRodriguezProducts", JSON.stringify(products));
  renderAll();
  closeModal();
  showToast("Producto agregado al inventario.");
});

$("#quickEntry").addEventListener("click", () => showToast("Entrada registrada correctamente."));
$("#quickExit").addEventListener("click", () => showToast("Salida registrada correctamente."));
$("#movementButton").addEventListener("click", () => showToast("Movimiento registrado correctamente."));
$("#notificationButton").addEventListener("click", () => showToast("Tienes productos con stock bajo."));
$("#downloadReport").addEventListener("click", () => showToast("Resumen mensual preparado."));
document.addEventListener("keydown", (event) => {
  if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") { event.preventDefault(); $("#globalSearch").focus(); }
  if (event.key === "Escape") closeModal();
});

renderAll();
