// ==========================================
// 1. DATABASE GIẢ LẬP (MOCK DATABASE & LOCAL STORAGE)
// ==========================================
const MOCK_PRODUCTS = [
    { id: 'c1', type: 'buy_camera', name: 'Canon AE-1 Program', price: 3500000, image: 'https://images.unsplash.com/photo-1516961642265-531546e84af2?auto=format&fit=crop&q=80&w=600', status: 'Còn hàng' },
    { id: 'c2', type: 'buy_camera', name: 'Nikon FM2', price: 6200000, image: 'https://images.unsplash.com/photo-1500634245200-e5245c7574ef?auto=format&fit=crop&q=80&w=600', status: 'Còn hàng' },
    { id: 'r1', type: 'rent_camera', name: 'Leica M6 (Thuê/Ngày)', price: 1500000, image: 'https://images.unsplash.com/photo-1611002214172-132b0dd80b18?auto=format&fit=crop&q=80&w=600', status: 'Sẵn sàng' },
    { id: 'f1', type: 'film', name: 'Kodak Portra 400', price: 450000, image: 'https://images.unsplash.com/photo-1617396900799-f4c9477484a0?auto=format&fit=crop&q=80&w=600', status: 'Còn hàng' },
    { id: 'f2', type: 'film', name: 'Fujifilm C200', price: 280000, image: 'https://images.unsplash.com/photo-1584852950587-0b190f772e0e?auto=format&fit=crop&q=80&w=600', status: 'Còn hàng' }
];

// Khởi tạo state từ LocalStorage
let cart = JSON.parse(localStorage.getItem('analog_cart')) || [];
let orders = JSON.parse(localStorage.getItem('analog_orders')) || [];
let products = JSON.parse(localStorage.getItem('analog_products')) || [...MOCK_PRODUCTS];

// Lưu mảng products vào LS nếu chưa có
if(!localStorage.getItem('analog_products')) {
    localStorage.setItem('analog_products', JSON.stringify(products));
}

const formatPrice = (price) => new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(price);

// ==========================================
// 2. LOGIC ĐIỀU HƯỚNG (ROUTING)
// ==========================================
function navigate(viewId) {
    // Ẩn Header/Footer nếu vào trang Admin
    const isSystemPage = viewId === 'admin_login' || viewId === 'admin_dashboard';
    document.getElementById('navbar').style.display = isSystemPage ? 'none' : 'block';
    document.getElementById('footer').style.display = isSystemPage ? 'none' : 'block';

    document.querySelectorAll('.view').forEach(el => el.classList.remove('active'));
    document.getElementById(`view-${viewId === 'admin_login' || viewId === 'admin_dashboard' || viewId === 'checkout' ? viewId.replace('_', '-') : (viewId === 'home' ? 'home' : 'shop')}`).classList.add('active');
    
    if (!['home', 'admin_login', 'admin_dashboard', 'checkout'].includes(viewId)) {
        const titles = { 'buy_camera': 'Máy Ảnh Classic', 'rent_camera': 'Thuê Máy Ảnh', 'film': 'Cuộn Film Analog' };
        document.getElementById('shop-title').innerText = titles[viewId] || 'Cửa Hàng';
        renderProducts(viewId);
    }
    window.scrollTo(0, 0); // Tự động cuộn lên đầu trang
}

function renderProducts(category) {
    const grid = document.getElementById('product-grid');
    grid.innerHTML = '';
    const filteredProducts = products.filter(p => p.type === category);

    filteredProducts.forEach(product => {
        grid.innerHTML += `
            <div class="product-card">
                <div class="product-image">
                    <img src="${product.image}" alt="${product.name}">
                    <span class="product-status">${product.status}</span>
                </div>
                <div class="product-info">
                    <h3>${product.name}</h3>
                    <div class="product-price-row">
                        <span class="price">${formatPrice(product.price)}</span>
                        <button class="btn-primary" onclick="addToCart('${product.id}')" ${product.status === 'Hết hàng' || product.status === 'Đang cho thuê' ? 'disabled style="background:#ccc"' : ''}>
                            <i class="fa-solid fa-cart-plus"></i>
                        </button>
                    </div>
                </div>
            </div>
        `;
    });
}

