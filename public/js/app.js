// Global fetch interceptor to handle token invalidation (e.g. server restart/DB reset)
const originalFetch = window.fetch;
window.fetch = async (...args) => {
    const response = await originalFetch(...args);
    if (response.status === 401 && !window.location.pathname.includes('login.html') && !window.location.pathname.includes('register.html')) {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        window.location.href = 'register.html'; // Prioritize registration for new/expired sessions
    }
    return response;
};

// Translation Dictionary
const translations = {
    en: {
        'app-name': 'Saraya Eats',
        'nav-home': 'Home',
        'nav-menu': 'Menu',
        'nav-cart': 'Cart',
        'nav-login': 'Login',
        'nav-admin': 'Admin',
        'nav-orders': 'Orders',
        'nav-profile': 'Profile',
        'landing-title': 'Freshly Prepared, <br> Just for You',
        'landing-subtitle': 'Discover the best flavors at Saraya Hamra University',
        'menu-go-btn': 'Go to Menu',
        'scroll-explore': 'Scroll to explore',
        'search-placeholder': 'Search menu...',
        'categories-title': 'Categories',
        'cat-all': 'All Items',
        'floating-cart-text': 'Cart',
        'footer-about': 'Bringing premium dining to the heart of Saraya Hamra University campus.',
        'footer-contact': 'Contact Us',
        'footer-follow': 'Follow Us',
        'profile-title': 'My Profile',
        'profile-username-label': 'University ID / Username',
        'profile-full-name-label': 'Full Name',
        'profile-password-label': 'New Password (leave blank to keep current)',
        'profile-save-btn': 'Save Changes',
        'profile-signout-btn': 'Sign Out',
        'dark-mode-btn': 'Dark Mode',
        'add-to-cart': 'Add to Cart',
        'out-of-stock': 'Sold Out',
        'toast-added': 'Added to cart!',
        'toast-error': 'An error occurred',
        'cart-title': 'Your Shopping Cart',
        'cart-empty': 'Your cart is empty.',
        'cart-total': 'Total',
        'cart-checkout': 'Checkout Now',
        'order-status-pending': 'Pending',
        'order-status-accepted': 'Preparing',
        'order-status-ready': 'Ready for Pickup',
        'order-status-completed': 'Completed',
        'receipt-title': 'SARAYA EATS',
        'receipt-pickup-note': '📱 SHOW THIS TO ADMIN FOR PICKUP',
        'receipt-close': 'Close'
    },
    ar: {
        'app-name': 'سرايا إيتس',
        'nav-home': 'الرئيسية',
        'nav-menu': 'القائمة',
        'nav-cart': 'السلة',
        'nav-login': 'تسجيل الدخول',
        'nav-admin': 'لوحة التحكم',
        'nav-orders': 'طلباتي',
        'nav-profile': 'الملف الشخصي',
        'landing-title': 'مُحضّر طازجاً، <br> خصيصاً لك',
        'landing-subtitle': 'اكتشف أفضل النكهات في جامعة السرايا الحمراء',
        'menu-go-btn': 'اذهب إلى القائمة',
        'scroll-explore': 'مرر للاكتشاف',
        'search-placeholder': 'ابحث في القائمة...',
        'categories-title': 'الأصناف',
        'cat-all': 'كل الأصناف',
        'floating-cart-text': 'السلة',
        'footer-about': 'نقدم تجربة طعام فاخرة في قلب حرم جامعة السرايا الحمراء.',
        'footer-contact': 'اتصل بنا',
        'footer-follow': 'تابعنا',
        'profile-title': 'ملفي الشخصي',
        'profile-username-label': 'الرقم الجامعي / اسم المستخدم',
        'profile-full-name-label': 'الاسم بالكامل',
        'profile-password-label': 'كلمة المرور الجديدة (اتركها فارغة للاحتفاظ بالحالية)',
        'profile-save-btn': 'حفظ التغييرات',
        'profile-signout-btn': 'تسجيل الخروج',
        'dark-mode-btn': 'الوضع الداكن',
        'add-to-cart': 'أضف إلى السلة',
        'out-of-stock': 'نفدت الكمية',
        'toast-added': 'تمت الإضافة للسلة!',
        'toast-error': 'حدث خطأ ما',
        'cart-title': 'سلة التسوق الخاصة بك',
        'cart-empty': 'سلتك فارغة حالياً.',
        'cart-total': 'الإجمالي',
        'cart-checkout': 'إتمام الطلب الآن',
        'order-status-pending': 'قيد الانتظار',
        'order-status-accepted': 'جاري التحضير',
        'order-status-ready': 'جاهز للاستلام',
        'order-status-completed': 'تم الاستلام',
        'receipt-title': 'سرايا إيتس',
        'receipt-pickup-note': '📱 أظهر هذا للموظف عند الاستلام',
        'receipt-close': 'إغلاق'
    }
};

