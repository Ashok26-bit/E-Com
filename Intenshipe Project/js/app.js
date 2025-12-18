// Global UI helpers
const PLACEHOLDER_IMAGE = 'https://images.unsplash.com/photo-1512436991641-6745cdb1723f?auto=format&fit=crop&w=600&q=80';

document.addEventListener('DOMContentLoaded', () => {
    updateCartBadge();
    updateNavigation();
    document.addEventListener('cartUpdated', updateCartBadge);

    initProductListingPage();
    initProductDetailPage();
    initCartPage();
    initCheckoutPage();
});

// Update navigation based on auth status
function updateNavigation() {
    const currentUser = getCurrentUser();
    const nav = document.querySelector('.nav');
    if (!nav) return;

    // Find or create auth links
    let loginLink = nav.querySelector('a[href="login.html"]');
    let registerLink = nav.querySelector('a[href="register.html"]');
    let profileLink = nav.querySelector('a[href="profile.html"]');
    let logoutLink = nav.querySelector('#logoutLink');

    if (currentUser) {
        // User is logged in
        if (loginLink) loginLink.style.display = 'none';
        if (registerLink) registerLink.style.display = 'none';
        
        // Add profile link if it doesn't exist
        if (!profileLink) {
            profileLink = document.createElement('a');
            profileLink.href = 'profile.html';
            profileLink.textContent = currentUser.fullName || 'Profile';
            nav.insertBefore(profileLink, nav.querySelector('.cart-link'));
        }
        profileLink.style.display = 'inline-block';

        // Add logout link if it doesn't exist
        if (!logoutLink) {
            logoutLink = document.createElement('a');
            logoutLink.id = 'logoutLink';
            logoutLink.href = '#';
            logoutLink.textContent = 'Logout';
            logoutLink.addEventListener('click', (e) => {
                e.preventDefault();
                if (confirm('Are you sure you want to logout?')) {
                    logoutUser();
                    window.location.href = 'index.html';
                }
            });
            nav.appendChild(logoutLink);
        }
        logoutLink.style.display = 'inline-block';
    } else {
        // User is not logged in
        if (profileLink) profileLink.style.display = 'none';
        if (logoutLink) logoutLink.style.display = 'none';
        
        // Add login/register links if they don't exist
        if (!loginLink) {
            loginLink = document.createElement('a');
            loginLink.href = 'login.html';
            loginLink.textContent = 'Login';
            nav.insertBefore(loginLink, nav.querySelector('.cart-link'));
        }
        loginLink.style.display = 'inline-block';

        if (!registerLink) {
            registerLink = document.createElement('a');
            registerLink.href = 'register.html';
            registerLink.textContent = 'Register';
            nav.insertBefore(registerLink, loginLink);
        }
        registerLink.style.display = 'inline-block';
    }
}

function formatCurrency(value) {
    return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'USD'
    }).format(value);
}

function getImageSrc(product) {
    return product?.image || PLACEHOLDER_IMAGE;
}

function updateCartBadge() {
    const badge = document.getElementById('cartBadge');
    if (!badge) return;
    badge.textContent = getCartCount();
}

function showNotification(message) {
    const toast = document.createElement('div');
    toast.className = 'toast-message';
    toast.textContent = message;
    document.body.appendChild(toast);

    requestAnimationFrame(() => toast.classList.add('show'));
    setTimeout(() => {
        toast.classList.remove('show');
        setTimeout(() => toast.remove(), 200);
    }, 2500);
}

// Product listing page
function initProductListingPage() {
    const productsContainer = document.getElementById('productsContainer');
    if (!productsContainer) return;

    const searchInput = document.getElementById('searchInput');
    const categoryFilter = document.getElementById('categoryFilter');
    const emptyState = document.getElementById('emptyState');

    renderCategories(categoryFilter);
    renderProducts(getAllProducts());

    // Listen for products updated event
    document.addEventListener('productsUpdated', () => {
        renderCategories(categoryFilter);
        const searchTerm = searchInput.value.trim();
        const category = categoryFilter.value;
        const filtered = filterProducts(searchTerm, category);
        renderProducts(filtered);
    });

    function renderCategories(selectEl) {
        selectEl.innerHTML = '<option value="">All Categories</option>';
        const categories = getCategories();
        categories.forEach(category => {
            const option = document.createElement('option');
            option.value = category;
            option.textContent = category;
            selectEl.appendChild(option);
        });
    }

    function renderProducts(products) {
        productsContainer.innerHTML = '';
        if (!products.length) {
            emptyState.style.display = 'block';
            return;
        }

        emptyState.style.display = 'none';
        products.forEach(product => {
            const card = document.createElement('article');
            card.className = 'product-card';
            card.innerHTML = `
                <a href="product.html?id=${product.id}" class="product-image">
                    <img src="${getImageSrc(product)}" alt="${product.name}">
                </a>
                <div class="product-content">
                    <h3 class="product-title">${product.name}</h3>
                    <p class="product-description">${product.description}</p>
                    <div class="product-footer">
                        <span class="product-price">${formatCurrency(product.price)}</span>
                        <button class="btn btn-primary" data-product-id="${product.id}">
                            Add to cart
                        </button>
                    </div>
                </div>
            `;
            productsContainer.appendChild(card);
        });

        productsContainer.querySelectorAll('button[data-product-id]').forEach(button => {
            button.addEventListener('click', event => {
                event.preventDefault();
                const productId = Number(button.dataset.productId);
                addToCart(productId);
                showNotification('Added to cart');
            });
        });
    }

    function handleFilters() {
        const searchTerm = searchInput.value.trim();
        const category = categoryFilter.value;
        const filtered = filterProducts(searchTerm, category);
        renderProducts(filtered);
    }

    searchInput.addEventListener('input', debounce(handleFilters, 200));
    categoryFilter.addEventListener('change', handleFilters);
}

