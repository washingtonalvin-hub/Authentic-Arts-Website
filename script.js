const themeToggle = document.getElementById('themeToggle');

themeToggle.addEventListener('click', () => {
    // This adds the class to the <html> tag, which matches our :root.dark-theme CSS
    document.documentElement.classList.toggle('dark-theme');
    
    const isDark = document.documentElement.classList.contains('dark-theme');
    localStorage.setItem('theme', isDark ? 'dark' : 'light');
    
    // Update the icon
    const icon = themeToggle.querySelector('i');
    icon.className = isDark ? 'fas fa-sun' : 'fas fa-moon';
});

// Apply on load
if (localStorage.getItem('theme') === 'dark') {
    document.documentElement.classList.add('dark-theme');
}

// 1. Centralized Data (Add your items here as you grow!)
const collectionData = {
    'paintings': [
        { id: 'p1', title: 'Sunset Glow', price: 12000, img: 'Authentic_Arts_Theme.jpeg' },
        { id: 'p2', title: 'Savanna Twilight', price: 18500, img: 'Authentic_Arts_Theme.jpeg' }
    ],
    'digital-art': [
        { id: 'd1', title: 'Cyber Nairobi', price: 4500, img: 'Authentic_Arts_Theme.jpeg' }
    ],
    'photography': [], // Empty for now, will show "Coming Soon"
    'stickers': [
        { id: 's1', title: 'Code Master Sticker', price: 250, img: 'Authentic_Arts_Icon.jpeg' }
    ]
};

document.addEventListener('DOMContentLoaded', function() {
    const category = document.body.dataset.category;

    if (collectionData[category]) {
        renderCollection(category);
    }
});

function setupCommonUI() {
    const hamburger = document.getElementById('hamburger');
    const navMenu = document.getElementById('navMenu');
    const navLinks = document.querySelectorAll('.nav-link');

    // Mobile Menu Toggle
    if (hamburger && navMenu) {
        hamburger.addEventListener('click', () => {
            navMenu.classList.toggle('active');
        });
    }

    // Smooth Scroll for Home Page Anchors
    navLinks.forEach(link => {
        link.addEventListener('click', function(e) {
            const href = this.getAttribute('href');
            
            // Only intercept if it's an anchor on the same page
            if (href.startsWith('#')) {
                const target = document.querySelector(href);
                if (target) {
                    e.preventDefault();
                    const navHeight = document.querySelector('.navbar').offsetHeight;
                    window.scrollTo({
                        top: target.offsetTop - navHeight,
                        behavior: 'smooth'
                    });
                    // Close mobile menu after clicking
                    if (navMenu) navMenu.classList.remove('active');
                }
            }
        });
    });
}

function renderCollection(category) {
    const grid = document.getElementById('collectionGrid');
    if (!grid) return;

    const items = collectionData[category];

    // If a collection is empty, show a nice placeholder
    if (!items || items.length === 0) {
        grid.innerHTML = `
            <div style="grid-column: 1/-1; text-align: center; padding: 100px 20px;">
                <i class="fas fa-paint-brush" style="font-size: 3rem; color: #eee; margin-bottom: 20px;"></i>
                <p style="color: #888;">Our ${category} collection is currently being curated. Check back soon!</p>
                <a href="index.html#gallery" class="cta-button" style="display: inline-block; margin-top: 20px; text-decoration: none;">Back to Gallery</a>
            </div>`;
        return;
    }

    // Map through the data and create the HTML cards
    grid.innerHTML = items.map(item => `
        <div class="artwork-card">
            <div class="artwork-img-container" style="height: 250px; overflow: hidden;">
                <img src="${item.img}" alt="${item.title}" style="width:100%; height:100%; object-fit:cover;">
            </div>
            <div class="artwork-info" style="padding: 1.5rem;">
                <h3 style="margin-bottom: 0.5rem;">${item.title}</h3>
                <p style="font-weight: bold; color: #007bff; margin-bottom: 1rem;">KES ${item.price.toLocaleString()}</p>
                <button class="cta-button" onclick="addToCart('${item.id}')" style="width: 100%;">Add to Cart</button>
            </div>
        </div>
    `).join('');
}

// State Management
let cart = JSON.parse(localStorage.getItem('authentic_cart')) || [];

document.addEventListener('DOMContentLoaded', function() {
    const path = window.location.pathname;
    const pageName = path.split("/").pop();

    if (pageName === "cart.html") {
        renderCartPage();
    }
    updateCartUI(); // Update as soon as the page loads
    
    // ... rest of your existing DOMContentLoaded logic ...
});