// Sound Effects System
const sounds = {
    pop: new Audio('https://assets.mixkit.co/active_storage/sfx/2571/2571-preview.mp3'), // Clean pop
    success: new Audio('https://assets.mixkit.co/active_storage/sfx/596/596-preview.mp3') // Soft success
};

function playSound(type) {
    try {
        if (sounds[type]) {
            sounds[type].volume = 0.3;
            sounds[type].currentTime = 0;
            sounds[type].play().catch(() => { });
        }
    } catch (e) { }
}

function showSkeletons(containerId, count = 6) {
    const container = document.getElementById(containerId);
    if (!container) return;

    container.innerHTML = Array(count).fill(0).map(() => `
        <div class="product-card skeleton product-skeleton">
            <div class="skeleton-img skeleton"></div>
            <div class="skeleton-title skeleton"></div>
            <div class="skeleton-text skeleton"></div>
            <div class="skeleton-text skeleton" style="width: 60%"></div>
            <div class="skeleton-btn skeleton"></div>
        </div>
    `).join('');
}

// Initialize theme and language on page load
function initializeSettings() {
    // Load theme
    const savedTheme = localStorage.getItem('theme');
    if (savedTheme === 'dark') {
        document.body.classList.add('dark-mode');
    }

    // Load language
    const savedLanguage = localStorage.getItem('language') || 'en';
    applyLanguage(savedLanguage);
}

// Apply language
function applyLanguage(lang) {
    const elements = document.querySelectorAll('[data-translate]');
    elements.forEach(element => {
        const key = element.getAttribute('data-translate');
        if (translations[lang] && translations[lang][key]) {
            if (element.tagName === 'INPUT' && element.hasAttribute('placeholder')) {
                element.placeholder = translations[lang][key];
            } else {
                element.innerHTML = translations[lang][key];
            }
        }
    });

    // Update specific dynamic elements
    const catTitle = document.getElementById('current-category-title');
    if (catTitle && catTitle.textContent.toLowerCase() === 'all items') {
        catTitle.textContent = lang === 'en' ? 'All Items' : 'كل الأصناف';
    }

    // Update language button text
    const languageText = document.getElementById('language-text');
    if (languageText) {
        languageText.textContent = lang === 'en' ? 'English' : 'العربية';
    }

    // Apply RTL for Arabic
    if (lang === 'ar') {
        document.body.classList.add('rtl');
        document.documentElement.setAttribute('dir', 'rtl');
    } else {
        document.body.classList.remove('rtl');
        document.documentElement.setAttribute('dir', 'ltr');
    }
}

// Toggle dark mode
function toggleDarkMode() {
    document.body.classList.toggle('dark-mode');
    const isDark = document.body.classList.contains('dark-mode');
    localStorage.setItem('theme', isDark ? 'dark' : 'light');

    // Update icon
    const icon = document.getElementById('dark-mode-icon');
    if (icon) {
        icon.textContent = isDark ? '☀️' : '🌙';
    }
}

// Toggle language
function toggleLanguage() {
    const currentLang = localStorage.getItem('language') || 'en';
    const newLang = currentLang === 'en' ? 'ar' : 'en';
    localStorage.setItem('language', newLang);
    applyLanguage(newLang);
}

// Toast Notification System
function showToast(message, type = 'info') {
    let container = document.querySelector('.toast-container');
    if (!container) {
        container = document.createElement('div');
        container.className = 'toast-container';
        document.body.appendChild(container);
    }

    const toast = document.createElement('div');
    toast.className = `toast ${type}`;

    toast.innerHTML = `
        <div class="toast-content">${message}</div>
        <button class="toast-close" onclick="this.parentElement.remove()">×</button>
    `;

    container.appendChild(toast);

    // Auto remove after 3 seconds
    setTimeout(() => {
        if (toast.parentElement) {
            toast.style.animation = 'fadeOut 0.3s ease-out forwards';
            toast.addEventListener('animationend', () => {
                toast.remove();
            });
        }
    }, 3000);
}

function showConfirm(title, message, callback) {
    const overlay = document.createElement('div');
    overlay.className = 'confirm-overlay';

    overlay.innerHTML = `
        <div class="confirm-modal">
            <h3>${title}</h3>
            <p>${message}</p>
            <div class="confirm-actions">
                <button class="confirm-btn no">Cancel</button>
                <button class="confirm-btn yes">Yes, Proceed</button>
            </div>
        </div>
    `;

    document.body.appendChild(overlay);

    overlay.querySelector('.no').onclick = () => {
        overlay.remove();
    };

    overlay.querySelector('.yes').onclick = () => {
        overlay.remove();
        callback();
    };
}

// Register Service Worker for PWA
if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
        navigator.serviceWorker.register('/sw.js').catch(err => console.log('SW registration failed:', err));
    });
}

// Link Manifest
if (!document.querySelector('link[rel="manifest"]')) {
    const manifestLink = document.createElement('link');
    manifestLink.rel = 'manifest';
    manifestLink.href = '/manifest.json';
    document.head.appendChild(manifestLink);
}

