// Single consolidated script for Farm Equipment Rental App

// --- Bootstrap / Seed data ---
function seedData() {
    const existing = localStorage.getItem('seeded');
    if (existing) return;

    const users = [
        { name: 'ved', email: 'ved@gmail.com', password: 'Ved@123', role: 'admin' }
    ];
    localStorage.setItem('users', JSON.stringify(users));

    // sample equipments with actual image sources (Unsplash queries)
    const equipments = [
        { id: Date.now() + 1, name: 'Tractor Model A', price: 2500, image: 'https://assets.tractorjunction.com/tractor-junction/assets/images/upload/sonalika-di-35-1710395783.webp', desc: 'Reliable tractor for ploughing and hauling.' },
        { id: Date.now() + 2, name: 'Combine Harvester', price: 4200, image: 'https://media.istockphoto.com/id/146785820/photo/combine-harvesting-in-a-field-of-golden-wheat.jpg?s=1024x1024&w=is&k=20&c=rQ9eNrsObo7s4eoS5PINXMrPZUW0Y7K1R_26GWkETJk=', desc: 'High-capacity combine harvester for large fields.' },
        { id: Date.now() + 3, name: 'Rotavator', price: 800, image: 'https://mlhobevaucyf.i.optimole.com/w:1200/h:742/q:mauto/g:sm/f:best/ig:avif/https://newagri.in/wp-content/uploads/2023/06/AG177_Rotavator_1.jpg', desc: 'Rotavator for soil tilling.' },
        { id: Date.now() + 4, name: 'Seeder', price: 500, image: 'https://ksagrotech.org/wp-content/uploads/2023/08/WhatsApp-Image-2023-08-07-at-3.31.56-PM-1024x1024.jpeg', desc: 'Seed drill for efficient sowing.' },
    ];
    localStorage.setItem('equipments', JSON.stringify(equipments));
    localStorage.setItem('seeded', '1');
}

seedData();

// --- Utilities ---
function qs(id) { return document.getElementById(id); }
function showError(el, msg) { alert(msg); el && el.focus(); }

// --- Auth ---
function registerUser(e) {
    e && e.preventDefault();
    const name = qs('name');
    const email = qs('email');
    const password = qs('password');

    if (!name || !email || !password) return;
    const emailVal = email.value.trim().toLowerCase();
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(emailVal)) return showError(email, 'Enter a valid email');
    if (password.value.length < 6) return showError(password, 'Password must be at least 6 chars');

    let users = JSON.parse(localStorage.getItem('users')) || [];
    if (users.some(u => u.email === emailVal)) return showError(email, 'Email already registered');

    const user = { name: name.value.trim(), email: emailVal, password: password.value, role: 'user', address: '', contact: '' };
    users.push(user);
    localStorage.setItem('users', JSON.stringify(users));
    alert('Registered. Please login.');
    window.location.href = 'index.html';
}

function loginUser(e) {
    e && e.preventDefault();
    const email = qs('loginEmail');
    const password = qs('loginPassword');
    if (!email || !password) return;
    const emailVal = email.value.trim().toLowerCase();

    const users = JSON.parse(localStorage.getItem('users')) || [];
    const user = users.find(u => u.email === emailVal && u.password === password.value);
    if (!user) return showError(null, 'Invalid credentials');
    localStorage.setItem('session', JSON.stringify(user));
    window.location.href = 'home.html';
}

function logout() { localStorage.removeItem('session'); window.location.href = 'index.html'; }

function getSession() {
    return JSON.parse(localStorage.getItem('session') || 'null');
}

function checkAuth() {
    if (!getSession()) window.location.href = 'index.html';
    else applyAuthUI();
}

function applyAuthUI() {
    const user = getSession();
    // show/hide admin menu
    const addMenu = document.getElementById('addMenu');
    if (addMenu) addMenu.style.display = (user && user.role === 'admin') ? 'inline' : 'none';
}

function checkAdmin() {
    checkAuth();
    const user = getSession();
    if (!user || user.role !== 'admin') { alert('Admin only'); window.location.href = 'home.html'; }
}