// Product detail page
function initProductDetailPage() {
    const detailContainer = document.getElementById('productDetail');
    if (!detailContainer) return;

    const params = new URLSearchParams(window.location.search);
    const productId = params.get('id');
    const product = productId ? getProductById(productId) : null;

    if (!product) {
        detailContainer.innerHTML = `
            <div class="empty-state">
                <p>Product not found. Please return to the store.</p>
                <a href="index.html" class="btn btn-primary">Browse products</a>
            </div>
        `;
        return;
    }

    detailContainer.innerHTML = `
        <div class="detail-image">
            <img src="${getImageSrc(product)}" alt="${product.name}">
        </div>
        <div class="detail-content">
            <h1>${product.name}</h1>
            <p>${product.description}</p>
            <div class="detail-price">${formatCurrency(product.price)}</div>
            <div class="detail-actions">
                <button class="btn btn-primary" id="detailAddToCart">Add to cart</button>
                <a href="cart.html" class="btn btn-secondary">View cart</a>
            </div>
        </div>
    `;

    document.getElementById('detailAddToCart').addEventListener('click', () => {
        addToCart(product.id);
        showNotification('Added to cart');
    });
}

// Cart page
function initCartPage() {
    const cartContainer = document.getElementById('cartContainer');
    const emptyState = document.getElementById('emptyCart');
    if (!cartContainer) return;

    function renderCart() {
        const cartItems = getCartItems();
        if (!cartItems.length) {
            cartContainer.style.display = 'none';
            emptyState.style.display = 'block';
            cartContainer.innerHTML = '';
            return;
        }

        emptyState.style.display = 'none';
        cartContainer.style.display = 'grid';

        cartContainer.innerHTML = `
            <div class="cart-items" id="cartItems"></div>
            <aside class="cart-summary" id="cartSummary">
                <h3>Order Summary</h3>
                <div class="summary-row">
                    <span>Subtotal</span>
                    <span id="summarySubtotal">${formatCurrency(getCartTotal())}</span>
                </div>
                <div class="summary-row">
                    <span>Shipping</span>
                    <span>Free</span>
                </div>
                <div class="summary-row total">
                    <span>Total</span>
                    <span id="summaryTotal">${formatCurrency(getCartTotal())}</span>
                </div>
                <a href="checkout.html" class="btn btn-primary btn-block">Proceed to checkout</a>
                <button class="btn btn-secondary btn-block" id="continueShopping">Continue shopping</button>
            </aside>
        `;

        const itemsContainer = document.getElementById('cartItems');
        itemsContainer.innerHTML = cartItems.map(item => `
            <div class="cart-item" data-id="${item.id}">
                <div class="cart-item-image">
                    <img src="${item.image || PLACEHOLDER_IMAGE}" alt="${item.name}">
                </div>
                <div class="cart-item-details">
                    <h4>${item.name}</h4>
                    <p>${formatCurrency(item.price)}</p>
                    <div class="cart-item-controls">
                        <label>
                            Qty:
                            <input type="number" min="1" value="${item.quantity}" class="quantity-input" data-id="${item.id}">
                        </label>
                        <button class="remove-btn" data-id="${item.id}">Remove</button>
                    </div>
                </div>
                <div class="cart-item-total">
                    ${formatCurrency(item.price * item.quantity)}
                </div>
            </div>
        `).join('');

        itemsContainer.querySelectorAll('.quantity-input').forEach(input => {
            input.addEventListener('change', event => {
                updateCartQuantity(event.target.dataset.id, event.target.value);
                renderCart();
            });
        });

        itemsContainer.querySelectorAll('.remove-btn').forEach(button => {
            button.addEventListener('click', event => {
                removeFromCart(event.target.dataset.id);
                renderCart();
            });
        });

        const continueBtn = document.getElementById('continueShopping');
        continueBtn.addEventListener('click', () => {
            window.location.href = 'index.html';
        });
    }

    renderCart();
    document.addEventListener('cartUpdated', renderCart);
}

