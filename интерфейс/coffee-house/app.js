const PRODUCTS = [
  { id: 1, name: 'Эспрессо',     category: 'coffee',  price: 150, image: 'images/espresso.svg',   desc: 'Крепкий и ароматный' },
  { id: 2, name: 'Капучино',     category: 'coffee',  price: 220, image: 'images/cappuccino.svg', desc: 'С молочной пенкой' },
  { id: 3, name: 'Латте',        category: 'coffee',  price: 250, image: 'images/latte.svg',      desc: 'Нежный и сливочный' },
  { id: 4, name: 'Зелёный чай',  category: 'tea',     price: 180, image: 'images/green-tea.svg',  desc: 'Свежий и бодрящий' },
  { id: 5, name: 'Чёрный чай',   category: 'tea',     price: 180, image: 'images/black-tea.svg',  desc: 'Классический сорт' },
  { id: 6, name: 'Круассан',     category: 'dessert', price: 160, image: 'images/croissant.svg',  desc: 'Хрустящий и мягкий' },
  { id: 7, name: 'Чизкейк',      category: 'dessert', price: 280, image: 'images/cheesecake.svg', desc: 'Нежный десерт' },
  { id: 8, name: 'Тирамису',     category: 'dessert', price: 320, image: 'images/tiramisu.svg',   desc: 'Итальянская классика' },
];

let cart = JSON.parse(localStorage.getItem('coffee-cart') || '{}');
let activeCategory = 'all';

const grid        = document.getElementById('grid');
const filters     = document.getElementById('filters');
const cartBtn     = document.getElementById('cartBtn');
const cartCount   = document.getElementById('cartCount');
const modal       = document.getElementById('modal');
const modalOverlay= document.getElementById('modalOverlay');
const modalClose  = document.getElementById('modalClose');
const cartBody    = document.getElementById('cartBody');
const cartTotal   = document.getElementById('cartTotal');
const checkoutBtn = document.getElementById('checkoutBtn');

/* ---------- Утилиты ---------- */
function showToast(msg) {
  const toast = document.createElement('div');
  toast.className = 'toast';
  toast.textContent = msg;
  document.body.appendChild(toast);
  requestAnimationFrame(() => toast.classList.add('toast--show'));
  setTimeout(() => {
    toast.classList.remove('toast--show');
    setTimeout(() => toast.remove(), 300);
  }, 1800);
}

function saveCart() { localStorage.setItem('coffee-cart', JSON.stringify(cart)); }

function getCartCount() {
  return Object.values(cart).reduce((s, v) => s + v, 0);
}

function getCartTotal() {
  return Object.entries(cart).reduce((sum, [id, qty]) => {
    const p = PRODUCTS.find(x => x.id === Number(id));
    return sum + (p ? p.price * qty : 0);
  }, 0);
}

function updateCartBadge() {
  const count = getCartCount();
  cartCount.textContent = count;
  cartCount.classList.toggle('cart-btn__count--empty', count === 0);
}

/* ---------- Рендер ---------- */
function renderProducts() {
  const list = activeCategory === 'all'
    ? PRODUCTS
    : PRODUCTS.filter(p => p.category === activeCategory);

  grid.innerHTML = list.map(p => `
    <article class="card" data-id="${p.id}">
      <div class="card__image">
        <img src="${p.image}" alt="${p.name}" loading="lazy">
      </div>
      <div class="card__body">
        <h3 class="card__title">${p.name}</h3>
        <p class="card__desc">${p.desc}</p>
        <div class="card__footer">
          <span class="card__price">${p.price} ₽</span>
          <button class="btn btn--add" data-id="${p.id}">+ В корзину</button>
        </div>
      </div>
    </article>
  `).join('');
}

function renderCart() {
  const entries = Object.entries(cart).filter(([, qty]) => qty > 0);

  if (entries.length === 0) {
    cartBody.innerHTML = '<p class="cart-empty">Корзина пуста 🛒</p>';
    cartTotal.textContent = '0 ₽';
    checkoutBtn.disabled = true;
    return;
  }

  cartBody.innerHTML = entries.map(([id, qty]) => {
    const p = PRODUCTS.find(x => x.id === Number(id));
    return `
      <div class="cart-item">
        <img class="cart-item__img" src="${p.image}" alt="${p.name}">
        <div class="cart-item__info">
          <div class="cart-item__name">${p.name}</div>
          <div class="cart-item__price">${p.price} ₽ × ${qty} = ${p.price * qty} ₽</div>
        </div>
        <div class="cart-item__controls">
          <button class="qty-btn" data-action="dec" data-id="${p.id}">−</button>
          <span class="qty">${qty}</span>
          <button class="qty-btn" data-action="inc" data-id="${p.id}">+</button>
          <button class="remove-btn" data-action="remove" data-id="${p.id}">✕</button>
        </div>
      </div>
    `;
  }).join('');

  cartTotal.textContent = getCartTotal() + ' ₽';
  checkoutBtn.disabled = false;
}

/* ---------- Логика корзины ---------- */
function addToCart(id) {
  cart[id] = (cart[id] || 0) + 1;
  saveCart(); updateCartBadge(); renderCart();
  const p = PRODUCTS.find(x => x.id === id);
  showToast(`${p.name} добавлен в корзину`);
}

function changeQty(id, delta) {
  cart[id] = (cart[id] || 0) + delta;
  if (cart[id] <= 0) delete cart[id];
  saveCart(); updateCartBadge(); renderCart();
}

function removeFromCart(id) {
  delete cart[id];
  saveCart(); updateCartBadge(); renderCart();
}

/* ---------- События ---------- */
filters.addEventListener('click', e => {
  const btn = e.target.closest('.filter');
  if (!btn) return;
  filters.querySelectorAll('.filter').forEach(b => b.classList.remove('is-active'));
  btn.classList.add('is-active');
  activeCategory = btn.dataset.category;
  renderProducts();
});

grid.addEventListener('click', e => {
  const btn = e.target.closest('.btn--add');
  if (!btn) return;
  addToCart(Number(btn.dataset.id));
});

cartBody.addEventListener('click', e => {
  const btn = e.target.closest('button');
  if (!btn) return;
  const id = Number(btn.dataset.id);
  const action = btn.dataset.action;
  if (action === 'inc') changeQty(id, 1);
  else if (action === 'dec') changeQty(id, -1);
  else if (action === 'remove') removeFromCart(id);
});

cartBtn.addEventListener('click', () => {
  renderCart();
  modal.classList.add('modal--open');
  document.body.style.overflow = 'hidden';
});

function closeModal() {
  modal.classList.remove('modal--open');
  document.body.style.overflow = '';
}

modalClose.addEventListener('click', closeModal);
modalOverlay.addEventListener('click', closeModal);
document.addEventListener('keydown', e => { if (e.key === 'Escape') closeModal(); });

checkoutBtn.addEventListener('click', () => {
  showToast('Заказ оформлен! Спасибо ☕');
  cart = {};
  saveCart(); updateCartBadge(); renderCart();
  closeModal();
});

/* ---------- Инициализация ---------- */
renderProducts();
updateCartBadge();