// --- General Logic ---
function scrollToMenu() {
    const target = document.getElementById('menu-main');
    if (target) {
        target.scrollIntoView({ behavior: 'smooth' });
    }
}

document.addEventListener('DOMContentLoaded', () => {
    // Initialize settings (theme and language)
    initializeSettings();

    // Mobile Menu Toggle
    const hamburgerBtn = document.getElementById('hamburger-btn');
    const navUl = document.querySelector('nav ul');
    const nav = document.querySelector('nav');

    if (hamburgerBtn && nav) {
        console.log('Mobile menu initialized');
        hamburgerBtn.onclick = (e) => {
            console.log('Hamburger clicked');
            nav.classList.toggle('show');
            document.body.style.overflow = nav.classList.contains('show') ? 'hidden' : '';
        };
    } else {
        console.warn('Mobile menu elements not found:', { hamburgerBtn, nav });
    }

    // Dynamic Navigation
    const userStr = localStorage.getItem('user');
    if (userStr) {
        const user = JSON.parse(userStr);
        const loginLink = document.querySelector('nav a[href="login.html"]');
        if (loginLink) {
            const currentLang = localStorage.getItem('language') || 'en';
            loginLink.textContent = currentLang === 'en' ? 'Profile' : 'الملف الشخصي';
            loginLink.href = 'profile.html';
        }

        // Admin Link
        if (user.role === 'admin') {
            if (!document.querySelector('nav a[href="admin.html"]')) {
                const adminLi = document.createElement('li');
                const currentLang = localStorage.getItem('language') || 'en';
                adminLi.innerHTML = `<a href="admin.html">${currentLang === 'en' ? 'Admin' : 'المسؤول'}</a>`;
                const productsLink = document.querySelector('nav a[href="profile.html"]');
                if (productsLink && productsLink.parentElement) {
                    productsLink.parentElement.before(adminLi);
                } else if (navUl) {
                    navUl.appendChild(adminLi);
                }
            }
        }

        // Orders Link
        if (!document.querySelector('nav a[href="orders.html"]')) {
            const ordersLi = document.createElement('li');
            const currentLang = localStorage.getItem('language') || 'en';
            ordersLi.innerHTML = `<a href="orders.html">${currentLang === 'en' ? 'Orders' : 'الطلبات'}</a>`;
            const profileLink = document.querySelector('nav a[href="profile.html"]');
            if (profileLink && profileLink.parentElement) {
                profileLink.parentElement.before(ordersLi);
            }
        }
    } else {
        // Smart redirection for new users
        const loginLink = document.querySelector('nav a[href="login.html"]');
        if (loginLink) {
            const currentLang = localStorage.getItem('language') || 'en';
            loginLink.textContent = currentLang === 'en' ? 'Register' : 'تسجيل جديد';
            loginLink.href = 'register.html';
        }

        // Check for first-time visit on a new device
        const hasVisited = localStorage.getItem('has_visited');
        const token = localStorage.getItem('token');
        const currentPath = window.location.pathname;

        if (!token && !hasVisited && !currentPath.includes('register.html') && !currentPath.includes('login.html')) {
            localStorage.setItem('has_visited', 'true');
            window.location.href = 'register.html';
            return;
        }
        if (!hasVisited) localStorage.setItem('has_visited', 'true');
    }

    // Page Specific Logic
    const path = window.location.pathname;
    if (path.includes('login.html') || path.includes('register.html')) {
        setupLogin();
    } else if (path.includes('profile.html')) {
        setupProfile();
    } else if (path.includes('cart.html')) {
        loadCart();
    } else if (path.includes('admin.html')) {
        setupAdmin();
    } else if (path.includes('orders.html')) {
        loadUserOrderHistory();
    } else {
        // Load user current order on home/index page
        loadUserCurrentOrder();

        // Also load products for the index page if container exists
        if (document.getElementById('product-list')) {
            loadProducts();
        }
    }

    // Scroll to Top Logic
    const scrollTopBtn = document.getElementById('scroll-to-top');
    if (scrollTopBtn) {
        window.onscroll = () => {
            if (document.body.scrollTop > 500 || document.documentElement.scrollTop > 500) {
                scrollTopBtn.classList.add('show');
            } else {
                scrollTopBtn.classList.remove('show');
            }
        };
    }

    // Initialize Socket.io
    setupSocket();

    // Update cart badge
    updateCartBadge();
});

// Real-time updates with Socket.io
let socket;
function setupSocket() {
    const userStr = localStorage.getItem('user');
    if (!userStr || typeof io === 'undefined') return;
    const user = JSON.parse(userStr);

    socket = io();

    socket.on('connect', () => {
        console.log('Connected to socket server');
        socket.emit('join', user.id);
        if (user.role === 'admin') {
            socket.emit('admin_join');
        }
    });

    socket.on('order_updated', (data) => {
        console.log('Order updated:', data);
        // Refresh active order display
        loadUserCurrentOrder();

        // Show notification
        const statusLabels = {
            'accepted': 'is being prepared',
            'ready': 'is ready for pickup!',
            'completed': 'has been completed',
            'rejected': 'has been rejected'
        };
        const message = statusLabels[data.status] || `status is now ${data.status}`;
        showToast(`Your order #${data.orderId} ${message}`, 'info');
    });

    socket.on('new_order', (order) => {
        console.log('New order received:', order);
        if (user.role === 'admin') {
            showToast(`New order #${order.id} received!`, 'success');
            // Check if loadAdminOrders exists (it could be in app.js or admin.html)
            if (typeof loadAdminOrders === 'function') {
                loadAdminOrders();
            }
        }
    });
}