// --- Equipments ---
function addEquipment(e) {
    e && e.preventDefault();
    checkAdmin();
    const name = qs('eqName'), price = qs('eqPrice'), image = qs('eqImage'), desc = qs('eqDesc');
    if (!name || !price) return;
    if (!name.value.trim()) return showError(name, 'Enter equipment name');
    const priceVal = Number(price.value);
    if (!priceVal || priceVal <= 0) return showError(price, 'Enter valid price');

    // support local upload (base64) via hidden field eqImageBase or a provided URL in eqImage
    const base = qs('eqImageBase') && qs('eqImageBase').value;
    const imageVal = (base && base.length>0) ? base : (image.value && image.value.length>0 ? image.value : 'https://via.placeholder.com/300x180');

    let equipments = JSON.parse(localStorage.getItem('equipments')) || [];

    // Check if this is an edit
    const editId = localStorage.getItem('editEquipmentId');
    if (editId) {
        const idx = equipments.findIndex(x => x.id == editId);
        if (idx > -1) {
            equipments[idx].name = name.value.trim();
            equipments[idx].price = priceVal;
            equipments[idx].image = imageVal;
            equipments[idx].desc = desc.value || '';
        }
        localStorage.removeItem('editEquipmentId');
    } else {
        equipments.push({ id: Date.now(), name: name.value.trim(), price: priceVal, image: imageVal, desc: desc.value || '' });
    }

    localStorage.setItem('equipments', JSON.stringify(equipments));
    window.location.href = 'products.html';
}

function renderProducts() {
    const container = document.getElementById('productContainer');
    if (!container) return;
    let equipments = JSON.parse(localStorage.getItem('equipments')) || [];
    container.innerHTML = '';
    const user = getSession();
    equipments.forEach(eq => {
        let actions = `<button onclick="viewDetails(${eq.id})">View</button>`;
        if (user && user.role === 'admin') {
            actions += ` <button onclick="editEquipment(${eq.id})" class="btn-ghost">Edit</button> <button onclick="deleteEquipment(${eq.id})" class="btn-ghost">Delete</button>`;
        }
        container.innerHTML += `<div class="card"><img src="${eq.image}" alt="${eq.name}" style="height:120px;object-fit:cover"><h3>${eq.name}</h3><p>₹${eq.price}/day</p><div class="actions">${actions}</div></div>`;
    });
}

// --- CRUD helpers (admin) ---
function editEquipment(id) {
    checkAdmin();
    localStorage.setItem('editEquipmentId', id);
    window.location.href = 'add-equipment.html';
}

function deleteEquipment(id) {
    checkAdmin();
    if (!confirm('Delete this equipment?')) return;
    let equipments = JSON.parse(localStorage.getItem('equipments') || '[]');
    equipments = equipments.filter(e => e.id != id);
    localStorage.setItem('equipments', JSON.stringify(equipments));
    // if we're on products page, re-render
    if (document.getElementById('productContainer')) renderProducts();
    else window.location.href = 'products.html';
}

function viewDetails(id) { localStorage.setItem('selected', id); window.location.href = 'equipment-details.html'; }

function loadDetails() {
    const id = localStorage.getItem('selected');
    const equipments = JSON.parse(localStorage.getItem('equipments')) || [];
    const eq = equipments.find(e => e.id == id);
    if (!eq) return document.getElementById('details').innerText = 'Item not found';
    // Render only equipment static info. Inputs live outside this container to avoid duplicate IDs.
    document.getElementById('details').innerHTML = `
        <h2>${eq.name}</h2>
        <img src="${eq.image}" width="100%" style="display:block;margin-bottom:8px;border-radius:8px">
        <p>${eq.desc}</p>
        <p>₹${eq.price}/day</p>
    `;
    // initialize estimate
    const daysEl = qs('days'); if (daysEl) daysEl.value = daysEl.value || 1;
    updateEstimate();
}

function updateEstimate() {
    const id = localStorage.getItem('selected');
    const equipments = JSON.parse(localStorage.getItem('equipments')) || [];
    const eq = equipments.find(e => e.id == id);
    const daysEl = qs('days');
    const days = Number(daysEl && daysEl.value) || 0;
    const total = eq ? (eq.price * days) : 0;
    const est = qs('estimate'); if (est) est.innerText = `Estimate: ₹${total}`;
}