// Checkout page
function initCheckoutPage() {
    const orderSummary = document.getElementById('orderSummary');
    const checkoutForm = document.getElementById('checkoutForm');
    if (!orderSummary || !checkoutForm) return;

    const cartItems = getCartItems();
    if (!cartItems.length) {
        orderSummary.innerHTML = `
            <div class="empty-state">
                <p>Your cart is empty.</p>
                <a href="index.html" class="btn btn-primary">Browse products</a>
            </div>
        `;
        checkoutForm.style.display = 'none';
        return;
    }

    // Pre-fill form with logged-in user info or stored info
    const currentUser = getCurrentUser();
    const storedInfo = loadUserInfo();
    
    const userInfo = currentUser || storedInfo;
    if (userInfo) {
        if (checkoutForm.elements.fullName) {
            checkoutForm.elements.fullName.value = userInfo.fullName || '';
        }
        if (checkoutForm.elements.email) {
            checkoutForm.elements.email.value = userInfo.email || '';
        }
        if (checkoutForm.elements.phone) {
            checkoutForm.elements.phone.value = userInfo.phone || '';
        }
        if (checkoutForm.elements.address) {
            checkoutForm.elements.address.value = userInfo.address || '';
        }
        if (checkoutForm.elements.city) {
            checkoutForm.elements.city.value = userInfo.city || '';
        }
        if (checkoutForm.elements.zipCode) {
            checkoutForm.elements.zipCode.value = userInfo.zipCode || '';
        }
    }

    renderOrderSummary(cartItems);

    checkoutForm.addEventListener('submit', event => {
        event.preventDefault();
        const formData = new FormData(checkoutForm);
        const userInfo = Object.fromEntries(formData.entries());
        
        // Include email from logged-in user if available
        const currentUser = getCurrentUser();
        if (currentUser && !userInfo.email) {
            userInfo.email = currentUser.email;
        }
        
        saveUserInfo(userInfo);

        const order = {
            id: `ORD-${Date.now()}`,
            placedAt: new Date().toISOString(),
            items: cartItems,
            total: getCartTotal(),
            customer: userInfo
        };

        saveOrder(order);
        clearCart();
        renderOrderConfirmation(order);
    });
}

function renderOrderSummary(cartItems) {
    const orderSummary = document.getElementById('orderSummary');
    const subtotal = cartItems.reduce((sum, item) => sum + item.price * item.quantity, 0);
    orderSummary.innerHTML = `
        <div class="order-items">
            ${cartItems.map(item => `
                <div class="order-item">
                    <span>${item.name} × ${item.quantity}</span>
                    <span>${formatCurrency(item.price * item.quantity)}</span>
                </div>
            `).join('')}
        </div>
        <div class="summary-row">
            <span>Subtotal</span>
            <span>${formatCurrency(subtotal)}</span>
        </div>
        <div class="summary-row">
            <span>Shipping</span>
            <span>Free</span>
        </div>
        <div class="summary-row total">
            <span>Total</span>
            <span>${formatCurrency(subtotal)}</span>
        </div>
    `;
}

function renderOrderConfirmation(order) {
    const orderSummary = document.getElementById('orderSummary');
    const checkoutForm = document.getElementById('checkoutForm');

    checkoutForm.innerHTML = `
        <div class="success-message">
            Thank you, ${order.customer.fullName}! Your order ${order.id} has been placed successfully.
        </div>
        <a href="index.html" class="btn btn-primary btn-block" style="margin-top: 1rem;">Back to store</a>
    `;

    orderSummary.innerHTML = `
        <h3>Order #${order.id}</h3>
        <p>Placed on ${new Date(order.placedAt).toLocaleString()}</p>
        <div class="order-items">
            ${order.items.map(item => `
                <div class="order-item">
                    <span>${item.name} × ${item.quantity}</span>
                    <span>${formatCurrency(item.price * item.quantity)}</span>
                </div>
            `).join('')}
        </div>
        <div class="order-total">${formatCurrency(order.total)}</div>
    `;
}

// Utilities
function debounce(fn, delay = 200) {
    let timeoutId;
    return (...args) => {
        clearTimeout(timeoutId);
        timeoutId = setTimeout(() => fn.apply(null, args), delay);
    };
}

// Toast styles injection
(function injectToastStyles() {
    const style = document.createElement('style');
    style.textContent = `
        .toast-message {
            position: fixed;
            bottom: 1.5rem;
            right: 1.5rem;
            background: var(--text, #111827);
            color: #fff;
            padding: 0.9rem 1.3rem;
            border-radius: 0.75rem;
            box-shadow: 0 15px 30px rgba(0, 0, 0, 0.2);
            opacity: 0;
            transform: translateY(10px);
            transition: opacity 0.2s ease, transform 0.2s ease;
            z-index: 1000;
        }
        .toast-message.show {
            opacity: 1;
            transform: translateY(0);
        }
        @media (max-width: 640px) {
            .toast-message {
                left: 50%;
                right: auto;
                transform: translate(-50%, 10px);
            }
            .toast-message.show {
                transform: translate(-50%, 0);
            }
        }
    `;
    document.head.appendChild(style);
})();

