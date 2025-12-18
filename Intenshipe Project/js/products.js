// Product data and management functions with localStorage CRUD operations

const PRODUCTS_STORAGE_KEY = 'shopEase_products';

// Default products data
const defaultProducts = [
    {
        id: 1,
        name: "Wireless Headphones",
        price: 79.99,
        description: "Premium wireless headphones with noise cancellation and 30-hour battery life. Perfect for music lovers and professionals.",
        category: "Electronics",
        image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=600&q=80"
    },
    {
        id: 2,
        name: "Smart Watch",
        price: 199.99,
        description: "Feature-rich smartwatch with fitness tracking, heart rate monitor, and smartphone notifications. Water-resistant design.",
        category: "Electronics",
        image: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=600&q=80"
    },
    {
        id: 3,
        name: "Laptop Backpack",
        price: 49.99,
        description: "Durable laptop backpack with padded compartments, USB charging port, and water-resistant material. Fits up to 15.6\" laptops.",
        category: "Accessories",
        image: "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=600&q=80"
    },
    {
        id: 4,
        name: "Wireless Mouse",
        price: 29.99,
        description: "Ergonomic wireless mouse with precision tracking, long battery life, and comfortable grip. Compatible with all devices.",
        category: "Electronics",
        image: "https://images.unsplash.com/photo-1527814050087-3793815479db?auto=format&fit=crop&w=600&q=80"
    },
    {
        id: 5,
        name: "Desk Lamp",
        price: 34.99,
        description: "Modern LED desk lamp with adjustable brightness and color temperature. Touch control and USB charging port included.",
        category: "Accessories",
        image: "https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&w=600&q=80"
    },
    {
        id: 6,
        name: "Mechanical Keyboard",
        price: 89.99,
        description: "RGB mechanical keyboard with customizable backlighting, tactile switches, and durable construction. Perfect for gaming and typing.",
        category: "Electronics",
        image: "https://images.unsplash.com/photo-1541140532154-b024d705b90a?auto=format&fit=crop&w=600&q=80"
    },
    {
        id: 7,
        name: "Phone Case",
        price: 19.99,
        description: "Protective phone case with shock absorption and raised edges for screen protection. Available in multiple colors.",
        category: "Accessories",
        image: "https://images.unsplash.com/photo-1556656793-08538906a9f8?auto=format&fit=crop&w=600&q=80"
    },
    {
        id: 8,
        name: "USB-C Hub",
        price: 39.99,
        description: "Multi-port USB-C hub with HDMI, USB 3.0, SD card reader, and power delivery. Compact and portable design.",
        category: "Electronics",
        image: "https://images.unsplash.com/photo-1587825140708-dfaf72ae4b04?auto=format&fit=crop&w=600&q=80"
    }
];

// Initialize products in localStorage if not exists
function initializeProducts() {
    if (!localStorage.getItem(PRODUCTS_STORAGE_KEY)) {
        saveProductsToStorage(defaultProducts);
    }
}

// Load products from localStorage
function loadProductsFromStorage() {
    try {
        const productsJSON = localStorage.getItem(PRODUCTS_STORAGE_KEY);
        if (!productsJSON) {
            initializeProducts();
            return defaultProducts;
        }
        return JSON.parse(productsJSON);
    } catch (error) {
        console.error('Failed to parse products from localStorage', error);
        return defaultProducts;
    }
}

// Save products to localStorage
function saveProductsToStorage(products) {
    localStorage.setItem(PRODUCTS_STORAGE_KEY, JSON.stringify(products));
    emitProductsUpdated(products);
}

// Emit products updated event
function emitProductsUpdated(products) {
    document.dispatchEvent(new CustomEvent('productsUpdated', {
        detail: { products: products }
    }));
}

// Get all products
function getAllProducts() {
    return loadProductsFromStorage();
}

// Get product by ID
function getProductById(id) {
    const products = getAllProducts();
    return products.find(product => product.id === parseInt(id));
}

// Get products by category
function getProductsByCategory(category) {
    const products = getAllProducts();
    if (!category) return products;
    return products.filter(product => product.category === category);
}

// Search products
function searchProducts(query) {
    const products = getAllProducts();
    if (!query) return products;
    const lowerQuery = query.toLowerCase();
    return products.filter(product => 
        product.name.toLowerCase().includes(lowerQuery) ||
        product.description.toLowerCase().includes(lowerQuery) ||
        product.category.toLowerCase().includes(lowerQuery)
    );
}

// Get all unique categories
function getCategories() {
    const products = getAllProducts();
    const categories = [...new Set(products.map(product => product.category))];
    return categories;
}

// Filter products by search and category
function filterProducts(searchQuery, category) {
    const products = getAllProducts();
    let filtered = products;
    
    if (category) {
        filtered = getProductsByCategory(category);
    }
    
    if (searchQuery) {
        filtered = searchProducts(searchQuery).filter(product => 
            !category || product.category === category
        );
    }
    
    return filtered;
}

// CRUD Operations

// Create - Add new product
function createProduct(productData) {
    const products = getAllProducts();
    const maxId = products.length > 0 ? Math.max(...products.map(p => p.id)) : 0;
    const newProduct = {
        id: maxId + 1,
        name: productData.name || '',
        price: parseFloat(productData.price) || 0,
        description: productData.description || '',
        category: productData.category || '',
        image: productData.image || ''
    };
    products.push(newProduct);
    saveProductsToStorage(products);
    return newProduct;
}

// Update - Update existing product
function updateProduct(id, productData) {
    const products = getAllProducts();
    const index = products.findIndex(p => p.id === parseInt(id));
    if (index === -1) {
        return null;
    }
    products[index] = {
        ...products[index],
        name: productData.name || products[index].name,
        price: productData.price !== undefined ? parseFloat(productData.price) : products[index].price,
        description: productData.description || products[index].description,
        category: productData.category || products[index].category,
        image: productData.image || products[index].image
    };
    saveProductsToStorage(products);
    return products[index];
}

// Delete - Remove product
function deleteProduct(id) {
    const products = getAllProducts();
    const filtered = products.filter(p => p.id !== parseInt(id));
    saveProductsToStorage(filtered);
    return filtered;
}

// Initialize products on load
initializeProducts();

