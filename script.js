const STORAGE_KEY = 'royalvogue_marketplace_v1';

// Pre-loaded Royal Data
const defaultState = {
  users: [
    {
      id: 'u-cust-1',
      name: 'Meera Rathore',
      email: 'customer@royalvogue.com',
      password: 'password123',
      role: 'Customer',
      wishlist: ['p-1', 'p-3'],
      orders: [
        {
          id: 'ORD-7812',
          date: '2026-11-28',
          items: [{ title: 'Maharaja Emerald Pocket Chronometer', qty: 1, price: 340 }],
          total: 340
        }
      ]
    },
    {
      id: 'u-sell-1',
      name: 'Vikramaditya Kapoor',
      email: 'merchant@royalvogue.com',
      password: 'password123',
      role: 'Businessman',
      brandName: 'House of Aurelia',
      bio: 'Bespoke heritage timepieces, hand-loomed royal shawls, and palace-grade brassware.',
      verified: true
    }
  ],
  currentUserId: null,
  products: [
    {
      id: 'p-1',
      sellerId: 'u-sell-1',
      sellerBrand: 'House of Aurelia',
      title: 'Maharaja Emerald Pocket Chronometer',
      category: 'Jewelry & Timepieces',
      price: 340,
      stock: 9,
      image: 'https://images.unsplash.com/photo-1509048191080-d2984bad6ae5?auto=format&fit=crop&w=700&q=80',
      description: 'Hand-engraved gold-plated mechanical pocket watch inlaid with emerald-cut enamel.',
      reviews: [
        { userId: 'u-cust-1', userName: 'Meera Rathore', rating: 5, comment: 'Exquisite engraving and weighty royal feel!', date: '2026-12-01' }
      ]
    },
    {
      id: 'p-2',
      sellerId: 'u-sell-1',
      sellerBrand: 'House of Aurelia',
      title: 'Imperial Zardozi Velvet Shawl',
      category: 'Royal Attire',
      price: 215,
      stock: 14,
      image: 'https://images.unsplash.com/photo-1606760227091-3dd870d97f1d?auto=format&fit=crop&w=700&q=80',
      description: 'Midnight navy pure silk-velvet wrap bordered with metallic gold threadwork.',
      reviews: [
        { userId: 'u-cust-1', userName: 'Meera Rathore', rating: 5, comment: 'Drapes like royalty. Zero commission kept the price fair.', date: '2026-12-02' }
      ]
    },
    {
      id: 'p-3',
      sellerId: 'u-sell-1',
      sellerBrand: 'House of Aurelia',
      title: 'Sovereign Oud & Saffron Elixir',
      category: 'Artisanal Scents',
      price: 128,
      stock: 22,
      image: 'https://images.unsplash.com/photo-1594035910387-fea47794261f?auto=format&fit=crop&w=700&q=80',
      description: 'Aged agarwood distilled with Kashmiri saffron and warm amber in a crystal flacon.',
      reviews: [
        { userId: 'u-cust-1', userName: 'Meera Rathore', rating: 4, comment: 'Long-lasting regal aroma.', date: '2026-12-03' }
      ]
    },
    {
      id: 'p-4',
      sellerId: 'u-sell-1',
      sellerBrand: 'House of Aurelia',
      title: 'Gilded Peacock Brass Candelabra',
      category: 'Home & Decor',
      price: 185,
      stock: 7,
      image: 'https://images.unsplash.com/photo-1513519245088-0e12902e5a38?auto=format&fit=crop&w=700&q=80',
      description: 'Hand-cast solid brass five-taper centerpiece inspired by historic palace courts.',
      reviews: []
    }
  ],
  siteReviews: [
    {
      id: 'sr-1',
      userId: 'u-sell-1',
      userName: 'Vikramaditya Kapoor (House of Aurelia)',
      role: 'Businessman',
      rating: 5,
      comment: 'Selling 100% free with zero listing or commission fees has transformed our profit margins.',
      date: '2026-12-01'
    },
    {
      id: 'sr-2',
      userId: 'u-cust-1',
      userName: 'Meera Rathore',
      role: 'Customer',
      rating: 5,
      comment: 'Love the distinct royal aesthetic and direct access to authentic artisans without middleman markups.',
      date: '2026-12-04'
    }
  ],
  cart: []
};

let state = loadState();
let activeSiteFilter = 'All';
let activeStudioTab = 'catalog';
let editingProductId = null;

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : structuredClone(defaultState);
  } catch {
    return structuredClone(defaultState);
  }
}

function saveState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function getCurrentUser() {
  return state.users.find((u) => u.id === state.currentUserId) || null;
}

function showToast(msg) {
  const el = document.getElementById('toast');
  el.textContent = msg;
  el.classList.remove('hidden');
  clearTimeout(showToast._t);
  showToast._t = setTimeout(() => el.classList.add('hidden'), 3200);
}

function getAvgRating(reviews) {
  if (!reviews || !reviews.length) return 0;
  const sum = reviews.reduce((acc, r) => acc + Number(r.rating), 0);
  return +(sum / reviews.length).toFixed(1);
}

function renderStars(score) {
  const full = Math.round(score);
  return '★'.repeat(full) + '☆'.repeat(5 - full);
}