// Global variable to store current order
let currentOrder = null;

function loadUserOrderHistory() {
    const token = localStorage.getItem('token');
    const container = document.getElementById('orders-history-list');
    if (!container || !token) return;

    fetch('/api/orders', {
        headers: { 'Authorization': `Bearer ${token}` }
    })
        .then(res => res.json())
        .then(orders => {
            container.innerHTML = '';
            if (!orders || orders.length === 0) {
                container.innerHTML = '<p style="text-align: center; color: #666; padding: 2rem;">You haven\'t placed any orders yet.</p>';
                return;
            }

            orders.forEach(order => {
                const date = new Date(order.created_at).toLocaleDateString('en-GB', {
                    day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit'
                });
                const card = document.createElement('div');
                card.className = 'history-order-card';
                card.innerHTML = `
                <div class="history-order-header">
                    <div class="order-id">Order #${order.id}</div>
                    <div class="order-date">${date}</div>
                </div>
                <div class="history-order-body">
                    <div class="order-status status-${order.status.toLowerCase()}">${order.status}</div>
                    <div class="order-total">${order.total_amount.toFixed(2)} LYD</div>
                </div>
            `;
                container.appendChild(card);
            });
        })
        .catch(err => console.error('Error loading order history:', err));
}

function loadUserCurrentOrder() {
    const token = localStorage.getItem('token');
    if (!token) return;

    // FIX: Change /api/orders to /api/orders/active
    fetch('/api/orders/active', {
        headers: { 'Authorization': `Bearer ${token}` }
    })
        .then(res => {
            if (!res.ok) throw new Error('Could not fetch active order');
            return res.json();
        })
        .then(order => {
            // If there is no active order, the backend returns null or empty
            if (order && order.id) {
                currentOrder = order;
                showOrderTracker(order);
            } else {
                console.log("No active order found for this user.");
                // Hide the container if it's empty
                const container = document.getElementById('current-order-container');
                if (container) container.style.display = 'none';
            }
        })
        .catch(err => {
            console.error('Error loading active order:', err);
        });
}

function showOrderTracker(order) {
    const container = document.getElementById('current-order-container');
    const tracker = document.getElementById('order-status-tracker');

    if (!container || !tracker) return;

    container.style.display = 'block';

    const statuses = ['pending', 'accepted', 'ready', 'completed'];
    const statusLabels = {
        'pending': 'Order Placed',
        'accepted': 'Preparing',
        'ready': 'Ready',
        'completed': 'Completed'
    };

    const currentIndex = statuses.indexOf(order.status);

    tracker.innerHTML = `
        <p><strong>Order #${order.id}</strong> - <span class="status-badge ${order.status}">${order.status}</span></p>
        <div class="status-tracker">
            ${statuses.map((status, index) => `
                <div class="status-step">
                    <div class="status-circle ${index <= currentIndex ? (index < currentIndex ? 'completed' : 'active') : ''}">
                        ${index <= currentIndex ? '✓' : (index + 1)}
                    </div>
                    <div class="status-label">${statusLabels[status]}</div>
                </div>
            `).join('')}
        </div>
        <p style="text-align: center; margin-top: 1rem; color: #666;">
            ${order.status === 'ready' ? '🎉 Your order is ready for pickup!' :
            order.status === 'accepted' ? '👨‍🍳 Your order is being prepared...' :
                order.status === 'pending' ? '⏳ Waiting for confirmation...' :
                    '✅ Order completed'}
        </p>
    `;
}

function showReceipt() {
    if (!currentOrder) return;

    const modal = document.getElementById('receipt-modal');
    const orderNumber = document.getElementById('receipt-order-number');
    const items = document.getElementById('receipt-items');
    const total = document.getElementById('receipt-total');
    const time = document.getElementById('receipt-time');
    const status = document.getElementById('receipt-status');

    orderNumber.textContent = `Order #${currentOrder.id}`;

    items.innerHTML = currentOrder.items.map(item => `
        <div class="receipt-item">
            <span>${item.product_name} ${item.selected_variant ? `(${item.selected_variant})` : ''} x${item.quantity}</span>
            <span>${(item.quantity * item.price_at_time).toFixed(2)} LYD</span>
        </div>
    `).join('');

    total.innerHTML = `
        <span>TOTAL:</span>
        <span>${currentOrder.total_amount.toFixed(2)} LYD</span>
    `;

    time.textContent = `Order Time: ${new Date(currentOrder.created_at).toLocaleString()}`;
    status.innerHTML = `Status: <span class="status-badge ${currentOrder.status}">${currentOrder.status}</span>`;

    modal.style.display = 'flex';
}