// --- Cart (supports multiple items) ---
function addToCart() {
    const id = localStorage.getItem('selected');
    // ensure user is logged in before adding
    const user = getSession();
    if (!user) return showError(null, 'Please login to rent equipment');
    const equipments = JSON.parse(localStorage.getItem('equipments')) || [];
    const eq = equipments.find(e => e.id == id);
    if (!eq) return showError(null, 'Equipment not found');
    const daysEl = qs('days');
    const startDateEl = qs('startDate');
    const days = Number(daysEl && daysEl.value) || 0;
    const startDate = (startDateEl && startDateEl.value) || new Date().toISOString().slice(0,10);
    if (!days || days < 1) return showError(daysEl || null, 'Enter valid rental days');
    if (!startDate) return showError(startDateEl || null, 'Select start date');
    const cart = JSON.parse(localStorage.getItem('cartItems') || '[]');
    cart.push({ id: eq.id, name: eq.name, price: eq.price, days, startDate, total: eq.price * days, image: eq.image });
    localStorage.setItem('cartItems', JSON.stringify(cart));
    window.location.href = 'cart.html';
}

// Debug helper: inspect cart/session/selection in the console
function debugCart() {
    console.log('session:', JSON.parse(localStorage.getItem('session')||'null'));
    console.log('selected:', localStorage.getItem('selected'));
    console.log('cartItems:', JSON.parse(localStorage.getItem('cartItems')||'[]'));
    alert('Debug printed to console. Open DevTools console to inspect.');
}

function loadCart() {
    const container = qs('cartDetails');
    const cart = JSON.parse(localStorage.getItem('cartItems') || '[]');
    if (!container) return;
    if (!cart.length) { container.innerHTML = '<p>Cart is empty</p>'; return; }
    let html = '';
    cart.forEach((item, idx) => {
        const imgSrc = item.image && item.image.length ? item.image : 'https://via.placeholder.com/300x180';
        html += `
            <div class="card" style="display:flex;gap:12px;align-items:center">
                <img src="${imgSrc}" alt="${item.name}" style="width:120px;height:80px;object-fit:cover;border-radius:8px">
                <div style="flex:1">
                    <h3 style="margin:0">${item.name}</h3>
                    <p class="muted" style="margin:6px 0">₹${item.price}/day · Start: ${item.startDate}</p>
                    <div style="display:flex;gap:8px;align-items:center">
                        <label class="muted">Days</label>
                        <input type="number" min="1" value="${item.days}" onchange="updateCartDays(${idx},this.value)" style="width:80px;padding:6px;border-radius:6px;border:1px solid #e6eef0">
                        <div style="margin-left:auto;font-weight:700">Total: ₹${item.total}</div>
                    </div>
                </div>
                <div style="display:flex;flex-direction:column;gap:8px">
                    <button onclick="removeFromCart(${idx})" class="btn-ghost">Remove</button>
                </div>
            </div>
        `;
    });
    html += '<div style="text-align:right;margin-top:12px"><button onclick="goToPayment()" class="btn">Place Order</button></div>';
    container.innerHTML = html;
}

function updateCartDays(index, days) {
    const cart = JSON.parse(localStorage.getItem('cartItems') || '[]');
    days = Number(days) || 1;
    cart[index].days = days; cart[index].total = cart[index].price * days;
    localStorage.setItem('cartItems', JSON.stringify(cart));
    loadCart();
}

function removeFromCart(index) {
    const cart = JSON.parse(localStorage.getItem('cartItems') || '[]');
    cart.splice(index, 1);
    localStorage.setItem('cartItems', JSON.stringify(cart));
    loadCart();
}

function goToPayment() { window.location.href = 'payment.html'; }

// --- Orders ---
function placeOrderWithPayment(paymentInfo, shipping) {
    const cart = JSON.parse(localStorage.getItem('cartItems') || '[]');
    if (!cart.length) return showError(null, 'Cart empty');
    const user = getSession();
    const orders = JSON.parse(localStorage.getItem('orders') || '[]');
    const order = { id: 'FARM' + Date.now(), userEmail: user.email, items: cart, total: cart.reduce((s,i)=>s+i.total,0), shipping, payment: paymentInfo, createdAt: new Date().toISOString(), status: 'Confirmed' };
    orders.push(order);
    localStorage.setItem('orders', JSON.stringify(orders));
    localStorage.removeItem('cartItems');
    localStorage.setItem('lastOrder', JSON.stringify(order));
    window.location.href = 'confirm.html';
}