/* ---------------- NAVIGATION ---------------- */
function switchView(viewName) {
  document.querySelectorAll('.view-section').forEach((sec) => sec.classList.add('hidden'));
  document.querySelectorAll('.nav-btn').forEach((btn) => btn.classList.remove('active'));

  const target = document.getElementById(`view-${viewName}`);
  if (target) target.classList.remove('hidden');

  const activeBtn = document.querySelector(`.nav-btn[data-nav="${viewName}"]`);
  if (activeBtn) activeBtn.classList.add('active');

  if (viewName === 'marketplace') renderMarketplace();
  if (viewName === 'profile') renderProfileView();
  if (viewName === 'seller-studio') renderSellerStudio();
  if (viewName === 'community') renderCommunityRatings();
}

document.addEventListener('click', (e) => {
  const navTarget = e.target.closest('[data-nav]');
  if (navTarget) {
    e.preventDefault();
    switchView(navTarget.dataset.nav);
  }

  const closeTarget = e.target.closest('[data-close]');
  if (closeTarget) {
    document.getElementById(closeTarget.dataset.close).classList.add('hidden');
  }
});

/* ---------------- HEADER & STATS ---------------- */
function updateHeaderAndStats() {
  const user = getCurrentUser();
  const slot = document.getElementById('authHeaderSlot');
  const sellerNav = document.getElementById('navSellerStudio');

  if (user) {
    slot.innerHTML = `
      <span style="font-size:0.85rem;color:#f3d266;margin-right:8px;">
        ${user.role === 'Businessman' ? '♛' : '✦'} ${user.name.split(' ')[0]} (${user.role})
      </span>
      <button class="btn btn-outline-light btn-sm" id="logoutBtn">Logout</button>
    `;
    document.getElementById('logoutBtn').onclick = () => {
      state.currentUserId = null;
      saveState();
      updateHeaderAndStats();
      switchView('marketplace');
      showToast('Signed out safely.');
    };
    sellerNav.classList.toggle('hidden', user.role !== 'Businessman');
  } else {
    slot.innerHTML = `<button class="btn btn-gold btn-sm" id="openAuthBtn">Sign In / Join</button>`;
    document.getElementById('openAuthBtn').onclick = () => openAuthModal('login');
    sellerNav.classList.add('hidden');
  }

  const totalQty = state.cart.reduce((s, item) => s + item.qty, 0);
  document.getElementById('cartCount').textContent = totalQty;

  document.getElementById('heroStatProducts').textContent = state.products.length;
  const siteAvg = getAvgRating(state.siteReviews) || 5.0;
  document.getElementById('heroStatSiteRating').textContent = `${siteAvg.toFixed(1)} ★`;
  const totalProductReviews = state.products.reduce((s, p) => s + p.reviews.length, 0);
  document.getElementById('heroStatReviews').textContent = totalProductReviews + state.siteReviews.length;
}

/* ---------------- AUTHENTICATION ---------------- */
function openAuthModal(mode = 'login') {
  document.getElementById('authModal').classList.remove('hidden');
  setAuthMode(mode);
}

function setAuthMode(mode) {
  document.querySelectorAll('.auth-tab').forEach((t) => {
    t.classList.toggle('active', t.dataset.authMode === mode);
  });
  document.getElementById('loginForm').classList.toggle('hidden', mode !== 'login');
  document.getElementById('registerForm').classList.toggle('hidden', mode !== 'register');
  document.getElementById('forgotForm').classList.toggle('hidden', mode !== 'forgot');
}

document.querySelectorAll('.auth-tab').forEach((tab) => {
  tab.addEventListener('click', () => setAuthMode(tab.dataset.authMode));
});

document.querySelectorAll('input[name="regRole"]').forEach((radio) => {
  radio.addEventListener('change', (e) => {
    document.getElementById('businessFieldsWrap').classList.toggle('hidden', e.target.value !== 'Businessman');
  });
});

document.querySelectorAll('.toggle-pass').forEach((btn) => {
  btn.addEventListener('click', () => {
    const inp = document.getElementById(btn.dataset.target);
    const isPass = inp.type === 'password';
    inp.type = isPass ? 'text' : 'password';
    btn.textContent = isPass ? 'Hide' : 'Show';
  });
});

document.getElementById('loginForm').addEventListener('submit', (e) => {
  e.preventDefault();
  const email = document.getElementById('loginEmail').value.trim().toLowerCase();
  const password = document.getElementById('loginPassword').value;
  const user = state.users.find((u) => u.email.toLowerCase() === email && u.password === password);

  if (!user) {
    showToast('Invalid email or password.');
    return;
  }
  state.currentUserId = user.id;
  saveState();
  document.getElementById('authModal').classList.add('hidden');
  updateHeaderAndStats();
  showToast(`Welcome back, ${user.name}!`);
  switchView('profile');
});

document.getElementById('registerForm').addEventListener('submit', (e) => {
  e.preventDefault();
  const role = document.querySelector('input[name="regRole"]:checked').value;
  const name = document.getElementById('regName').value.trim();
  const email = document.getElementById('regEmail').value.trim().toLowerCase();
  const password = document.getElementById('regPassword').value;

  if (state.users.some((u) => u.email.toLowerCase() === email)) {
    showToast('An account with this email already exists.');
    return;
  }

  const newUser = {
    id: 'u-' + Date.now(),
    name,
    email,
    password,
    role,
    wishlist: [],
    orders: [],
    brandName: role === 'Businessman' ? (document.getElementById('regBrand').value.trim() || `${name}'s Royal Emporium`) : '',
    bio: role === 'Businessman' ? (document.getElementById('regBio').value.trim() || 'Independent merchant selling with 0% fees.') : '',
    verified: role === 'Businessman'
  };

  state.users.push(newUser);
  state.currentUserId = newUser.id;
  saveState();
  document.getElementById('authModal').classList.add('hidden');
  updateHeaderAndStats();
  showToast(`Royal ${role} account created!`);
  switchView(role === 'Businessman' ? 'seller-studio' : 'profile');
});