function addToCart(itemId) {
    // Find the item in our collectionData
    let foundItem = null;
    for (const category in collectionData) {
        const item = collectionData[category].find(i => i.id === itemId);
        if (item) {
            foundItem = item;
            break;
        }
    }

    if (foundItem) {
        cart.push(foundItem);
        localStorage.setItem('authentic_cart', JSON.stringify(cart));
        updateCartUI();
        
        // Optional: Small feedback to user
        console.log(`${foundItem.title} added to cart.`);
    }
}

function renderCartPage() {
    const container = document.getElementById('cart-items-container');
    const summary = document.getElementById('cart-summary');
    const totalElement = document.getElementById('cart-total-amount');
    
    // Get cart from storage
    let currentCart = JSON.parse(localStorage.getItem('authentic_cart')) || [];

    if (currentCart.length === 0) {
        container.innerHTML = `
            <div style="text-align:center; padding: 50px;">
                <p>Your cart is empty.</p>
                <a href="index.html#gallery" class="cta-button" style="display:inline-block; margin-top:20px; text-decoration:none;">Go Shopping</a>
            </div>`;
        summary.style.display = 'none';
        return;
    }

    summary.style.display = 'block';
    let total = 0;

    container.innerHTML = currentCart.map((item, index) => {
        total += item.price;
        return `
            <div class="cart-item">
                <img src="${item.img}" class="cart-item-img" alt="${item.title}">
                <div class="cart-item-info">
                    <h3>${item.title}</h3>
                    <p>KES ${item.price.toLocaleString()}</p>
                </div>
                <button class="remove-item" onclick="removeFromCart(${index})">
                    <i class="fas fa-trash"></i> Remove
                </button>
            </div>
        `;
    }).join('');

    totalElement.innerText = `KES ${total.toLocaleString()}`;
}

function removeFromCart(index) {
    let currentCart = JSON.parse(localStorage.getItem('authentic_cart')) || [];
    currentCart.splice(index, 1); // Remove item at that specific position
    localStorage.setItem('authentic_cart', JSON.stringify(currentCart));
    renderCartPage(); // Refresh the list
    updateCartUI();   // Refresh the badge
}

function processCheckout() {
    alert("Checkout initiated! Next we will integrate M-Pesa and PayPal APIs.");
}

function updateCartUI() {
    const cartCountElement = document.getElementById('cart-count');
    const currentCart = JSON.parse(localStorage.getItem('authentic_cart')) || [];

    if (cartCountElement) {
        cartCountElement.innerText = currentCart.length;
        cartCountElement.style.display = currentCart.length > 0 ? 'block' : 'none';
    }
}

// Add this to your script.js file
document.addEventListener('DOMContentLoaded', function() {
    const searchInput = document.getElementById('globalSearch');
    
    if (searchInput) {
        searchInput.addEventListener('input', function(e) {
            const searchTerm = e.target.value.toLowerCase();
            const path = window.location.pathname;
            const pageName = path.split("/").pop().replace(".html", "");

            // Only filter if we are on a collection page
            if (collectionData[pageName]) {
                filterAndRender(pageName, searchTerm);
            }
        });
    }
});

function filterAndRender(category, term) {
    const grid = document.getElementById('collectionGrid');
    if (!grid) return;

    const filteredItems = collectionData[category].filter(item => 
        item.title.toLowerCase().includes(term)
    );

    if (filteredItems.length === 0) {
        grid.innerHTML = `<p style="grid-column: 1/-1; text-align: center; padding: 50px;">No matches found for "${term}"</p>`;
        return;
    }

    // Re-use your existing render logic on the filtered list
    grid.innerHTML = filteredItems.map(item => `
        <div class="artwork-card">
            <div class="artwork-img-container" style="height: 250px; overflow: hidden;">
                <img src="${item.img}" alt="${item.title}" style="width:100%; height:100%; object-fit:cover;">
            </div>
            <div class="artwork-info" style="padding: 1.5rem;">
                <h3 style="margin-bottom: 0.5rem;">${item.title}</h3>
                <p style="font-weight: bold; color: #007bff; margin-bottom: 1rem;">KES ${item.price.toLocaleString()}</p>
                <button class="cta-button" onclick="addToCart('${item.id}')" style="width: 100%;">Add to Cart</button>
            </div>
        </div>
    `).join('');
}
