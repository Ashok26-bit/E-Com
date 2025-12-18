// Reports and Analytics functionality

document.addEventListener('DOMContentLoaded', () => {
    initReportsPage();
});

function initReportsPage() {
    const monthFilter = document.getElementById('monthFilter');
    const yearFilter = document.getElementById('yearFilter');

    // Populate month and year filters
    populateFilters();
    
    // Load and render reports
    renderReports();

    // Add event listeners for filters
    monthFilter.addEventListener('change', renderReports);
    yearFilter.addEventListener('change', renderReports);
}

function populateFilters() {
    const orders = loadOrders();
    const months = new Set();
    const years = new Set();

    orders.forEach(order => {
        const date = new Date(order.placedAt);
        const month = date.toLocaleString('default', { month: 'long', year: 'numeric' });
        const year = date.getFullYear();
        months.add(month);
        years.add(year);
    });

    const monthFilter = document.getElementById('monthFilter');
    const yearFilter = document.getElementById('yearFilter');

    // Populate months
    Array.from(months).sort().forEach(month => {
        const option = document.createElement('option');
        option.value = month;
        option.textContent = month;
        monthFilter.appendChild(option);
    });

    // Populate years
    Array.from(years).sort((a, b) => b - a).forEach(year => {
        const option = document.createElement('option');
        option.value = year;
        option.textContent = year;
        yearFilter.appendChild(option);
    });
}

function renderReports() {
    const monthFilter = document.getElementById('monthFilter').value;
    const yearFilter = document.getElementById('yearFilter').value;
    
    let orders = loadOrders();
    
    // Filter orders
    if (monthFilter || yearFilter) {
        orders = orders.filter(order => {
            const date = new Date(order.placedAt);
            const orderMonth = date.toLocaleString('default', { month: 'long', year: 'numeric' });
            const orderYear = date.getFullYear();
            
            const monthMatch = !monthFilter || orderMonth === monthFilter;
            const yearMatch = !yearFilter || orderYear.toString() === yearFilter.toString();
            
            return monthMatch && yearMatch;
        });
    }

    renderSummaryCards(orders);
    renderMonthlyAnalysis(orders);
    renderTopProducts(orders);
    renderOrderHistory(orders);
}

function renderSummaryCards(orders) {
    const totalRevenue = orders.reduce((sum, order) => sum + order.total, 0);
    const totalOrders = orders.length;
    const totalItems = orders.reduce((sum, order) => 
        sum + order.items.reduce((itemSum, item) => itemSum + item.quantity, 0), 0
    );
    const avgOrderValue = totalOrders > 0 ? totalRevenue / totalOrders : 0;

    document.getElementById('totalRevenue').textContent = formatCurrency(totalRevenue);
    document.getElementById('totalOrders').textContent = totalOrders;
    document.getElementById('totalItems').textContent = totalItems;
    document.getElementById('avgOrderValue').textContent = formatCurrency(avgOrderValue);
}

function renderMonthlyAnalysis(orders) {
    const monthlyData = {};
    
    orders.forEach(order => {
        const date = new Date(order.placedAt);
        const monthKey = date.toLocaleString('default', { month: 'long', year: 'numeric' });
        
        if (!monthlyData[monthKey]) {
            monthlyData[monthKey] = {
                revenue: 0,
                orders: 0,
                items: 0
            };
        }
        
        monthlyData[monthKey].revenue += order.total;
        monthlyData[monthKey].orders += 1;
        monthlyData[monthKey].items += order.items.reduce((sum, item) => sum + item.quantity, 0);
    });

    const monthlyAnalysis = document.getElementById('monthlyAnalysis');
    
    if (Object.keys(monthlyData).length === 0) {
        monthlyAnalysis.innerHTML = '<div class="empty-state"><p>No data available for the selected period.</p></div>';
        return;
    }

    const sortedMonths = Object.keys(monthlyData).sort((a, b) => {
        return new Date(a) - new Date(b);
    }).reverse();

    monthlyAnalysis.innerHTML = `
        <div class="monthly-table-container">
            <table class="analytics-table">
                <thead>
                    <tr>
                        <th>Month</th>
                        <th>Orders</th>
                        <th>Revenue</th>
                        <th>Items Sold</th>
                        <th>Avg Order Value</th>
                    </tr>
                </thead>
                <tbody>
                    ${sortedMonths.map(month => {
                        const data = monthlyData[month];
                        const avgValue = data.orders > 0 ? data.revenue / data.orders : 0;
                        return `
                            <tr>
                                <td><strong>${month}</strong></td>
                                <td>${data.orders}</td>
                                <td>${formatCurrency(data.revenue)}</td>
                                <td>${data.items}</td>
                                <td>${formatCurrency(avgValue)}</td>
                            </tr>
                        `;
                    }).join('')}
                </tbody>
            </table>
        </div>
    `;
}

function renderTopProducts(orders) {
    const productSales = {};
    
    orders.forEach(order => {
        order.items.forEach(item => {
            if (!productSales[item.name]) {
                productSales[item.name] = {
                    name: item.name,
                    quantity: 0,
                    revenue: 0
                };
            }
            productSales[item.name].quantity += item.quantity;
            productSales[item.name].revenue += item.price * item.quantity;
        });
    });

    const topProducts = document.getElementById('topProducts');
    
    if (Object.keys(productSales).length === 0) {
        topProducts.innerHTML = '<div class="empty-state"><p>No product sales data available.</p></div>';
        return;
    }

    const sortedProducts = Object.values(productSales)
        .sort((a, b) => b.quantity - a.quantity)
        .slice(0, 10);

    topProducts.innerHTML = `
        <div class="top-products-list">
            ${sortedProducts.map((product, index) => `
                <div class="top-product-item">
                    <div class="product-rank">#${index + 1}</div>
                    <div class="product-info">
                        <h4>${product.name}</h4>
                        <p>${product.quantity} units sold</p>
                    </div>
                    <div class="product-revenue">
                        <strong>${formatCurrency(product.revenue)}</strong>
                    </div>
                </div>
            `).join('')}
        </div>
    `;
}

function renderOrderHistory(orders) {
    const orderHistory = document.getElementById('orderHistory');
    
    if (orders.length === 0) {
        orderHistory.innerHTML = '<div class="empty-state"><p>No orders found for the selected period.</p></div>';
        return;
    }

    // Sort orders by date (newest first)
    const sortedOrders = orders.sort((a, b) => 
        new Date(b.placedAt) - new Date(a.placedAt)
    );

    orderHistory.innerHTML = `
        <div class="orders-table-container">
            <table class="orders-table">
                <thead>
                    <tr>
                        <th>Order ID</th>
                        <th>Date</th>
                        <th>Customer</th>
                        <th>Items</th>
                        <th>Total</th>
                        <th>Status</th>
                    </tr>
                </thead>
                <tbody>
                    ${sortedOrders.map(order => {
                        const date = new Date(order.placedAt);
                        const itemCount = order.items.reduce((sum, item) => sum + item.quantity, 0);
                        return `
                            <tr>
                                <td><strong>${order.id}</strong></td>
                                <td>${date.toLocaleDateString()} ${date.toLocaleTimeString()}</td>
                                <td>${order.customer?.fullName || 'N/A'}</td>
                                <td>${itemCount} item${itemCount !== 1 ? 's' : ''}</td>
                                <td><strong>${formatCurrency(order.total)}</strong></td>
                                <td><span class="status-badge status-completed">Completed</span></td>
                            </tr>
                        `;
                    }).join('')}
                </tbody>
            </table>
        </div>
    `;
}

function formatCurrency(value) {
    return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'USD'
    }).format(value);
}



