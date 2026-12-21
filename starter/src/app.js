import { getAvailableCategories, selectProducts } from "./catalog.js";
import {
  addItem,
  applyPromoCode,
  changeQuantity,
  getCartSummary,
  removeItem,
} from "./cart.js";
import { products } from "./products.js";
import {
  CART_STORAGE_KEY,
  readCartFromStorage,
  writeCartToStorage,
} from "./storage.js";
import {
  DEFAULT_FILTERS,
  readFiltersFromUrl,
  writeFiltersToHistory,
} from "./url-state.js";

const CATEGORY_META = {
  keyboards: { label: "Клавиатуры", icon: "⌨" },
  mice: { label: "Мыши и трекпады", icon: "◉" },
  monitors: { label: "Мониторы", icon: "▣" },
  audio: { label: "Аудио", icon: "◖" },
  cameras: { label: "Камеры", icon: "◎" },
};

const INITIAL_CART = {
  items: [
    {
      productId: 1,
      title: "Механическая клавиатура KeyPro 75",
      price: 8990,
      quantity: 1,
    },
    {
      productId: 4,
      title: "Мышь QuietClick",
      price: 2290,
      quantity: 2,
    },
  ],
  promoCode: null,
};

const moneyFormatter = new Intl.NumberFormat("ru-RU", {
  style: "currency",
  currency: "RUB",
  maximumFractionDigits: 0,
});

const filtersForm = document.querySelector("#catalog-filters");
const promoForm = document.querySelector("#promo-form");
const productTemplate = document.querySelector("#product-card-template");
const cartItemTemplate = document.querySelector("#cart-item-template");

const ui = {
  search: document.querySelector("#catalog-query"),
  category: document.querySelector("#catalog-category"),
  onlyInStock: document.querySelector("#only-in-stock"),
  sort: document.querySelector("#catalog-sort"),
  resetFilters: document.querySelector("#reset-filters"),
  sharePath: document.querySelector("#share-path"),
  storageStatus: document.querySelector("#storage-status"),
  grid: document.querySelector("#catalog-grid"),
  catalogEmpty: document.querySelector("#empty-state"),
  catalogCount: document.querySelector("#summary-count"),
  catalogInStock: document.querySelector("#summary-in-stock"),
  catalogRating: document.querySelector("#summary-rating"),
  headerCartCount: document.querySelector("#header-cart-count"),
  cartItemsCount: document.querySelector("#cart-items-count"),
  cartList: document.querySelector("#cart-list"),
  cartEmpty: document.querySelector("#cart-empty"),
  cartSubtotal: document.querySelector("#cart-subtotal"),
  cartDiscountRow: document.querySelector("#cart-discount-row"),
  cartDiscount: document.querySelector("#cart-discount"),
  cartTotal: document.querySelector("#cart-total"),
  promoCurrent: document.querySelector("#promo-current"),
  promoMessage: document.querySelector("#promo-message"),
  clearCart: document.querySelector("#clear-cart"),
  liveStatus: document.querySelector("#cart-live-status"),
};

const availableCategories = getAvailableCategories(products);

let state = {
  filters: { ...DEFAULT_FILTERS },
  cart: { items: [], promoCode: null },
};

function formatMoney(value) {
  return moneyFormatter.format(value);
}

function renderCategoryOptions(categories) {
  const options = categories.map((category) => {
    const option = document.createElement("option");
    option.value = category;
    option.textContent = CATEGORY_META[category]?.label ?? category;
    return option;
  });

  ui.category.append(...options);
}

function createTag(tag) {
  const item = document.createElement("li");
  item.className = "product-card__tag";
  item.textContent = tag;
  return item;
}

// ПЕРЕНОС из 3.3: readCatalogOptions() — без изменений.
function readCatalogOptions() {
  throw new Error("Перенесите readCatalogOptions() из задания 3.3");
}

function syncFilterControls(filters) {
  // TODO: перенесите filters в значения input, select и checkbox.
  // Эта функция особенно нужна после загрузки страницы и события popstate.
  console.log("Фильтры для элементов формы:", filters);
}

// ПЕРЕНОС из 3.3: createProductCard() — без изменений.
function createProductCard(product, cart) {
  throw new Error("Перенесите createProductCard() из задания 3.3");
}

// ПЕРЕНОС из 3.3: renderCatalogSummary() — без изменений.
function renderCatalogSummary(summary) {
  throw new Error("Перенесите renderCatalogSummary() из задания 3.3");
}