function closeReceipt() {
    const modal = document.getElementById('receipt-modal');
    modal.style.display = 'none';
}

function showOrderHistory(orders) {
    const container = document.getElementById('order-history-container');
    const list = document.getElementById('order-history-list');

    if (!container || !list) return;

    container.style.display = 'block';

    list.innerHTML = orders.map(order => `
        <div class="order-history-item">
            <div class="order-history-header">
                <h4>Order #${order.id}</h4>
                <span class="status-badge ${order.status}">${order.status}</span>
            </div>
            <p><strong>Date:</strong> ${new Date(order.created_at).toLocaleString()}</p>
            <p><strong>Total:</strong> ${order.total_amount.toFixed(2)} LYD</p>
        </div>
    `).join('');
}


// --- Admin Logic ---
function setupAdmin() {
    const form = document.getElementById('add-product-form');
    if (form) {
        form.addEventListener('submit', (e) => {
            e.preventDefault();
            const name = document.getElementById('name').value;
            const description = document.getElementById('description').value;
            const price = parseFloat(document.getElementById('price').value);
            const category = document.getElementById('category').value;
            const image_url = document.getElementById('image_url').value;

            const token = localStorage.getItem('token');

            fetch('/api/products/admin', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({ name, description, price, category, image_url })
            })
                .then(res => res.json())
                .then(data => {
                    if (data.error) {
                        showToast('Error: ' + data.error, 'error');
                    } else {
                        showToast('Product added successfully!', 'success');
                        form.reset();
                    }
                })
                .catch(err => console.error(err));
        });
    }

    // Initial load for active section (if any)
    const activeBtn = document.querySelector('.sidebar button.active');
    if (activeBtn && activeBtn.textContent.includes('Orders')) {
        loadAdminOrders();
    }
}

// --- Profile Logic ---
function setupProfile() {
    const userStr = localStorage.getItem('user');
    if (!userStr) {
        window.location.href = 'login.html';
        return;
    }
    const user = JSON.parse(userStr);

    const usernameInput = document.getElementById('profile-username');

    if (usernameInput) usernameInput.value = user.username;

    const profileForm = document.getElementById('profile-form');
    if (profileForm) {
        profileForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const username = document.getElementById('profile-username').value;
            const password = document.getElementById('profile-password').value;

            const updateData = { username };
            if (password) updateData.password = password;

            const token = localStorage.getItem('token');
            fetch('/api/users/profile', {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify(updateData)
            })
                .then(res => res.json())
                .then(data => {
                    showToast(data.message || 'Profile updated!', 'success');
                })
                .catch(err => console.error(err));
        });
    }

    const logoutBtn = document.getElementById('logout-btn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', logout);
    }

    // Dark Mode Toggle
    const darkModeBtn = document.getElementById('dark-mode-btn');
    if (darkModeBtn) {
        // Set initial icon based on current theme
        const isDark = document.body.classList.contains('dark-mode');
        const icon = document.getElementById('dark-mode-icon');
        if (icon) {
            icon.textContent = isDark ? '☀️' : '🌙';
        }

        darkModeBtn.addEventListener('click', toggleDarkMode);
    }

    // Language Toggle
    const translateBtn = document.getElementById('translate-btn');
    if (translateBtn) {
        translateBtn.addEventListener('click', toggleLanguage);
    }
}

function logout() {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    window.location.href = 'login.html';
}

// --- Product Logic ---
// --- Product & Menu Logic ---
let allProducts = [];
let currentCategory = 'all';

async function loadProducts() {
    await loadCategoriesForSidebar();
    const productList = document.getElementById('product-list');
    if (!productList) return;

    showSkeletons('product-list', 8);

    try {
        const response = await fetch('/api/products');
        if (!response.ok) throw new Error('Failed to fetch products');

        allProducts = await response.json(); // Store for client-side filtering
        renderProducts(allProducts);

    } catch (error) {
        console.error('Error:', error);
        productList.innerHTML = `<p style="color:red; text-align:center; padding:2rem;">Error loading menu. Please try again.</p>`;
    }
}

async function loadCategoriesForSidebar() {
    const list = document.getElementById('menu-categories');
    if (!list) return;
    const currentLang = localStorage.getItem('language') || 'en';

    try {
        const res = await fetch('/api/categories');
        const categories = await res.json();

        let html = `
            <li>
                <button onclick="filterByCategory('all')" class="category-btn active" data-cat="all">
                    ${currentLang === 'en' ? 'All Items' : 'كل الأصناف'}
                </button>
            </li>
        `;

        categories.forEach(cat => {
            html += `
                <li>
                    <button onclick="filterByCategory('${cat.name}')" class="category-btn" data-cat="${cat.name}">
                        ${cat.name}
                    </button>
                </li>
            `;
        });
        list.innerHTML = html;
    } catch (err) { console.error(err); }
}

