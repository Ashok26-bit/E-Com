// Cart and user data management using localStorage
const CART_STORAGE_KEY = 'shopEase_cart';
const USER_INFO_STORAGE_KEY = 'shopEase_user';
const ORDER_HISTORY_STORAGE_KEY = 'shopEase_orders';

function loadCartFromStorage() {
    try {
        const cartJSON = localStorage.getItem(CART_STORAGE_KEY);
        return cartJSON ? JSON.parse(cartJSON) : [];
    } catch (error) {
        console.error('Failed to parse cart from localStorage', error);
        return [];
    }
}

function saveCartToStorage(cartItems) {
    localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cartItems));
    emitCartUpdated(cartItems);
}

function emitCartUpdated(cartItems) {
    document.dispatchEvent(new CustomEvent('cartUpdated', {
        detail: { cart: cartItems }
    }));
}

function getCartItems() {
    return loadCartFromStorage();
}

function addToCart(productId, quantity = 1) {
    const product = getProductById(productId);
    if (!product) {
        console.warn(`Product with ID ${productId} not found`);
        return getCartItems();
    }

    const cartItems = loadCartFromStorage();
    const existingItem = cartItems.find(item => item.id === product.id);

    if (existingItem) {
        existingItem.quantity += quantity;
    } else {
        cartItems.push({
            id: product.id,
            name: product.name,
            price: product.price,
            image: product.image,
            quantity
        });
    }

    saveCartToStorage(cartItems);
    return cartItems;
}

function removeFromCart(productId) {
    const updatedCart = loadCartFromStorage().filter(item => item.id !== Number(productId));
    saveCartToStorage(updatedCart);
    return updatedCart;
}

function updateCartQuantity(productId, quantity) {
    const parsedQuantity = Math.max(1, parseInt(quantity, 10) || 1);
    const cartItems = loadCartFromStorage();
    const item = cartItems.find(cartItem => cartItem.id === Number(productId));

    if (item) {
        item.quantity = parsedQuantity;
        saveCartToStorage(cartItems);
    }

    return cartItems;
}

function clearCart() {
    saveCartToStorage([]);
}

function getCartCount() {
    return loadCartFromStorage().reduce((total, item) => total + item.quantity, 0);
}

function getCartTotal() {
    return loadCartFromStorage().reduce((total, item) => total + item.price * item.quantity, 0);
}

function saveUserInfo(userInfo) {
    localStorage.setItem(USER_INFO_STORAGE_KEY, JSON.stringify(userInfo));
}

function loadUserInfo() {
    try {
        const stored = localStorage.getItem(USER_INFO_STORAGE_KEY);
        return stored ? JSON.parse(stored) : null;
    } catch (error) {
        console.error('Failed to parse user info from localStorage', error);
        return null;
    }
}

function saveOrder(order) {
    const existingOrders = loadOrders();
    existingOrders.push(order);
    localStorage.setItem(ORDER_HISTORY_STORAGE_KEY, JSON.stringify(existingOrders));
}

function loadOrders() {
    try {
        const stored = localStorage.getItem(ORDER_HISTORY_STORAGE_KEY);
        return stored ? JSON.parse(stored) : [];
    } catch (error) {
        console.error('Failed to parse orders from localStorage', error);
        return [];
    }
}