document.getElementById('forgotForm').addEventListener('submit', (e) => {
  e.preventDefault();
  const email = document.getElementById('forgotEmail').value.trim().toLowerCase();
  const newPass = document.getElementById('forgotNewPass').value;
  const user = state.users.find((u) => u.email.toLowerCase() === email);
  if (!user) {
    showToast('No account found with that email.');
    return;
  }
  user.password = newPass;
  saveState();
  showToast('Password updated! Please sign in.');
  setAuthMode('login');
});

document.getElementById('demoCustomerBtn').onclick = () => {
  state.currentUserId = 'u-cust-1';
  saveState();
  document.getElementById('authModal').classList.add('hidden');
  updateHeaderAndStats();
  switchView('profile');
  showToast('Logged in as Demo Customer.');
};

document.getElementById('demoSellerBtn').onclick = () => {
  state.currentUserId = 'u-sell-1';
  saveState();
  document.getElementById('authModal').classList.add('hidden');
  updateHeaderAndStats();
  switchView('seller-studio');
  showToast('Logged in as Demo Businessman.');
};

document.getElementById('heroSellerCta').onclick = () => {
  const user = getCurrentUser();
  if (user && user.role === 'Businessman') {
    switchView('seller-studio');
  } else {
    openAuthModal('register');
    const bizRadio = document.querySelector('input[name="regRole"][value="Businessman"]');
    bizRadio.checked = true;
    bizRadio.dispatchEvent(new Event('change'));
  }
};

/* ---------------- MARKETPLACE ---------------- */
function renderMarketplace() {
  const grid = document.getElementById('productGrid');
  const query = document.getElementById('searchInput').value.trim().toLowerCase();
  const cat = document.getElementById('categoryFilter').value;
  const sort = document.getElementById('sortFilter').value;
  const user = getCurrentUser();

  let list = state.products.filter((p) => {
    const matchQ =
      p.title.toLowerCase().includes(query) ||
      p.description.toLowerCase().includes(query) ||
      p.sellerBrand.toLowerCase().includes(query);
    const matchCat = cat === 'All' || p.category === cat;
    return matchQ && matchCat;
  });

  if (sort === 'rating') list.sort((a, b) => getAvgRating(b.reviews) - getAvgRating(a.reviews));
  if (sort === 'price-asc') list.sort((a, b) => a.price - b.price);
  if (sort === 'price-desc') list.sort((a, b) => b.price - a.price);

  if (!list.length) {
    grid.innerHTML = `<div class="royal-card">No royal treasures match your search filter.</div>`;
    return;
  }

  grid.innerHTML = list
    .map((p) => {
      const avg = getAvgRating(p.reviews);
      const isSaved = user && user.wishlist && user.wishlist.includes(p.id);
      return `
      <article class="product-card">
        <div class="product-img-wrap">
          <img src="${p.image}" alt="${p.title}" />
          <span class="tag-zero-fee">0% Fee Direct</span>
          <button class="wishlist-btn ${isSaved ? 'saved' : ''}" data-wish="${p.id}" title="Save to Wishlist">♥</button>
        </div>
        <div class="product-body">
          <span class="merchant-line">♛ ${p.sellerBrand} • ${p.category}</span>
          <h3 class="product-title">${p.title}</h3>
          <p class="muted-text">${p.description.slice(0, 78)}...</p>
          <div class="rating-row">
            <span class="gold-stars">${avg ? renderStars(avg) : '☆☆☆☆☆'}</span>
            <span>${avg ? `${avg} (${p.reviews.length})` : 'No ratings yet'}</span>
          </div>
          <div class="price-row">
            <span class="price-tag">$${Number(p.price).toFixed(2)}</span>
            <span class="muted-text">${p.stock} in stock</span>
          </div>
          <div class="card-actions">
            <button class="btn btn-navy btn-sm" data-view-product="${p.id}">Details &amp; Rate</button>
            <button class="btn btn-gold btn-sm" data-add-cart="${p.id}" ${p.stock < 1 ? 'disabled' : ''}>
              ${p.stock < 1 ? 'Sold Out' : 'Add to Bag'}
            </button>
          </div>
        </div>
      </article>`;
    })
    .join('');
}

['searchInput', 'categoryFilter', 'sortFilter'].forEach((id) => {
  document.getElementById(id).addEventListener('input', renderMarketplace);
});

document.getElementById('productGrid').addEventListener('click', (e) => {
  const wishBtn = e.target.closest('[data-wish]');
  if (wishBtn) {
    const user = getCurrentUser();
    if (!user) {
      openAuthModal('login');
      showToast('Sign in to save items to your wishlist.');
      return;
    }
    user.wishlist = user.wishlist || [];
    const pid = wishBtn.dataset.wish;
    if (user.wishlist.includes(pid)) {
      user.wishlist = user.wishlist.filter((id) => id !== pid);
      showToast('Removed from wishlist.');
    } else {
      user.wishlist.push(pid);
      showToast('Saved to wishlist!');
    }
    saveState();
    renderMarketplace();
  }

  const viewBtn = e.target.closest('[data-view-product]');
  if (viewBtn) openProductModal(viewBtn.dataset.viewProduct);

  const cartBtn = e.target.closest('[data-add-cart]');
  if (cartBtn) addToCart(cartBtn.dataset.addCart);
});