function renderOrders() {
    const user = getSession();
    const orders = JSON.parse(localStorage.getItem('orders') || '[]');
    const userOrders = orders.filter(o => o.userEmail === user.email);
    const container = qs('orders'); if (!container) return;
    if (!userOrders.length) return container.innerHTML = '<p>No orders</p>';
    container.innerHTML = '';
    userOrders.forEach(o => {
        let html = `<div class="card"><h3>Order ${o.id}</h3><p>Total: ₹${o.total}</p><p>Status: ${o.status}</p><p>Date: ${new Date(o.createdAt).toLocaleString()}</p>`;
        o.items.forEach(it => html += `<div><b>${it.name}</b> - ${it.days} days - ₹${it.total}</div>`);
        html += '</div>';
        container.innerHTML += html;
    });
}

// --- Search ---
function searchProducts() {
    const q = (qs('search') && qs('search').value.toLowerCase()) || '';
    const equipments = JSON.parse(localStorage.getItem('equipments') || '[]');
    const filtered = equipments.filter(e => e.name.toLowerCase().includes(q) || (e.desc || '').toLowerCase().includes(q));
    const container = qs('productContainer'); if (!container) return; container.innerHTML = '';
    filtered.forEach(eq => container.innerHTML += `<div class="card"><h3>${eq.name}</h3><p>₹${eq.price}/day</p><button onclick="viewDetails(${eq.id})">View</button></div>`);
}

// --- Payment page helpers ---
function loadPaymentPage() {
    checkAuth();
    const user = getSession();
    const addr = qs('address'); const contact = qs('contact');
    if (user) { if (addr) addr.value = user.address || ''; if (contact) contact.value = user.contact || ''; }
    const cart = JSON.parse(localStorage.getItem('cartItems') || '[]');
    const totalEl = qs('paymentTotal'); if (totalEl) totalEl.innerText = cart.reduce((s,i)=>s+i.total,0);
    // ensure payment method UI matches default
    if (typeof setPaymentMethod === 'function') setPaymentMethod('card');
}

function submitPayment(e) {
    e && e.preventDefault();
    const address = qs('address').value.trim();
    const contact = qs('contact').value.trim();
    const methodEl = document.querySelector('input[name="payMethod"]:checked');
    const method = methodEl ? methodEl.value : 'card';
    if (!/^[6-9]\d{9}$/.test(contact) && !/^\+?\d{10,15}$/.test(contact)) return showError(qs('contact'), 'Enter valid contact');

    let paymentInfo = { method: method };
    if (method === 'card') {
        const card = qs('cardNumber').value.replace(/\s+/g,'');
        if (card.length < 12) return showError(qs('cardNumber'), 'Enter valid card');
        paymentInfo.last4 = card.slice(-4);
    } else {
        // dummy method: mark as pay-on-pickup
        paymentInfo.note = 'Pay on pickup (dummy)';
    }
    const shipping = { address, contact };
    // persist contact/address to user
    const user = getSession();
    if (user) {
        const users = JSON.parse(localStorage.getItem('users') || '[]');
        const idx = users.findIndex(u => u.email === user.email);
        if (idx > -1) { users[idx].address = address; users[idx].contact = contact; localStorage.setItem('users', JSON.stringify(users)); localStorage.setItem('session', JSON.stringify(users[idx])); }
    }
    placeOrderWithPayment(paymentInfo, shipping);
}

