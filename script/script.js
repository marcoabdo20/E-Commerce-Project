 // Products data
        const products = {
            watches: [
                { id: 1, name: 'Rolex Daytona', price: '45,000', icon: 'clock' },
                { id: 2, name: 'Omega Speedmaster', price: '28,000', icon: 'clock' },
                { id: 3, name: 'Breitling Navitimer', price: '35,000', icon: 'clock' },
                { id: 4, name: 'TAG Heuer Carrera', price: '22,000', icon: 'clock' }
            ],
            jewelry: [
                { id: 5, name: 'Classic Diamond Ring', price: '15,000', icon: 'ring' },
                { id: 6, name: 'Natural Pearl Necklace', price: '8,500', icon: 'gem' },
                { id: 7, name: '18k Gold Bracelet', price: '12,000', icon: 'gem' },
                { id: 8, name: 'Diamond Earrings', price: '18,500', icon: 'gem' }
            ]
        };

        let cart = [];
        let wishlist = [];
        let currentProducts = [...products.watches, ...products.jewelry];

        // Initialize the application
        document.addEventListener('DOMContentLoaded', function() {
            loadProducts();
            initializeAnimations();
            initializeScrollEffects();
            loadCartFromStorage();
            loadWishlistFromStorage();
        });

        // Load products into the grid
        function loadProducts(productList = currentProducts) {
            const grid = document.getElementById('productGrid');
            grid.innerHTML = '';

            productList.forEach(product => {
                const productCard = document.createElement('div');
                productCard.className = 'product-card fade-in';
                productCard.innerHTML = `
                    <div class="product-image">
                        <i class="fas fa-${product.icon}"></i>
                    </div>
                    <h3 class="product-name">${product.name}</h3>
                    <p class="product-price">${product.price}</p>
                    <div style="display: flex; gap: 10px; width: 100%;">
                        <button class="add-to-cart" onclick="addToCart(${product.id})" style="flex: 1;">
                            <i class="fas fa-shopping-bag"></i> Add to Cart
                        </button>
                        <button class="add-to-cart" onclick="toggleWishlistItem(${product.id})" style="width: auto; padding: 12px; background: transparent; border: 2px solid #d4af37; color: #d4af37;">
                            <i class="fas fa-heart ${isInWishlist(product.id) ? 'text-red' : ''}"></i>
                        </button>
                    </div>
                `;
                grid.appendChild(productCard);
            });
            
            // Trigger animation for new products
            setTimeout(() => {
                initializeAnimations();
            }, 100);
        }

        // Show watches category
        function showWatches() {
            currentProducts = products.watches;
            loadProducts(products.watches);
            scrollToSection('featured');
        }

        // Show jewelry category
        function showJewelry() {
            currentProducts = products.jewelry;
            loadProducts(products.jewelry);
            scrollToSection('featured');
        }

        // Add item to cart
        function addToCart(productId) {
            const product = [...products.watches, ...products.jewelry].find(p => p.id === productId);
            if (product) {
                const existingItem = cart.find(item => item.id === productId);
                if (existingItem) {
                    existingItem.quantity += 1;
                } else {
                    cart.push({ ...product, quantity: 1 });
                }
                updateCartUI();
                saveCartToStorage();
                showNotification(`${product.name} added to cart!`, 'success');
            }
        }

        // Update cart UI
        function updateCartUI() {
            const cartItems = document.getElementById('cartItems');
            const cartTotal = document.getElementById('cartTotal');
            const cartCount = document.getElementById('cart-count');

            if (cart.length === 0) {
                cartItems.innerHTML = '<p style="text-align: center; color: #888; margin-top: 50px;">Cart is empty</p>';
                cartTotal.textContent = '$0';
                cartCount.style.display = 'none';
                return;
            }

            cartItems.innerHTML = '';
            let total = 0;

            cart.forEach(item => {
                const price = parseInt(item.price.replace(',', ''));
                total += price * item.quantity;

                const cartItem = document.createElement('div');
                cartItem.className = 'cart-item';
                cartItem.innerHTML = `
                    <div style="flex: 1;">
                        <h4>${item.name}</h4>
                        <p>${item.price} × ${item.quantity}</p>
                        <div style="display: flex; gap: 10px; margin-top: 10px;">
                            <button onclick="updateQuantity(${item.id}, -1)" style="background: #d4af37; border: none; color: #000; width: 25px; height: 25px; border-radius: 50%; cursor: pointer;">-</button>
                            <span style="color: #d4af37; font-weight: bold;">${item.quantity}</span>
                            <button onclick="updateQuantity(${item.id}, 1)" style="background: #d4af37; border: none; color: #000; width: 25px; height: 25px; border-radius: 50%; cursor: pointer;">+</button>
                        </div>
                    </div>
                    <button onclick="removeFromCart(${item.id})" style="background: none; border: none; color: #d4af37; cursor: pointer; font-size: 1.2rem;">
                        <i class="fas fa-trash"></i>
                    </button>
                `;
                cartItems.appendChild(cartItem);
            });

            cartTotal.textContent = ' + total.toLocaleString()';
            cartCount.textContent = cart.reduce((sum, item) => sum + item.quantity, 0);
            cartCount.style.display = 'inline-block';
        }

        // Update item quantity
        function updateQuantity(productId, change) {
            const item = cart.find(item => item.id === productId);
            if (item) {
                item.quantity += change;
                if (item.quantity <= 0) {
                    removeFromCart(productId);
                } else {
                    updateCartUI();
                    saveCartToStorage();
                }
            }
        }

        // Remove item from cart
        function removeFromCart(productId) {
            const item = cart.find(item => item.id === productId);
            cart = cart.filter(item => item.id !== productId);
            updateCartUI();
            saveCartToStorage();
            if (item) {
                showNotification(`${item.name} removed from cart`, 'info');
            }
        }

        // Toggle cart sidebar
        function toggleCart() {
            const cartSidebar = document.getElementById('cartSidebar');
            cartSidebar.classList.toggle('open');
        }

        // Toggle search modal
        function toggleSearch() {
            const searchModal = document.getElementById('searchModal');
            const searchInput = document.getElementById('searchInput');
            searchModal.classList.toggle('active');
            
            if (searchModal.classList.contains('active')) {
                setTimeout(() => searchInput.focus(), 300);
            }
        }

        // Toggle wishlist modal
        function toggleWishlist() {
            const wishlistModal = document.getElementById('wishlistModal');
            wishlistModal.classList.toggle('active');
            updateWishlistUI();
        }

        // Toggle wishlist item
        function toggleWishlistItem(productId) {
            const product = [...products.watches, ...products.jewelry].find(p => p.id === productId);
            if (!product) return;

            const existingIndex = wishlist.findIndex(item => item.id === productId);
            if (existingIndex > -1) {
                wishlist.splice(existingIndex, 1);
                showNotification(`${product.name} removed from wishlist`, 'info');
            } else {
                wishlist.push(product);
                showNotification(`${product.name} added to wishlist!`, 'success');
            }
            
            updateWishlistUI();
            saveWishlistToStorage();
            loadProducts(currentProducts); // Refresh to update heart icons
        }

        // Check if item is in wishlist
        function isInWishlist(productId) {
            return wishlist.some(item => item.id === productId);
        }

        // Update wishlist UI
        function updateWishlistUI() {
            const wishlistItems = document.getElementById('wishlistItems');
            const wishlistCount = document.getElementById('wishlist-count');

            if (wishlist.length === 0) {
                wishlistItems.innerHTML = '<p style="text-align: center; color: #888; margin-top: 50px;">Your wishlist is empty</p>';
                wishlistCount.style.display = 'none';
                return;
            }

            wishlistItems.innerHTML = '';
            wishlist.forEach(item => {
                const wishlistItem = document.createElement('div');
                wishlistItem.className = 'cart-item';
                wishlistItem.innerHTML = `
                    <div style="flex: 1;">
                        <h4>${item.name}</h4>
                        <p>${item.price}</p>
                        <button onclick="addToCart(${item.id})" style="background: #d4af37; border: none; color: #000; padding: 5px 10px; border-radius: 15px; cursor: pointer; margin-top: 10px;">
                            <i class="fas fa-shopping-bag"></i> Add to Cart
                        </button>
                    </div>
                    <button onclick="toggleWishlistItem(${item.id})" style="background: none; border: none; color: #d4af37; cursor: pointer; font-size: 1.2rem;">
                        <i class="fas fa-heart"></i>
                    </button>
                `;
                wishlistItems.appendChild(wishlistItem);
            });

            wishlistCount.textContent = wishlist.length;
            wishlistCount.style.display = 'inline-block';
        }

        // Toggle user profile modal
        function toggleUserProfile() {
            const userModal = document.getElementById('userModal');
            userModal.classList.toggle('active');
        }

        // Mobile navigation functions
        function toggleMobileNav() {
            const mobileNav = document.getElementById('mobileNav');
            const toggle = document.querySelector('.mobile-menu-toggle');
            mobileNav.classList.toggle('open');
            toggle.classList.toggle('active');
        }

        function closeMobileNav() {
            const mobileNav = document.getElementById('mobileNav');
            const toggle = document.querySelector('.mobile-menu-toggle');
            mobileNav.classList.remove('open');
            toggle.classList.remove('active');
        }

        // Scroll 
        function scrollToSection(sectionId) {
            const element = document.getElementById(sectionId);
            if (element) {
                element.scrollIntoView({ 
                    behavior: 'smooth',
                    block: 'start' 
                });
            }
        }

        function scrollToTop() {
            window.scrollTo({
                top: 0,
                behavior: 'smooth'
            });
        }

        // Social media functions
        function openSocialLink(platform) {
            const links = {
                facebook: 'https://facebook.com/luxtime',
                instagram: 'https://instagram.com/luxtime',
                twitter: 'https://twitter.com/luxtime',
                whatsapp: 'https://wa.me/1234567890'
            };
            
            if (links[platform]) {
                window.open(links[platform], '_blank');
            }
        }

        // Checkout function
        function checkout() {
            if (cart.length === 0) {
                showNotification('Your cart is empty!', 'error');
                return;
            }
            showNotification('Checkout feature coming soon!', 'info');
        }

        // Notification system
        function showNotification(message, type = 'success') {
            const notification = document.getElementById('notification');
            const notificationText = document.getElementById('notificationText');
            const notificationIcon = document.querySelector('.notification-icon');
            
            // Set message and icon based on type
            notificationText.textContent = message;
            
            switch(type) {
                case 'success':
                    notificationIcon.className = 'notification-icon fas fa-check-circle';
                    notification.style.borderLeftColor = '#28a745';
                    break;
                case 'error':
                    notificationIcon.className = 'notification-icon fas fa-exclamation-circle';
                    notification.style.borderLeftColor = '#dc3545';
                    break;
                case 'info':
                    notificationIcon.className = 'notification-icon fas fa-info-circle';
                    notification.style.borderLeftColor = '#17a2b8';
                    break;
                default:
                    notificationIcon.className = 'notification-icon fas fa-bell';
                    notification.style.borderLeftColor = '#d4af37';
            }
            
            // Show notification
            notification.classList.add('show');
            
            // Hide after 3 seconds
            setTimeout(() => {
                notification.classList.remove('show');
            }, 3000);
        }

        // Search functionality
        document.getElementById('searchInput').addEventListener('input', function(e) {
            const searchTerm = e.target.value.toLowerCase();
            if (searchTerm.length > 0) {
                const filteredProducts = [...products.watches, ...products.jewelry].filter(product => 
                    product.name.toLowerCase().includes(searchTerm)
                );
                loadProducts(filteredProducts);
                scrollToSection('featured');
            } else {
                loadProducts(currentProducts);
            }
        });

        // Close modals when clicking outside
        document.addEventListener('click', function(event) {
            const cartSidebar = document.getElementById('cartSidebar');
            const cartIcon = document.querySelector('.fa-shopping-bag');
            const searchModal = document.getElementById('searchModal');
            const wishlistModal = document.getElementById('wishlistModal');
            const userModal = document.getElementById('userModal');
            const mobileNav = document.getElementById('mobileNav');
            
            // Close cart
            if (!cartSidebar.contains(event.target) && !cartIcon.contains(event.target)) {
                cartSidebar.classList.remove('open');
            }
            
            // Close search modal
            if (searchModal.classList.contains('active') && 
                !searchModal.querySelector('.search-container').contains(event.target) && 
                !event.target.closest('.fa-search')) {
                searchModal.classList.remove('active');
            }
            
            // Close wishlist modal
            if (wishlistModal.classList.contains('active') && 
                !wishlistModal.querySelector('.wishlist-content').contains(event.target) && 
                !event.target.closest('.fa-heart')) {
                wishlistModal.classList.remove('active');
            }
            
            // Close user modal
            if (userModal.classList.contains('active') && 
                !userModal.querySelector('.user-content').contains(event.target) && 
                !event.target.closest('.fa-user')) {
                userModal.classList.remove('active');
            }
            
            // Close mobile nav
            if (mobileNav.classList.contains('open') && 
                !mobileNav.contains(event.target) && 
                !event.target.closest('.mobile-menu-toggle')) {
                closeMobileNav();
            }
        });

        // Keyboard navigation
        document.addEventListener('keydown', function(e) {
            // Close modals with Escape key
            if (e.key === 'Escape') {
                document.getElementById('cartSidebar').classList.remove('open');
                document.getElementById('searchModal').classList.remove('active');
                document.getElementById('wishlistModal').classList.remove('active');
                document.getElementById('userModal').classList.remove('active');
                closeMobileNav();
            }
            
            // Open search with Ctrl+K or Cmd+K
            if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
                e.preventDefault();
                toggleSearch();
            }
        });

        // Smooth scrolling for navigation links
        document.querySelectorAll('a[href^="#"]').forEach(anchor => {
            anchor.addEventListener('click', function (e) {
                e.preventDefault();
                const target = document.querySelector(this.getAttribute('href'));
                if (target) {
                    target.scrollIntoView({
                        behavior: 'smooth',
                        block: 'start'
                    });
                }
            });
        });

        // Scroll effects
        function initializeScrollEffects() {
            const scrollTop = document.getElementById('scrollTop');
            
            window.addEventListener('scroll', function() {
                // Show/hide scroll to top button
                if (window.pageYOffset > 300) {
                    scrollTop.classList.add('visible');
                } else {
                    scrollTop.classList.remove('visible');
                }
                
                // Header background on scroll
                const header = document.querySelector('.header');
                if (window.pageYOffset > 50) {
                    header.style.background = 'rgba(0, 0, 0, 0.98)';
                    header.style.boxShadow = '0 2px 20px rgba(0, 0, 0, 0.5)';
                } else {
                    header.style.background = 'rgba(0, 0, 0, 0.95)';
                    header.style.boxShadow = 'none';
                }
            });
        }

        // Initialize animations
        function initializeAnimations() {
            const animateElements = document.querySelectorAll('.fade-in, .slide-left, .slide-right');
            
            const observer = new IntersectionObserver((entries) => {
                entries.forEach(entry => {
                    if (entry.isIntersecting) {
                        entry.target.classList.add('visible');
                    }
                });
            }, {
                threshold: 0.1,
                rootMargin: '0px 0px -50px 0px'
            });
            
            animateElements.forEach(element => {
                observer.observe(element);
            });
        }

        // Local storage functions
        function saveCartToStorage() {
            localStorage.setItem('luxtime_cart', JSON.stringify(cart));
        }

        function loadCartFromStorage() {
            const savedCart = localStorage.getItem('luxtime_cart');
            if (savedCart) {
                cart = JSON.parse(savedCart);
                updateCartUI();
            }
        }

        function saveWishlistToStorage() {
            localStorage.setItem('luxtime_wishlist', JSON.stringify(wishlist));
        }

        function loadWishlistFromStorage() {
            const savedWishlist = localStorage.getItem('luxtime_wishlist');
            if (savedWishlist) {
                wishlist = JSON.parse(savedWishlist);
                updateWishlistUI();
            }
        }

        // Add count badge styles
        const style = document.createElement('style');
        style.textContent = `
            .count-badge {
                position: absolute;
                top: -8px;
                right: -8px;
                background: linear-gradient(45deg, #dc3545, #ff6b7a);
                color: white;
                border-radius: 50%;
                width: 20px;
                height: 20px;
                font-size: 0.7rem;
                display: none;
                align-items: center;
                justify-content: center;
                font-weight: bold;
                animation: pulse 2s infinite;
            }
            
            @keyframes pulse {
                0% { transform: scale(1); }
                50% { transform: scale(1.1); }
                100% { transform: scale(1); }
            }
            
            .nav-icons i {
                position: relative;
            }
            
            .text-red {
                color: #dc3545 !important;
            }
            
            /* Mobile responsive adjustments */
            @media (max-width: 480px) {
                .count-badge {
                    width: 16px;
                    height: 16px;
                    font-size: 0.6rem;
                    top: -6px;
                    right: -6px;
                }
            }
            
            /* Loading states */
            .loading-state {
                opacity: 0.6;
                pointer-events: none;
            }
            
            .loading-spinner {
                display: inline-block;
                width: 16px;
                height: 16px;
                border: 2px solid rgba(212, 175, 55, 0.3);
                border-radius: 50%;
                border-top-color: #d4af37;
                animation: spin 1s ease-in-out infinite;
                margin-right: 8px;
            }
            
            /* Custom focus styles */
            .nav-icons i:focus,
            .mobile-menu-toggle:focus {
                outline: 2px solid #d4af37;
                outline-offset: 2px;
                border-radius: 4px;
            }
            
            /* Smooth transitions for all interactive elements */
            button, .nav-icons i, .social-icons i, .category-card, .product-card {
                transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
            }
            
            /* Enhanced hover effects */
            .category-card:hover .category-icon i,
            .product-card:hover .product-image i {
                transform: scale(1.1) rotate(5deg);
            }
            
            /* Improved mobile touch targets */
            @media (max-width: 768px) {
                button, .nav-icons i, .social-icons i {
                    min-height: 44px;
                    min-width: 44px;
                }
            }
        `;
        document.head.appendChild(style);

        // Performance optimization: Debounce scroll events
        function debounce(func, wait) {
            let timeout;
            return function executedFunction(...args) {
                const later = () => {
                    clearTimeout(timeout);
                    func(...args);
                };
                clearTimeout(timeout);
                timeout = setTimeout(later, wait);
            };
        }

        // Apply debounced scroll handler
        window.addEventListener('scroll', debounce(function() {
            const scrollTop = document.getElementById('scrollTop');
            const header = document.querySelector('.header');
            
            if (window.pageYOffset > 300) {
                scrollTop.classList.add('visible');
            } else {
                scrollTop.classList.remove('visible');
            }
            
            if (window.pageYOffset > 50) {
                header.style.background = 'rgba(0, 0, 0, 0.98)';
                header.style.boxShadow = '0 2px 20px rgba(0, 0, 0, 0.5)';
            } else {
                header.style.background = 'rgba(0, 0, 0, 0.95)';
                header.style.boxShadow = 'none';
            }
        }, 16));

        // Add touch gestures for mobile
        let touchStartX = 0;
        let touchEndX = 0;

        document.addEventListener('touchstart', function(e) {
            touchStartX = e.changedTouches[0].screenX;
        });

        document.addEventListener('touchend', function(e) {
            touchEndX = e.changedTouches[0].screenX;
            handleSwipe();
        });

        function handleSwipe() {
            const swipeThreshold = 50;
            const cartSidebar = document.getElementById('cartSidebar');
            const mobileNav = document.getElementById('mobileNav');
            
            if (touchEndX < touchStartX - swipeThreshold) {
                // Swipe left - close sidebars
                cartSidebar.classList.remove('open');
                closeMobileNav();
            }
            
            if (touchEndX > touchStartX + swipeThreshold) {
                // Swipe right - could open menu (optional)
                // toggleMobileNav();
            }
        }

        // Add error handling for images
        function handleImageError(img) {
            img.style.display = 'none';
            img.parentElement.innerHTML = '<div style="width: 100%; height: 300px; background: linear-gradient(45deg, #d4af37, #f4e99b); border-radius: 20px; display: flex; align-items: center; justify-content: center; color: #000; font-size: 4rem;"><i class="fas fa-image"></i></div>';
        }

        // Welcome message for first-time visitors
        function showWelcomeMessage() {
            const hasVisited = localStorage.getItem('luxtime_visited');
            if (!hasVisited) {
                setTimeout(() => {
                    showNotification('Welcome to LuxTime! Discover luxury watches and jewelry.', 'info');
                    localStorage.setItem('luxtime_visited', 'true');
                }, 2000);
            }
        }

        // Initialize welcome message
        showWelcomeMessage();

        // Add some sample data to wishlist and cart for demonstration
        setTimeout(() => {
            if (cart.length === 0 && wishlist.length === 0) {
                // Add a sample item to show functionality
                // This is just for demonstration - remove in production
            }
        }, 1000);