/* ---------------- PRODUCT DETAILS & CUSTOMER RATING ---------------- */
function openProductModal(productId) {
  const p = state.products.find((item) => item.id === productId);
  if (!p) return;
  const avg = getAvgRating(p.reviews);
  const user = getCurrentUser();

  const body = document.getElementById('productModalBody');
  body.innerHTML = `
    <div style="display:grid;grid-template-columns:1fr 1.2fr;gap:18px;align-items:start;">
      <img src="${p.image}" alt="${p.title}" style="width:100%;border-radius:12px;border:1px solid #d4af37;" />
      <div>
        <span class="merchant-line">♛ Sold by ${p.sellerBrand} (0% Fee Merchant)</span>
        <h3 style="margin:6px 0;">${p.title}</h3>
        <div class="rating-row" style="margin-bottom:8px;">
          <span class="gold-stars">${avg ? renderStars(avg) : '☆☆☆☆☆'}</span>
          <strong>${avg ? `${avg} / 5` : 'Unrated'}</strong>
          <span class="muted-text">(${p.reviews.length} customer reviews)</span>
        </div>
        <p class="muted-text" style="margin-bottom:10px;">${p.description}</p>
        <div class="price-tag" style="margin-bottom:12px;">$${Number(p.price).toFixed(2)}</div>
        <button class="btn btn-gold" id="modalAddCartBtn">Add to Royal Bag</button>
      </div>
    </div>

    <hr class="royal-divider" />
    <h4>Customer Ratings &amp; Reviews</h4>
    <div class="reviews-stack" style="margin:12px 0;">
      ${
        p.reviews.length
          ? p.reviews
              .map(
                (r) => `
          <div class="review-item">
            <div class="review-top">
              <strong>${r.userName}</strong>
              <span class="gold-stars">${renderStars(r.rating)}</span>
            </div>
            <p>${r.comment}</p>
          </div>`
              )
              .join('')
          : '<p class="muted-text">No product reviews yet. Be the first customer to rate this treasure!</p>'
      }
    </div>

    ${
      user && user.role === 'Customer'
        ? `
      <form id="productReviewForm" class="stack-form" style="margin-top:14px;">
        <h5>Rate This Product</h5>
        <select id="prodRateVal" class="input-royal">
          <option value="5">★★★★★ (5 Stars)</option>
          <option value="4">★★★★☆ (4 Stars)</option>
          <option value="3">★★★☆☆ (3 Stars)</option>
          <option value="2">★★☆☆☆ (2 Stars)</option>
          <option value="1">★☆☆☆☆ (1 Star)</option>
        </select>
        <textarea id="prodRateComment" class="input-royal" rows="2" placeholder="Write your review of this item..." required></textarea>
        <button type="submit" class="btn btn-navy">Post Product Rating</button>
      </form>`
        : `<p class="muted-text"><em>Sign in as a <strong>Customer</strong> to submit a product rating.</em></p>`
    }
  `;

  document.getElementById('modalAddCartBtn').onclick = () => addToCart(p.id);

  const revForm = document.getElementById('productReviewForm');
  if (revForm) {
    revForm.onsubmit = (ev) => {
      ev.preventDefault();
      p.reviews.unshift({
        userId: user.id,
        userName: user.name,
        rating: Number(document.getElementById('prodRateVal').value),
        comment: document.getElementById('prodRateComment').value.trim(),
        date: new Date().toISOString().slice(0, 10)
      });
      saveState();
      updateHeaderAndStats();
      renderMarketplace();
      openProductModal(p.id);
      showToast('Thank you! Your product rating is live.');
    };
  }

  document.getElementById('productModal').classList.remove('hidden');
}

/* ---------------- CART & CHECKOUT ---------------- */
function addToCart(productId) {
  const p = state.products.find((x) => x.id === productId);
  if (!p || p.stock < 1) return;
  const existing = state.cart.find((c) => c.productId === productId);
  if (existing) {
    if (existing.qty < p.stock) existing.qty += 1;
  } else {
    state.cart.push({ productId, qty: 1 });
  }
  saveState();
  updateHeaderAndStats();
  showToast(`Added "${p.title}" to your bag.`);
}

document.getElementById('openCartBtn').onclick = () => {
  renderCartModal();
  document.getElementById('cartModal').classList.remove('hidden');
};

function renderCartModal() {
  const container = document.getElementById('cartItemsContainer');
  let total = 0;

  if (!state.cart.length) {
    container.innerHTML = `<p class="muted-text">Your royal bag is currently empty.</p>`;
    document.getElementById('cartTotalAmount').textContent = '$0.00';
    return;
  }

  container.innerHTML = state.cart
    .map((item) => {
      const p = state.products.find((x) => x.id === item.productId);
      if (!p) return '';
      const lineTotal = p.price * item.qty;
      total += lineTotal;
      return `
      <div class="cart-item">
        <div>
          <strong>${p.title}</strong>
          <div class="muted-text">$${p.price} × ${item.qty}</div>
        </div>
        <div style="display:flex;align-items:center;gap:8px;">
          <strong>$${lineTotal.toFixed(2)}</strong>
          <button class="btn btn-danger btn-sm" data-remove-cart="${p.id}">✕</button>
        </div>
      </div>`;
    })
    .join('');

  document.getElementById('cartTotalAmount').textContent = `$${total.toFixed(2)}`;
}