// ==========================================
// 3. LOGIC GIỎ HÀNG & THANH TOÁN
// ==========================================
function toggleCart() {
    document.getElementById('cart-drawer').classList.toggle('open');
    document.getElementById('cart-overlay').classList.toggle('open');
    updateCartUI();
}

function addToCart(productId) {
    const product = products.find(p => p.id === productId);
    const existing = cart.find(item => item.id === productId);
    if (existing) existing.quantity += 1;
    else cart.push({ ...product, quantity: 1 });
    
    saveData(); updateCartUI();
    document.getElementById('cart-drawer').classList.add('open');
    document.getElementById('cart-overlay').classList.add('open');
}

function removeFromCart(index) {
    cart.splice(index, 1);
    saveData(); updateCartUI();
}

function updateCartUI() {
    const container = document.getElementById('cart-items');
    container.innerHTML = '';
    let total = 0, count = 0;

    cart.forEach((item, index) => {
        total += item.price * item.quantity; count += item.quantity;
        container.innerHTML += `
            <div class="cart-item">
                <img src="${item.image}">
                <div class="cart-item-info">
                    <h4>${item.name}</h4>
                    <div class="price">${formatPrice(item.price)} x ${item.quantity}</div>
                    <button onclick="removeFromCart(${index})" style="background:none;border:none;color:red;cursor:pointer;margin-top:5px;font-size:0.8rem"><i class="fa-solid fa-trash"></i> Xóa</button>
                </div>
            </div>
        `;
    });
    document.getElementById('cart-count').innerText = count;
    document.getElementById('cart-total-price').innerText = formatPrice(total);
}

function goToCheckout() {
    if(cart.length === 0) { alert("Giỏ hàng đang trống!"); return; }
    toggleCart(); // Đóng giỏ hàng
    navigate('checkout'); // Chuyển sang trang form thanh toán
}

function processCheckout(e) {
    e.preventDefault();
    const name = document.getElementById('cust-name').value;
    const phone = document.getElementById('cust-phone').value;
    const address = document.getElementById('cust-address').value;
    const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);

    // Tạo đơn hàng mới
    const newOrder = {
        id: 'ORD-' + Math.floor(Math.random() * 10000),
        customer: { name, phone, address },
        items: [...cart],
        total: total,
        status: 'Chờ xử lý',
        date: new Date().toLocaleDateString('vi-VN')
    };

    orders.push(newOrder); // Đẩy vào mảng đơn hàng
    cart = []; // Làm trống giỏ hàng
    saveData(); updateCartUI(); // Lưu lại
    
    alert(`Đặt hàng thành công! Mã đơn hàng của bạn là: ${newOrder.id}`);
    document.getElementById('checkout-form').reset();
    navigate('home');
}

function saveData() {
    localStorage.setItem('analog_cart', JSON.stringify(cart));
    localStorage.setItem('analog_orders', JSON.stringify(orders));
    localStorage.setItem('analog_products', JSON.stringify(products));
}

// ==========================================
// 4. LOGIC QUẢN TRỊ VIÊN (ADMIN)
// ==========================================
function handleAdminLogin(e) {
    e.preventDefault();
    const u = document.getElementById('admin-user').value;
    const p = document.getElementById('admin-pass').value;
    if (u === 'admin' && p === 'admin123') {
        document.getElementById('login-error').style.display = 'none';
        navigate('admin_dashboard');
        switchAdminTab('orders'); // Mặc định mở tab đơn hàng
    } else {
        document.getElementById('login-error').style.display = 'block';
    }
}

function logoutAdmin() {
    document.getElementById('admin-user').value = '';
    document.getElementById('admin-pass').value = '';
    navigate('home');
}