function filterByCategory(category) {
    currentCategory = category;
    const currentLang = localStorage.getItem('language') || 'en';

    // Update UI
    document.querySelectorAll('.category-btn').forEach(btn => {
        btn.classList.remove('active');
        if (btn.dataset.cat === category) {
            btn.classList.add('active');
        }
    });

    const titleEl = document.getElementById('current-category-title');
    if (titleEl) {
        if (category === 'all') {
            titleEl.textContent = currentLang === 'en' ? 'All Items' : 'كل الأصناف';
        } else {
            titleEl.textContent = category;
        }
    }

    // Trigger filter
    filterMenu();
}

function filterMenu() {
    const searchQuery = document.getElementById('menu-search').value.toLowerCase();

    const filtered = allProducts.filter(p => {
        const matchesCategory = currentCategory === 'all' || p.category === currentCategory;
        const matchesSearch = p.name.toLowerCase().includes(searchQuery) || (p.description && p.description.toLowerCase().includes(searchQuery));
        return matchesCategory && matchesSearch;
    });

    renderProducts(filtered);
}

function renderProducts(products) {
    const productList = document.getElementById('product-list');
    const countSpan = document.getElementById('item-count');

    if (countSpan) countSpan.textContent = `${products.length} items`;

    if (products.length === 0) {
        productList.innerHTML = '<p>No products found.</p>';
        return;
    }

    productList.innerHTML = '';
    products.forEach(product => {
        const productCard = document.createElement('div');
        productCard.className = 'product-card';

        const imagePath = product.image_url ? `/${product.image_url}` : 'images/logo.png';

        // Handle Variants
        let variantHtml = '';
        if (product.variants) {
            try {
                const variants = JSON.parse(product.variants);
                if (Array.isArray(variants) && variants.length > 0) {
                    variantHtml = `
                        <div class="variant-selector">
                            <label for="variant-${product.id}">Select Variant:</label>
                            <select id="variant-${product.id}">
                                ${variants.map(v => `<option value="${v}">${v}</option>`).join('')}
                            </select>
                        </div>
                    `;
                }
            } catch (e) {
                console.error("Error parsing variants for product", product.id, e);
            }
        }

        productCard.innerHTML = `
            <img src="${imagePath}" alt="${product.name}">
            <h4>${product.name}</h4>
            <p>${product.description || ''}</p>
            ${variantHtml}
            <div class="product-footer">
                <span class="product-price">${product.price.toFixed(2)} LYD</span>
                <div class="product-actions">
                    <div class="qty-selector">
                        <button onclick="changeQty(${product.id}, -1)">-</button>
                        <input type="number" id="qty-${product.id}" value="0" min="0" max="99" readonly>
                        <button onclick="changeQty(${product.id}, 1)">+</button>
                    </div>
                    <button class="add-btn" onclick="addToCart(${product.id}, this)">Add</button>
                </div>
            </div>
        `;
        productList.appendChild(productCard);
    });
}

function changeQty(productId, delta) {
    const input = document.getElementById(`qty-${productId}`);
    if (input) {
        let val = parseInt(input.value) + delta;
        if (val < 0) val = 0;
        if (val > 99) val = 99;
        input.value = val;
    }
}

// --- Cart Logic ---
function addToCart(productId, btnElement = null) {
    const token = localStorage.getItem('token');
    if (!token) {
        showToast('Please login to add items to cart.', 'info');
        return;
    }

    const quantityInput = document.getElementById(`qty-${productId}`);
    const quantity = quantityInput ? parseInt(quantityInput.value) : 0;

    if (quantity <= 0) {
        showToast('Please select an amount first using the + button.', 'info');
        return;
    }

    // Get selected variant if exists
    const variantSelect = document.getElementById(`variant-${productId}`);
    const selectedVariant = variantSelect ? variantSelect.value : null;

    fetch('/api/cart/add', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ productId, quantity, selectedVariant })
    })
        .then(res => res.json())
        .then(data => {
            if (data.error) {
                showToast('Error: ' + data.error, 'error');
            } else {
                playSound('pop');
                updateCartBadge(); // Update badge count

                // Visual feedback on the button
                const btn = btnElement;
                if (btn && !btn.classList.contains('btn-success')) {
                    const originalText = btn.textContent;
                    btn.classList.add('btn-success');
                    btn.textContent = '✓';
                    setTimeout(() => {
                        btn.classList.remove('btn-success');
                        btn.textContent = originalText;
                    }, 800); // 800ms for quick but clear feedback
                }
            }
        })
        .catch(err => console.error('Error adding to cart:', err));
}