document.getElementById('cartItemsContainer').addEventListener('click', (e) => {
  const rem = e.target.closest('[data-remove-cart]');
  if (rem) {
    state.cart = state.cart.filter((c) => c.productId !== rem.dataset.removeCart);
    saveState();
    updateHeaderAndStats();
    renderCartModal();
  }
});

document.getElementById('checkoutBtn').onclick = () => {
  if (!state.cart.length) return;
  const user = getCurrentUser();
  if (!user) {
    document.getElementById('cartModal').classList.add('hidden');
    openAuthModal('login');
    showToast('Please sign in to complete your order.');
    return;
  }

  let total = 0;
  const orderItems = [];
  state.cart.forEach((c) => {
    const p = state.products.find((x) => x.id === c.productId);
    if (p) {
      p.stock = Math.max(0, p.stock - c.qty);
      total += p.price * c.qty;
      orderItems.push({ title: p.title, qty: c.qty, price: p.price });
    }
  });

  user.orders = user.orders || [];
  user.orders.unshift({
    id: 'ORD-' + Math.floor(1000 + Math.random() * 9000),
    date: new Date().toISOString().slice(0, 10),
    items: orderItems,
    total
  });

  state.cart = [];
  saveState();
  updateHeaderAndStats();
  renderMarketplace();
  document.getElementById('cartModal').classList.add('hidden');
  showToast('Royal order confirmed! View it in your Profile.');
};

/* ---------------- DISTINCT PROFILES (CUSTOMER VS BUSINESSMAN) ---------------- */
function renderProfileView() {
  const container = document.getElementById('profileContainer');
  const user = getCurrentUser();

  if (!user) {
    container.innerHTML = `
      <div class="royal-card" style="text-align:center;padding:40px;">
        <h2>Access Your Royal Profile</h2>
        <p class="muted-text" style="margin:10px 0 18px;">
          Sign in as a <strong>Customer</strong> to view wishlists &amp; orders, or as a <strong>Businessman</strong> to manage your 0%-fee storefront.
        </p>
        <button class="btn btn-gold" onclick="openAuthModal('login')">Sign In or Register</button>
      </div>`;
    return;
  }

  // CUSTOMER PROFILE
  if (user.role === 'Customer') {
    const wishedProducts = state.products.filter((p) => (user.wishlist || []).includes(p.id));
    const myProductReviews = [];
    state.products.forEach((p) => {
      p.reviews.forEach((r) => {
        if (r.userId === user.id) myProductReviews.push({ product: p.title, ...r });
      });
    });
    const mySiteReviews = state.siteReviews.filter((r) => r.userId === user.id);

    container.innerHTML = `
      <div class="profile-banner">
        <div>
          <span class="eyebrow" style="color:#f3d266;">Distinguished Buyer Account</span>
          <h2>${user.name} <span class="verified-badge">Customer</span></h2>
          <p style="color:#dbe3f4;">${user.email}</p>
        </div>
        <button class="btn btn-gold" data-nav="marketplace">Continue Shopping</button>
      </div>

      <div class="two-col-grid">
        <div class="royal-card">
          <h3>Saved Wishlist (${wishedProducts.length})</h3>
          <div class="reviews-stack" style="margin-top:12px;">
            ${
              wishedProducts.length
                ? wishedProducts
                    .map(
                      (p) => `
                <div class="review-item" style="display:flex;justify-content:space-between;align-items:center;">
                  <div>
                    <strong>${p.title}</strong>
                    <div class="muted-text">$${p.price} • ${p.sellerBrand}</div>
                  </div>
                  <button class="btn btn-gold btn-sm" onclick="addToCart('${p.id}')">Add to Bag</button>
                </div>`
                    )
                    .join('')
                : '<p class="muted-text">No saved items yet. Click ♥ on any product.</p>'
            }
          </div>

          <hr class="royal-divider" />
          <h3>My Product &amp; Website Ratings</h3>
          <div class="reviews-stack" style="margin-top:10px;">
            ${myProductReviews
              .map(
                (r) => `
              <div class="review-item">
                <strong>Product: ${r.product}</strong> — <span class="gold-stars">${renderStars(r.rating)}</span>
                <p class="muted-text">${r.comment}</p>
              </div>`
              )
              .join('')}
            ${mySiteReviews
              .map(
                (r) => `
              <div class="review-item">
                <strong>Platform Review</strong> — <span class="gold-stars">${renderStars(r.rating)}</span>
                <p class="muted-text">${r.comment}</p>
              </div>`
              )
              .join('')}
            ${!myProductReviews.length && !mySiteReviews.length ? '<p class="muted-text">You have not posted any ratings yet.</p>' : ''}
          </div>
        </div>

        <div class="royal-card">
          <h3>Order History (${(user.orders || []).length})</h3>
          <div class="reviews-stack" style="margin-top:12px;">
            ${
              (user.orders || []).length
                ? user.orders
                    .map(
                      (o) => `
                <div class="review-item">
                  <div class="review-top">
                    <strong>Order #${o.id}</strong>
                    <span class="badge-gold">$${Number(o.total).toFixed(2)}</span>
                  </div>
                  <div class="muted-text">Date: ${o.date}</div>
                  <ul style="margin:8px 0 0 18px;font-size:0.9rem;">
                    ${o.items.map((i) => `<li>${i.title} × ${i.qty} ($${i.price})</li>`).join('')}
                  </ul>
                </div>`
                    )
                    .join('')
                : '<p class="muted-text">No orders placed yet.</p>'
            }
          </div>
        </div>
      </div>`;
    return;
  }

  // BUSINESSMAN PROFILE
  const myProducts = state.products.filter((p) => p.sellerId === user.id);
  const allCustomerFeedback = myProducts.flatMap((p) => p.reviews.map((r) => ({ product: p.title, ...r })));
  const avgMerchantRating = getAvgRating(allCustomerFeedback);

  container.innerHTML = `
    <div class="profile-banner">
      <div>
        <span class="eyebrow" style="color:#f3d266;">Sovereign Merchant Storefront</span>
        <h2>${user.brandName} <span class="verified-badge">✓ Verified Merchant</span></h2>
        <p style="color:#dbe3f4;">Proprietor: ${user.name} (${user.email})</p>
        <p style="color:#cbd5e1;margin-top:4px;">${user.bio}</p>
      </div>
      <div style="display:flex;gap:10px;flex-wrap:wrap;">
        <button class="btn btn-gold" data-nav="seller-studio">Open Merchant &amp; AI Studio</button>
      </div>
    </div>

    <div class="zero-fee-banner-box" style="margin-bottom:20px;">
      ✦ <strong>Sell Free Forever Active:</strong> 0% Listing Fee • 0% Commission • 100% of every sale goes directly to ${user.brandName}.
    </div>

    <div class="two-col-grid">
      <div class="royal-card">
        <h3>Merchant Performance Snapshot</h3>
        <div class="split-row" style="margin-top:12px;"><span>Active Listings</span><strong>${myProducts.length}</strong></div>
        <div class="split-row" style="margin-top:8px;"><span>Platform Fee Charged</span><strong style="color:#136f4a;">$0.00 (0%)</strong></div>
        <div class="split-row" style="margin-top:8px;"><span>Merchant Reputation</span><strong>${avgMerchantRating ? `${avgMerchantRating} ★ (${allCustomerFeedback.length})` : 'New Store'}</strong></div>
        <hr class="royal-divider" />
        <h4>Update Storefront Bio</h4>
        <form id="updateBrandForm" class="stack-form" style="margin-top:8px;">
          <input type="text" id="editBrandName" class="input-royal" value="${user.brandName}" required />
          <textarea id="editBrandBio" class="input-royal" rows="2" required>${user.bio}</textarea>
          <button type="submit" class="btn btn-navy">Save Storefront Details</button>
        </form>
      </div>

      <div class="royal-card">
        <h3>Recent Customer Feedback on Your Products</h3>
        <div class="reviews-stack" style="margin-top:12px;">
          ${
            allCustomerFeedback.length
              ? allCustomerFeedback
                  .map(
                    (f) => `
              <div class="review-item">
                <div class="review-top">
                  <strong>${f.product}</strong>
                  <span class="gold-stars">${renderStars(f.rating)}</span>
                </div>
                <p>"${f.comment}" — <small>${f.userName}</small></p>
              </div>`
                  )
                  .join('')
              : '<p class="muted-text">No customer product reviews yet.</p>'
          }
        </div>
      </div>
    </div>`;

  document.getElementById('updateBrandForm').onsubmit = (e) => {
    e.preventDefault();
    user.brandName = document.getElementById('editBrandName').value.trim();
    user.bio = document.getElementById('editBrandBio').value.trim();
    state.products.forEach((p) => {
      if (p.sellerId === user.id) p.sellerBrand = user.brandName;
    });
    saveState();
    renderProfileView();
    showToast('Storefront profile updated!');
  };
}