function showConfirmation() {
    const order = JSON.parse(localStorage.getItem('lastOrder') || 'null');
    const container = qs('confirmDetails'); if (!container) return;
    if (!order) return container.innerHTML = '<p>No order found</p>';
    let html = `<h2>Order ${order.id}</h2><p>Total: ₹${order.total}</p><p>Date: ${new Date(order.createdAt).toLocaleString()}</p><p>Contact: ${order.shipping.contact}</p><p>Address: ${order.shipping.address}</p>`;
    if (order.payment) {
        html += `<p>Payment method: ${order.payment.method}` + (order.payment.last4 ? ` (•••• ${order.payment.last4})` : '') + `</p>`;
        if (order.payment.note) html += `<p>${order.payment.note}</p>`;
    }
    order.items.forEach(it => html += `<div class="card"><h4>${it.name}</h4><p>${it.days} days - ₹${it.total}</p></div>`);
    container.innerHTML = html;
}

// --- Dashboard ---
function renderDashboard() {
    const statsEl = qs('dashboardStats');
    const recentEl = qs('recentOrders');
    if (!statsEl) return;

    const equipments = JSON.parse(localStorage.getItem('equipments') || '[]');
    const orders = JSON.parse(localStorage.getItem('orders') || '[]');

    const totalEquip = equipments.length;
    const totalOrders = orders.length;
    const totalRevenue = orders.reduce((s,o)=>s + (o.total||0), 0);
    const totalRentals = orders.reduce((s,o)=> s + (o.items ? o.items.length : 0), 0);

    // top rented equipment by count
    const rentCount = {};
    orders.forEach(o => { if (o.items) o.items.forEach(i => { rentCount[i.name] = (rentCount[i.name]||0)+1; }); });
    const top = Object.keys(rentCount).sort((a,b)=> (rentCount[b]||0)-(rentCount[a]||0))[0] || '-';

    statsEl.innerHTML = `
        <div class="card"><h3>Total Equipments</h3><p class="muted">${totalEquip}</p></div>
        <div class="card"><h3>Total Orders</h3><p class="muted">${totalOrders}</p></div>
        <div class="card"><h3>Total Revenue</h3><p class="muted">₹${totalRevenue}</p></div>
        <div class="card"><h3>Total Rentals</h3><p class="muted">${totalRentals}</p></div>
        <div class="card"><h3>Top Rented</h3><p class="muted">${top}</p></div>
    `;

    if (!recentEl) return;
    if (!orders.length) { recentEl.innerHTML = '<p class="muted">No orders yet</p>'; return; }
    // show last 5 orders
    const last = orders.slice().sort((a,b)=> new Date(b.createdAt) - new Date(a.createdAt)).slice(0,5);
    recentEl.innerHTML = '';
    last.forEach(o => {
        let html = `<div class="card"><h4>Order ${o.id}</h4><p class="muted">${new Date(o.createdAt).toLocaleString()}</p>`;
        html += `<p>Total: ₹${o.total}</p>`;
        (o.items||[]).slice(0,3).forEach(it => html += `<div style="display:flex;gap:8px;align-items:center;margin-top:6px"><img src="${it.image}" style="width:60px;height:40px;object-fit:cover;border-radius:6px"><div><b>${it.name}</b><div class="muted">${it.days} days · ₹${it.total}</div></div></div>`);
        html += `</div>`;
        recentEl.innerHTML += html;
    });
}

window.renderDashboard = renderDashboard;

// show/hide card input
function setPaymentMethod(m) {
    const group = qs('cardGroup');
    if (!group) return;
    group.style.display = (m === 'card') ? 'block' : 'none';
}

// expose some functions to global scope
window.registerUser = registerUser; window.loginUser = loginUser; window.logout = logout; window.checkAuth = checkAuth; window.checkAdmin = checkAdmin; window.addEquipment = addEquipment; window.renderProducts = renderProducts; window.viewDetails = viewDetails; window.loadDetails = loadDetails; window.addToCart = addToCart; window.loadCart = loadCart; window.placeOrderWithPayment = placeOrderWithPayment; window.renderOrders = renderOrders; window.searchProducts = searchProducts; window.updateEstimate = updateEstimate; window.updateCartDays = updateCartDays; window.removeFromCart = removeFromCart; window.goToPayment = goToPayment; window.loadPaymentPage = loadPaymentPage; window.submitPayment = submitPayment; window.showConfirmation = showConfirmation; window.editEquipment = editEquipment; window.deleteEquipment = deleteEquipment;
window.debugCart = debugCart;