function updateCartBadge() {
    // Hide cart FAB on the cart page itself
    const isCartPage = window.location.pathname.includes('cart.html');
    const fab = document.getElementById('floating-cart');

    if (isCartPage) {
        if (fab) fab.style.display = 'none';
        return;
    }

    const token = localStorage.getItem('token');
    if (!token) {
        if (fab) fab.style.display = 'none';
        return;
    }

    fetch('/api/cart', {
        headers: { 'Authorization': `Bearer ${token}` }
    })
        .then(res => res.json())
        .then(cart => {
            const badge = document.getElementById('cart-count');
            const fab = document.getElementById('floating-cart');

            if (badge) {
                const totalItems = cart.items ? cart.items.reduce((sum, item) => sum + item.quantity, 0) : 0;
                badge.textContent = totalItems;

                // Show/hide badge if empty (optional)
                badge.style.display = totalItems > 0 ? 'flex' : 'none';
            }

            if (fab) fab.style.display = 'flex';
        })
        .catch(err => console.error('Error updating cart badge:', err));
}

function loadCart() {
    const token = localStorage.getItem('token');
    if (!token) {
        window.location.href = 'login.html';
        return;
    }

    fetch('/api/cart', {
        headers: { 'Authorization': `Bearer ${token}` }
    })
        .then(res => res.json())
        .then(cart => {
            const cartItemsContainer = document.getElementById('cart-items');
            const cartTotalElement = document.getElementById('cart-total-amount');

            if (!cartItemsContainer) return;

            cartItemsContainer.innerHTML = '';

            if (!cart || !cart.items || cart.items.length === 0) {
                cartItemsContainer.innerHTML = '<p style="text-align: center; color: #666; padding: 2rem;">Your cart is empty.</p>';
                cartTotalElement.textContent = '0.00 LYD';
                return;
            }

            cart.items.forEach(item => {
                const card = document.createElement('div');
                card.className = 'cart-item-card';
                const imagePath = item.image_url ? `/${item.image_url}` : 'images/logo.png';

                card.innerHTML = `
                    <div class="cart-item-image">
                        <img src="${imagePath}" alt="${item.name}">
                    </div>
                    <div class="cart-item-details">
                        <div class="cart-item-header">
                            <div>
                                <h3>${item.name}</h3>
                                ${item.selected_variant ? `<span class="item-variant-tag">${item.selected_variant}</span>` : ''}
                            </div>
                            <button onclick="removeFromCart(${item.id})" class="item-remove-btn">&times;</button>
                        </div>
                        <div class="cart-item-actions">
                            <div class="qty-control">
                                <button onclick="updateCartItem(${item.id}, ${item.quantity - 1})">-</button>
                                <span>${item.quantity}</span>
                                <button onclick="updateCartItem(${item.id}, ${item.quantity + 1})">+</button>
                            </div>
                            <div class="cart-item-total">${item.total.toFixed(2)} LYD</div>
                        </div>
                    </div>
                `;
                cartItemsContainer.appendChild(card);
            });

            cartTotalElement.textContent = cart.total.toFixed(2) + ' LYD';
        })
        .catch(err => console.error('Error loading cart:', err));
}

function updateCartItem(itemId, newQuantity) {
    const token = localStorage.getItem('token');

    if (newQuantity <= 0) {
        removeFromCart(itemId);
        return;
    }

    fetch(`/api/cart/${itemId}`, {
        method: 'PUT',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ quantity: newQuantity })
    })
        .then(res => res.json())
        .then(data => {
            if (data.error) {
                showToast('Error: ' + data.error, 'error');
            } else {
                loadCart(); // Reload to update totals
                updateCartBadge(); // Update badge
            }
        })
        .catch(err => console.error(err));
}

function removeFromCart(itemId) {
    const token = localStorage.getItem('token');

    showConfirm('Remove Item', 'Are you sure you want to remove this item from your cart?', () => {
        fetch(`/api/cart/${itemId}`, {
            method: 'DELETE',
            headers: { 'Authorization': `Bearer ${token}` }
        })
            .then(res => res.json())
            .then(data => {
                if (data.error) {
                    showToast('Error: ' + data.error, 'error');
                } else {
                    loadCart(); // Reload cart
                    updateCartBadge(); // Update badge
                }
            })
            .catch(err => console.error(err));
    });
}

function checkout() {
    const token = localStorage.getItem('token');
    if (!token) return;

    showConfirm('Finalize Order', 'Ready to place your order with Saraya Eats?', () => {
        // Disable button to prevent double submit
        const btn = document.querySelector('.checkout-btn');
        if (btn) btn.disabled = true;

        fetch('/api/orders/checkout', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            }
        })
            .then(res => res.json())
            .then(data => {
                if (btn) btn.disabled = false;
                if (data.error) {
                    showToast('Error: ' + data.error, 'error');
                } else {
                    showToast('Order placed successfully!', 'success');
                    window.location.href = 'index.html';
                }
            })
            .catch(err => {
                if (btn) btn.disabled = false;
                console.error(err);
            });
    });
}