/* ---------------- BUSINESSMAN STUDIO: 0% FEE UPLOAD + SMART AI MARKETING ---------------- */
function renderSellerStudio() {
  const container = document.getElementById('sellerStudioContainer');
  const user = getCurrentUser();

  if (!user || user.role !== 'Businessman') {
    container.innerHTML = `<div class="royal-card"><h3>Businessman Access Only</h3><p class="muted-text">Please sign in with a Businessman account to upload products for free.</p></div>`;
    return;
  }

  const myProducts = state.products.filter((p) => p.sellerId === user.id);
  const editingProd = editingProductId ? myProducts.find((p) => p.id === editingProductId) : null;

  container.innerHTML = `
    <div class="section-head">
      <div>
        <span class="eyebrow">0% Commission Merchant Suite</span>
        <h2>${user.brandName} — Studio</h2>
      </div>
      <div class="zero-fee-banner-box">✦ Sell Free Forever: 0% Listing &amp; Selling Fees</div>
    </div>

    <div class="studio-tabs">
      <button class="pill-btn ${activeStudioTab === 'catalog' ? 'active' : ''}" data-studio-tab="catalog">1. Zero-Fee Product Manager</button>
      <button class="pill-btn ${activeStudioTab === 'ai-marketing' ? 'active' : ''}" data-studio-tab="ai-marketing">2. Smart Marketing Assistant (AI)</button>
    </div>

    ${
      activeStudioTab === 'catalog'
        ? `
      <div class="two-col-grid">
        <div class="royal-card">
          <h3>${editingProd ? 'Edit Product' : 'Upload New Product (Free)'}</h3>
          <form id="productManageForm" class="stack-form" style="margin-top:12px;">
            <label class="field-label">Product Title</label>
            <input type="text" id="prodTitle" class="input-royal" value="${editingProd ? editingProd.title : ''}" placeholder="e.g., Royal Filigree Cufflinks" required />

            <label class="field-label">Category</label>
            <select id="prodCategory" class="input-royal">
              ${['Jewelry & Timepieces', 'Royal Attire', 'Home & Decor', 'Artisanal Scents', 'Gourmet & Tea']
                .map((c) => `<option value="${c}" ${editingProd && editingProd.category === c ? 'selected' : ''}>${c}</option>`)
                .join('')}
            </select>

            <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;">
              <div>
                <label class="field-label">Price ($)</label>
                <input type="number" step="0.01" min="1" id="prodPrice" class="input-royal full-width" value="${editingProd ? editingProd.price : ''}" required />
              </div>
              <div>
                <label class="field-label">Stock Quantity</label>
                <input type="number" min="1" id="prodStock" class="input-royal full-width" value="${editingProd ? editingProd.stock : '10'}" required />
              </div>
            </div>

            <label class="field-label">Product Image URL</label>
            <input type="url" id="prodImage" class="input-royal" value="${
              editingProd ? editingProd.image : 'https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?auto=format&fit=crop&w=700&q=80'
            }" required />

            <label class="field-label">Description</label>
            <textarea id="prodDesc" class="input-royal" rows="3" placeholder="Highlight craftsmanship, materials, and heritage..." required>${editingProd ? editingProd.description : ''}</textarea>

            <div class="split-row">
              <span>Listing &amp; Commission Fee:</span>
              <strong style="color:#136f4a;">$0.00 (Sell Free Forever)</strong>
            </div>

            <button type="submit" class="btn btn-gold">${editingProd ? 'Save Product Changes' : 'Publish Product for Free'}</button>
            ${editingProd ? `<button type="button" class="btn btn-outline-light" style="color:#181c29;" id="cancelEditProd">Cancel Edit</button>` : ''}
          </form>
        </div>

        <div class="royal-card">
          <h3>Your Live Catalog (${myProducts.length})</h3>
          <div class="reviews-stack" style="margin-top:12px;">
            ${myProducts
              .map(
                (p) => `
              <div class="review-item" style="display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;">
                <div>
                  <strong>${p.title}</strong>
                  <div class="muted-text">$${p.price} • Stock: ${p.stock} • Rating: ${getAvgRating(p.reviews) || 'New'} ★</div>
                </div>
                <div style="display:flex;gap:8px;">
                  <button class="btn btn-navy btn-sm" data-edit-prod="${p.id}">Edit</button>
                  <button class="btn btn-danger btn-sm" data-del-prod="${p.id}">Delete</button>
                </div>
              </div>`
              )
              .join('')}
          </div>
        </div>
      </div>`
        : renderSmartMarketingTab(myProducts)
    }
  `;

  document.querySelectorAll('[data-studio-tab]').forEach((btn) => {
    btn.onclick = () => {
      activeStudioTab = btn.dataset.studioTab;
      renderSellerStudio();
    };
  });

  const prodForm = document.getElementById('productManageForm');
  if (prodForm) {
    prodForm.onsubmit = (e) => {
      e.preventDefault();
      const payload = {
        title: document.getElementById('prodTitle').value.trim(),
        category: document.getElementById('prodCategory').value,
        price: Number(document.getElementById('prodPrice').value),
        stock: Number(document.getElementById('prodStock').value),
        image: document.getElementById('prodImage').value.trim(),
        description: document.getElementById('prodDesc').value.trim()
      };

      if (editingProd) {
        Object.assign(editingProd, payload);
        editingProductId = null;
        showToast('Product updated!');
      } else {
        state.products.unshift({
          id: 'p-' + Date.now(),
          sellerId: user.id,
          sellerBrand: user.brandName,
          reviews: [],
          ...payload
        });
        showToast('Product published with 0% fees!');
      }
      saveState();
      updateHeaderAndStats();
      renderSellerStudio();
    };
  }

  const cancelEdit = document.getElementById('cancelEditProd');
  if (cancelEdit) {
    cancelEdit.onclick = () => {
      editingProductId = null;
      renderSellerStudio();
    };
  }

  document.querySelectorAll('[data-edit-prod]').forEach((btn) => {
    btn.onclick = () => {
      editingProductId = btn.dataset.editProd;
      renderSellerStudio();
    };
  });

  document.querySelectorAll('[data-del-prod]').forEach((btn) => {
    btn.onclick = () => {
      state.products = state.products.filter((p) => p.id !== btn.dataset.delProd);
      saveState();
      updateHeaderAndStats();
      renderSellerStudio();
      showToast('Product removed from catalog.');
    };
  });

  const aiForm = document.getElementById('aiMarketingForm');
  if (aiForm) {
    aiForm.onsubmit = (e) => {
      e.preventDefault();
      const prod = myProducts.find((p) => p.id === document.getElementById('aiProductSelect').value) || myProducts[0];
      const goal = document.getElementById('aiGoalSelect').value;
      const out = document.getElementById('aiMarketingOutput');
      out.classList.remove('hidden');
      out.innerHTML = generateMarketingPlan(prod, goal);
    };
  }
}