function switchAdminTab(tab) {
    document.getElementById('tab-orders').classList.remove('active-tab');
    document.getElementById('tab-products').classList.remove('active-tab');
    document.getElementById(`tab-${tab}`).classList.add('active-tab');
    
    const thead = document.getElementById('admin-thead');
    const tbody = document.getElementById('admin-tbody');
    tbody.innerHTML = '';

    if (tab === 'orders') {
        document.getElementById('admin-title').innerText = 'Quản Lý Đơn Hàng';
        thead.innerHTML = `<tr><th>Mã ĐH</th><th>Khách hàng</th><th>Sản phẩm</th><th>Tổng tiền</th><th>Trạng thái</th></tr>`;
        
        [...orders].reverse().forEach((order, idx) => {
            let itemsHtml = order.items.map(i => `<div>${i.quantity}x ${i.name}</div>`).join('');
            let badgeClass = order.status === 'Hoàn thành' ? 'status-success' : 'status-pending';
            
            tbody.innerHTML += `
                <tr>
                    <td><strong>${order.id}</strong></td>
                    <td>${order.customer.name}<br><span style="font-size:0.8rem;color:gray">${order.customer.phone}</span></td>
                    <td style="font-size:0.9rem">${itemsHtml}</td>
                    <td style="color:var(--primary);font-weight:bold">${formatPrice(order.total)}</td>
                    <td>
                        <select onchange="updateOrderStatus(${orders.length - 1 - idx}, this.value)" class="form-group" style="margin:0; padding: 5px;">
                            <option value="Chờ xử lý" ${order.status === 'Chờ xử lý' ? 'selected' : ''}>Chờ xử lý</option>
                            <option value="Đang giao" ${order.status === 'Đang giao' ? 'selected' : ''}>Đang giao</option>
                            <option value="Hoàn thành" ${order.status === 'Hoàn thành' ? 'selected' : ''}>Hoàn thành</option>
                        </select>
                    </td>
                </tr>
            `;
        });
        if(orders.length === 0) tbody.innerHTML = `<tr><td colspan="5" class="text-center">Chưa có đơn hàng nào</td></tr>`;
    } 
    else if (tab === 'products') {
        document.getElementById('admin-title').innerText = 'Quản Lý Kho Hàng';
        thead.innerHTML = `<tr><th>Hình ảnh</th><th>Sản phẩm</th><th>Giá bán/Thuê</th><th>Cập nhật kho</th></tr>`;
        
        products.forEach((p, idx) => {
            tbody.innerHTML += `
                <tr>
                    <td><img src="${p.image}" style="width:50px;height:50px;border-radius:4px;object-fit:cover"></td>
                    <td><strong>${p.name}</strong><br><span style="font-size:0.8rem;color:gray">${p.type}</span></td>
                    <td style="color:var(--primary);font-weight:bold">${formatPrice(p.price)}</td>
                    <td>
                        <select onchange="updateProductStatus(${idx}, this.value)" class="form-group" style="margin:0; padding: 5px;">
                            <option value="Còn hàng" ${p.status === 'Còn hàng' ? 'selected' : ''}>Còn hàng</option>
                            <option value="Hết hàng" ${p.status === 'Hết hàng' ? 'selected' : ''}>Hết hàng</option>
                            <option value="Sẵn sàng" ${p.status === 'Sẵn sàng' ? 'selected' : ''}>Sẵn sàng (Thuê)</option>
                            <option value="Đang cho thuê" ${p.status === 'Đang cho thuê' ? 'selected' : ''}>Đang cho thuê</option>
                        </select>
                    </td>
                </tr>
            `;
        });
    }
}

function updateOrderStatus(index, newStatus) {
    orders[index].status = newStatus;
    saveData();
}

function updateProductStatus(index, newStatus) {
    products[index].status = newStatus;
    saveData();
    // Nếu đang ở trang sản phẩm, gọi lại render
    const activeView = document.querySelector('.view.active').id;
    if(activeView === 'view-shop') {
        renderProducts(products[index].type);
    }
}

// Khởi chạy khi load
updateCartUI();