// ПЕРЕНОС из 3.3: renderCatalog() — без изменений.
function renderCatalog(items, cart) {
  throw new Error("Перенесите renderCatalog() из задания 3.3");
}

// ПЕРЕНОС из 3.3: createCartItem() — без изменений.
function createCartItem(cartItem) {
  throw new Error("Перенесите createCartItem() из задания 3.3");
}

// ПЕРЕНОС из 3.3: renderCart() — без изменений.
function renderCart(cart) {
  throw new Error("Перенесите renderCart() из задания 3.3");
}

function renderPersistenceInfo() {
  const path = `${window.location.pathname}${window.location.search}`;
  const cartSummary = getCartSummary(state.cart);

  ui.sharePath.textContent = path || "/";
  ui.sharePath.title = window.location.href;
  ui.storageStatus.textContent =
    cartSummary.itemsCount === 0
      ? `Пустая корзина · ${CART_STORAGE_KEY}`
      : `${cartSummary.itemsCount} шт. сохранено · ${CART_STORAGE_KEY}`;
}

function announce(message) {
  ui.liveStatus.textContent = "";
  requestAnimationFrame(() => {
    ui.liveStatus.textContent = message;
  });
}

function commitFilters(nextFilters, historyMode) {
  state = {
    ...state,
    filters: nextFilters,
  };

  syncFilterControls(state.filters);
  writeFiltersToHistory(state.filters, historyMode);
  render();
}

function commitCart(nextCart, message) {
  state = {
    ...state,
    cart: nextCart,
  };

  // TODO: сохраните следующую корзину через writeCartToStorage().
  render();
  announce(message);
}

function render() {
  const result = selectProducts(products, state.filters);

  renderCatalogSummary(result.summary);
  renderCatalog(result.items, state.cart);
  renderCart(state.cart);
  renderPersistenceInfo();
}

function handleSearchInput() {
  commitFilters(readCatalogOptions(), "replace");
}

function handleDiscreteFilterChange() {
  // TODO: дискретный выбор должен создавать отдельную запись истории.
  // Пока фильтры работают, но используется неверный режим.
  commitFilters(readCatalogOptions(), "replace");
}

function handleResetFilters() {
  filtersForm.reset();

  // TODO: сброс должен записать отдельное осмысленное состояние истории.
  commitFilters({ ...DEFAULT_FILTERS }, "replace");
}

function handlePopState(event) {
  // TODO: URL уже изменился. Прочитайте его, обновите state.filters,
  // синхронизируйте элементы формы и вызовите render().
  console.log("popstate:", event);
  console.log("Текущий URL:", window.location.href);
}

// ПЕРЕНОС из 3.3: handleCatalogClick() — без изменений.
function handleCatalogClick(event) {
  throw new Error("Перенесите handleCatalogClick() из задания 3.3");
}

// ПЕРЕНОС из 3.3: handleCartClick() — без изменений.
function handleCartClick(event) {
  throw new Error("Перенесите handleCartClick() из задания 3.3");
}

// ПЕРЕНОС из 3.3: handlePromoSubmit() — без изменений.
function handlePromoSubmit(event) {
  throw new Error("Перенесите handlePromoSubmit() из задания 3.3");
}

// ПЕРЕНОС из 3.3: handleClearCart() — без изменений.
function handleClearCart() {
  throw new Error("Перенесите handleClearCart() из задания 3.3");
}

renderCategoryOptions(availableCategories);

state = {
  filters: readFiltersFromUrl(
    new URL(window.location.href),
    availableCategories,
  ),
  cart: readCartFromStorage(INITIAL_CART, products),
};

// TODO: синхронизируйте форму с прочитанными фильтрами.
syncFilterControls(state.filters);

// После реализации эти вызовы канонизируют URL и сохранят fallback-cart.
writeFiltersToHistory(state.filters, "replace");
writeCartToStorage(state.cart);

filtersForm.addEventListener("submit", (event) => {
  event.preventDefault();
});
ui.search.addEventListener("input", handleSearchInput);
ui.category.addEventListener("change", handleDiscreteFilterChange);
ui.onlyInStock.addEventListener("change", handleDiscreteFilterChange);
ui.sort.addEventListener("change", handleDiscreteFilterChange);
ui.resetFilters.addEventListener("click", handleResetFilters);

// ПЕРЕНОС из 3.3: четыре listeners каталога, корзины, промокода и очистки.

window.addEventListener("popstate", handlePopState);

render();