function renderSmartMarketingTab(myProducts) {
  if (!myProducts.length) {
    return `<div class="royal-card"><p>Add at least one product in the Catalog tab to generate AI marketing campaigns.</p></div>`;
  }
  const totalReviews = myProducts.reduce((s, p) => s + p.reviews.length, 0);
  const topProd = [...myProducts].sort((a, b) => getAvgRating(b.reviews) - getAvgRating(a.reviews))[0];

  return `
    <div class="two-col-grid">
      <div class="royal-card">
        <h3>Smart Marketing Assistant</h3>
        <p class="muted-text">Generate social captions, campaign ideas, discount offers, and target audience segments.</p>
        <form id="aiMarketingForm" class="stack-form" style="margin-top:12px;">
          <label class="field-label">Select Your Product</label>
          <select id="aiProductSelect" class="input-royal">
            ${myProducts.map((p) => `<option value="${p.id}">${p.title} ($${p.price})</option>`).join('')}
          </select>

          <label class="field-label">Campaign Objective</label>
          <select id="aiGoalSelect" class="input-royal">
            <option value="launch">Grand Luxury Launch</option>
            <option value="festive">Festive &amp; Gifting Surge</option>
            <option value="repeat">VIP Repeat Buyer Retention</option>
          </select>

          <button type="submit" class="btn btn-gold">Generate Royal Campaign</button>
        </form>
        <div id="aiMarketingOutput" class="ai-output-box hidden"></div>
      </div>

      <div class="royal-card">
        <h3>Merchant Engagement &amp; Customer Segments</h3>
        <div class="split-row" style="margin-top:12px;"><span>Top Rated Item</span><strong>${topProd.title}</strong></div>
        <div class="split-row" style="margin-top:8px;"><span>Total Customer Reviews</span><strong>${totalReviews}</strong></div>
        <div class="split-row" style="margin-top:8px;"><span>Margin Saved via 0% Fee</span><strong style="color:#136f4a;">100% Retained</strong></div>
        <hr class="royal-divider" />
        <h4>Identified Customer Groups</h4>
        <ul style="margin:8px 0 0 18px;font-size:0.9rem;color:#334155;">
          <li><strong>Heritage Collectors:</strong> High repeat affinity for Jewelry &amp; Decor.</li>
          <li><strong>Occasion Gifters:</strong> Peak conversion on bundled Scents &amp; Attire.</li>
          <li><strong>Direct-to-Artisan Buyers:</strong> Motivated by 0% middleman markup badges.</li>
        </ul>
      </div>
    </div>`;
}