function loadAdminOrders() {
    const token = localStorage.getItem('token');
    fetch('/api/orders', {
        headers: { 'Authorization': `Bearer ${token}` }
    })
        .then(res => {
            if (!res.ok) throw new Error('Unauthorized or Server Error');
            return res.json();
        })
        .then(orders => {
            const container = document.getElementById('orders-list');
            if (!container) return;

            container.innerHTML = '';
            if (!orders || orders.length === 0) {
                container.innerHTML = '<p>No orders found.</p>';
                return;
            }

            orders.forEach(order => {
                const orderCard = document.createElement('div');
                orderCard.className = 'order-card';

                // We add (order.items || []) to prevent the "map of undefined" error
                const itemsHtml = (order.items || []).map(item => `
                <tr>
                    <td data-label="Item">
                        ${item.product_name}
                        ${item.selected_variant ? `<br><small style="color:#b71c1c; font-weight:bold;">${item.selected_variant}</small>` : ''}
                    </td>
                    <td data-label="Qty">${item.quantity}</td>
                    <td data-label="Total">${((item.quantity || 0) * (item.price_at_time || 0)).toFixed(2)} LYD</td>
                </tr>
            `).join('');

                orderCard.innerHTML = `
                <div class="order-header" onclick="toggleOrderDetails(${order.id})">
                    <div class="order-summary">
                        <h3>Order #${order.id}</h3>
                        <p><strong>Customer:</strong> ${order.full_name || order.username} <small>(${order.username})</small></p>
                        <span class="status-badge ${order.status}">${order.status}</span>
                    </div>
                    <button class="expand-btn">▼</button>
                </div>
                <div class="order-details" id="order-details-${order.id}" style="display: none; padding: 15px; border-top: 1px solid #eee;">
                    <table style="width:100%; text-align:left;">
                        <thead>
                            <tr><th>Item</th><th style="text-align:center;">Qty</th><th style="text-align:right;">Subtotal</th></tr>
                        </thead>
                        <tbody>${itemsHtml}</tbody>
                    </table>
                    <div class="order-actions" style="margin-top:15px;">
                        ${getActionButtons(order)}
                    </div>
                </div>
            `;
                container.appendChild(orderCard);
            });
        })
        .catch(err => {
            console.error('Frontend Error:', err);
            const container = document.getElementById('orders-list');
            if (container) container.innerHTML = `<p style="color:red;">Error loading orders. Please refresh.</p>`;
        });
}

// Helper function to keep code clean
function getActionButtons(order) {
    if (order.status === 'pending') {
        return `<button class="accept-btn" onclick="updateOrderStatus(${order.id}, 'accepted')">Accept</button>`;
    } else if (order.status === 'accepted') {
        return `<button class="ready-btn" onclick="updateOrderStatus(${order.id}, 'ready')">Mark Ready</button>`;
    } else if (order.status === 'ready') {
        return `<button class="complete-btn" onclick="updateOrderStatus(${order.id}, 'completed')">Complete</button>`;
    }
    return '';
}

function toggleOrderDetails(orderId) {
    const details = document.getElementById(`order-details-${orderId}`);
    const button = document.getElementById(`expand-btn-${orderId}`);
    if (details.style.display === 'none') {
        details.style.display = 'block';
        button.textContent = '▲';
    } else {
        details.style.display = 'none';
        button.textContent = '▼';
    }
}


function updateOrderStatus(orderId, status) {
    const token = localStorage.getItem('token');
    fetch(`/api/orders/${orderId}/status`, {
        method: 'PUT',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ status })
    })
        .then(res => res.json())
        .then(data => {
            if (data.error) {
                showToast('Error: ' + data.error, 'error');
            } else {
                loadAdminOrders(); // Refresh list
            }
        })
        .catch(err => console.error(err));
}

// --- Login Logic ---
function setupLogin() {
    console.log('setupLogin called');
    const form = document.getElementById('login-form');
    if (form) {
        console.log('Login form found, attaching listener');
        form.addEventListener('submit', async (e) => {
            e.preventDefault();
            console.log('Login form submitted');
            const username = document.getElementById('username').value;
            const password = document.getElementById('password').value;

            try {
                const response = await fetch('/api/users/login', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ username, password })
                });

                const data = await response.json();

                if (response.ok) {
                    showToast('Login successful!', 'success');
                    // Store user info and token
                    localStorage.setItem('user', JSON.stringify(data.user));
                    localStorage.setItem('token', data.token);
                    window.location.href = 'index.html';
                } else {
                    showToast('Login failed: ' + data.error, 'error');
                }
            } catch (error) {
                console.error('Error logging in:', error);
                showToast('An error occurred. Please try again.', 'error');
            }
        });
    } else {
        console.error('Login form NOT found');
    }
}

// Mark order as done (user picked it up)
function markOrderDone() {
    if (!currentOrder) return;

    const token = localStorage.getItem('token');
    fetch(`/api/orders/${currentOrder.id}/status`, {
        method: 'PUT',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ status: 'completed' })
    })
        .then(res => res.json())
        .then(data => {
            if (data.error) {
                showToast('Error: ' + data.error, 'error');
            } else {
                // Reload orders to refresh the display
                loadUserCurrentOrder();
            }
        })
        .catch(err => console.error(err));
}
