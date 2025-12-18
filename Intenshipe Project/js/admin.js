// Admin page functionality for CRUD operations

document.addEventListener('DOMContentLoaded', () => {
    initAdminPage();
});

function initAdminPage() {
    const addProductBtn = document.getElementById('addProductBtn');
    const productForm = document.getElementById('productForm');
    const cancelFormBtn = document.getElementById('cancelFormBtn');
    const formContainer = document.getElementById('productFormContainer');
    const formTitle = document.getElementById('formTitle');

    // Show form to add new product
    addProductBtn.addEventListener('click', () => {
        resetForm();
        formTitle.textContent = 'Add New Product';
        formContainer.style.display = 'block';
        formContainer.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });

    // Cancel form
    cancelFormBtn.addEventListener('click', () => {
        formContainer.style.display = 'none';
        resetForm();
    });

    // Handle form submission
    productForm.addEventListener('submit', (e) => {
        e.preventDefault();
        handleFormSubmit();
    });

    // Load and render products
    renderProductsTable();
    
    // Listen for products updated event
    document.addEventListener('productsUpdated', () => {
        renderProductsTable();
    });
}

function resetForm() {
    const form = document.getElementById('productForm');
    form.reset();
    document.getElementById('productId').value = '';
}

function handleFormSubmit() {
    const form = document.getElementById('productForm');
    const formData = new FormData(form);
    const productId = document.getElementById('productId').value;
    
    const productData = {
        name: formData.get('name'),
        price: formData.get('price'),
        description: formData.get('description'),
        category: formData.get('category'),
        image: formData.get('image')
    };

    if (productId) {
        // Update existing product
        const updated = updateProduct(productId, productData);
        if (updated) {
            showNotification('Product updated successfully!');
            document.getElementById('productFormContainer').style.display = 'none';
            resetForm();
        } else {
            showNotification('Failed to update product', 'error');
        }
    } else {
        // Create new product
        const created = createProduct(productData);
        if (created) {
            showNotification('Product added successfully!');
            document.getElementById('productFormContainer').style.display = 'none';
            resetForm();
        } else {
            showNotification('Failed to add product', 'error');
        }
    }
}

function renderProductsTable() {
    const products = getAllProducts();
    const tableContainer = document.getElementById('productsTable');

    if (products.length === 0) {
        tableContainer.innerHTML = `
            <div class="empty-state">
                <p>No products found. Add your first product!</p>
            </div>
        `;
        return;
    }

    tableContainer.innerHTML = `
        <table class="admin-table">
            <thead>
                <tr>
                    <th>Image</th>
                    <th>Name</th>
                    <th>Category</th>
                    <th>Price</th>
                    <th>Description</th>
                    <th>Actions</th>
                </tr>
            </thead>
            <tbody>
                ${products.map(product => `
                    <tr>
                        <td>
                            <img src="${product.image || 'https://images.unsplash.com/photo-1512436991641-6745cdb1723f?auto=format&fit=crop&w=100&q=80'}" 
                                 alt="${product.name}" 
                                 class="table-image">
                        </td>
                        <td><strong>${product.name}</strong></td>
                        <td><span class="category-badge">${product.category}</span></td>
                        <td>${formatCurrency(product.price)}</td>
                        <td class="description-cell">${product.description.substring(0, 60)}${product.description.length > 60 ? '...' : ''}</td>
                        <td>
                            <div class="action-buttons">
                                <button class="btn btn-sm btn-edit" onclick="editProduct(${product.id})">
                                    Edit
                                </button>
                                <button class="btn btn-sm btn-delete" onclick="deleteProductConfirm(${product.id})">
                                    Delete
                                </button>
                            </div>
                        </td>
                    </tr>
                `).join('')}
            </tbody>
        </table>
    `;
}

function editProduct(id) {
    const product = getProductById(id);
    if (!product) {
        showNotification('Product not found', 'error');
        return;
    }

    // Populate form with product data
    document.getElementById('productId').value = product.id;
    document.getElementById('productName').value = product.name;
    document.getElementById('productPrice').value = product.price;
    document.getElementById('productCategory').value = product.category;
    document.getElementById('productDescription').value = product.description;
    document.getElementById('productImage').value = product.image;
    
    // Update form title
    document.getElementById('formTitle').textContent = 'Edit Product';
    
    // Show form
    const formContainer = document.getElementById('productFormContainer');
    formContainer.style.display = 'block';
    formContainer.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function deleteProductConfirm(id) {
    const product = getProductById(id);
    if (!product) {
        showNotification('Product not found', 'error');
        return;
    }

    if (confirm(`Are you sure you want to delete "${product.name}"? This action cannot be undone.`)) {
        deleteProduct(id);
        showNotification('Product deleted successfully!');
    }
}

function formatCurrency(value) {
    return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'USD'
    }).format(value);
}

function showNotification(message, type = 'success') {
    const toast = document.createElement('div');
    toast.className = `toast-message ${type}`;
    toast.textContent = message;
    document.body.appendChild(toast);

    requestAnimationFrame(() => toast.classList.add('show'));
    setTimeout(() => {
        toast.classList.remove('show');
        setTimeout(() => toast.remove(), 200);
    }, 3000);
}