function generateMarketingPlan(prod, goal) {
  const offerMap = {
    launch: 'Complimentary Royal Velvet Gift Box on first 20 orders',
    festive: '12% Sovereign Bundle Privilege when paired with any second item',
    repeat: 'VIP Early Access + $15 Loyalty Credit on next purchase'
  };
  return `<strong>♛ AI Campaign Blueprint for "${prod.title}"</strong>

<strong>1. Social Media Caption:</strong>
"Crafted for those who appreciate timeless prestige. Discover ${prod.title} — sold directly by ${prod.sellerBrand} with 0% platform markups. ✨ #RoyalVogue #ArtisanLuxury"

<strong>2. Recommended Offer:</strong>
${offerMap[goal]}

<strong>3. Target Audience & Next Action:</strong>
Focus on luxury gift shoppers and heritage enthusiasts. Encourage verified buyers to leave a 5-star review to boost catalog rank.`;
}

/* ---------------- ROYAL COMMUNITY PLATFORM RATINGS ---------------- */
function renderCommunityRatings() {
  const all = state.siteReviews;
  const buyers = all.filter((r) => r.role === 'Customer');
  const sellers = all.filter((r) => r.role === 'Businessman');

  const overall = getAvgRating(all) || 5.0;
  document.getElementById('siteOverallScore').textContent = overall.toFixed(1);
  document.getElementById('siteOverallStars').textContent = renderStars(overall);
  document.getElementById('siteTotalCount').textContent = `Based on ${all.length} verified platform ratings`;
  document.getElementById('buyerAvgScore').textContent = buyers.length ? `${getAvgRating(buyers).toFixed(1)} ★ (${buyers.length})` : 'No ratings';
  document.getElementById('sellerAvgScore').textContent = sellers.length ? `${getAvgRating(sellers).toFixed(1)} ★ (${sellers.length})` : 'No ratings';

  const filtered = activeSiteFilter === 'All' ? all : all.filter((r) => r.role === activeSiteFilter);
  const listEl = document.getElementById('siteReviewsList');

  listEl.innerHTML = filtered
    .map(
      (r) => `
    <div class="review-item">
      <div class="review-top">
        <div>
          <strong>${r.userName}</strong>
          <span class="role-chip ${r.role}">${r.role}</span>
        </div>
        <span class="gold-stars">${renderStars(r.rating)}</span>
      </div>
      <p>${r.comment}</p>
      <small class="muted-text">${r.date}</small>
    </div>`
    )
    .join('');
}

document.querySelectorAll('[data-site-filter]').forEach((btn) => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('[data-site-filter]').forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
    activeSiteFilter = btn.dataset.siteFilter;
    renderCommunityRatings();
  });
});

document.getElementById('siteRatingForm').addEventListener('submit', (e) => {
  e.preventDefault();
  const user = getCurrentUser();
  if (!user) {
    openAuthModal('login');
    showToast('Please sign in as a Customer or Businessman to rate the website.');
    return;
  }

  state.siteReviews.unshift({
    id: 'sr-' + Date.now(),
    userId: user.id,
    userName: user.role === 'Businessman' ? `${user.name} (${user.brandName})` : user.name,
    role: user.role,
    rating: Number(document.getElementById('siteRatingStars').value),
    comment: document.getElementById('siteRatingComment').value.trim(),
    date: new Date().toISOString().slice(0, 10)
  });

  document.getElementById('siteRatingComment').value = '';
  saveState();
  updateHeaderAndStats();
  renderCommunityRatings();
  showToast('Thank you for rating RoyalVogue Market!');
});

/* ---------------- INIT ---------------- */
updateHeaderAndStats();
renderMarketplace();