 document.addEventListener('DOMContentLoaded', () => {
            // Mobile menu
            const mobileMenuBtn = document.getElementById('mobile-menu-btn');
            const mobileMenu = document.getElementById('mobile-menu');
            if (mobileMenuBtn && mobileMenu) {
                mobileMenuBtn.addEventListener('click', () => {
                    mobileMenu.classList.toggle('hidden');
                });
            }

            // Cart elements
            const cartBtn = document.getElementById('cart-btn');
            const cartModal = document.getElementById('cart-modal');
            const cartDrawer = document.getElementById('cart-drawer');
            const closeCart = document.getElementById('close-cart');
            const addToCartButtons = document.querySelectorAll('.add-to-cart');
            const cartCount = document.getElementById('cart-count');
            const cartModalCount = document.getElementById('cart-modal-count');
            const cartItems = document.getElementById('cart-items');
            const emptyCartMessage = document.getElementById('empty-cart-message');
            const cartSummary = document.getElementById('cart-summary');
            const cartSubtotal = document.getElementById('cart-subtotal');
            const cartTotal = document.getElementById('cart-total');
            const cartItemsWrapper = document.getElementById('cart-items-wrapper');

            // Create Clear Cart button dynamically and append underneath cart-items
            const clearCartBtn = document.createElement('button');
            clearCartBtn.textContent = 'Clear Cart';
            clearCartBtn.className = 'bg-red-500 text-white px-4 py-2 rounded mt-4 w-full hover:bg-red-600 hidden';
            clearCartBtn.addEventListener('click', () => {
                cart = [];
                updateCart();
            });
            cartItemsWrapper.appendChild(clearCartBtn);

            // Cart state persisted in localStorage
            let cart = JSON.parse(localStorage.getItem('cartData') || '[]');

            // Open cart drawer
            if (cartBtn) {
                cartBtn.addEventListener('click', () => {
                    cartModal.classList.remove('hidden');
                    // small timeout to allow the modal to be visible before removing translate to animate
                    setTimeout(() => cartDrawer.classList.remove('translate-x-full'), 10);
                });
            }

            // Close cart drawer
            if (closeCart) {
                closeCart.addEventListener('click', () => {
                    cartDrawer.classList.add('translate-x-full');
                    // hide overlay after transition
                    setTimeout(() => cartModal.classList.add('hidden'), 300);
                });
            }

            // Click outside to close
            cartModal.addEventListener('click', (e) => {
                if (e.target === cartModal) {
                    closeCart.click();
                }
            });

            // Add to cart buttons
            addToCartButtons.forEach(button => {
                button.addEventListener('click', function () {
                    const id = this.getAttribute('data-id');
                    const title = this.getAttribute('data-title');
                    const price = parseFloat(this.getAttribute('data-price')) || 0;

                    const existingItem = cart.find(item => item.id === id);
                    if (existingItem) {
                        existingItem.qty += 1;
                    } else {
                        cart.push({ id, title, price, qty: 1 });
                    }

                    updateCart();
                });
            });

            // Update cart UI & localStorage
            function updateCart() {
                // Save
                localStorage.setItem('cartData', JSON.stringify(cart));

                // Counts
                const totalItems = cart.reduce((sum, item) => sum + item.qty, 0);
                cartCount.textContent = totalItems;
                cartModalCount.textContent = totalItems;

                // Items
                cartItems.innerHTML = '';
                if (cart.length === 0) {
                    emptyCartMessage.classList.remove('hidden');
                    cartSummary.classList.add('hidden');
                    clearCartBtn.classList.add('hidden');
                } else {
                    emptyCartMessage.classList.add('hidden');
                    cartSummary.classList.remove('hidden');
                    clearCartBtn.classList.remove('hidden');

                    cart.forEach(item => {
                        const itemDiv = document.createElement('div');
                        itemDiv.className = 'cart-item flex justify-between items-center py-4';

                        itemDiv.innerHTML = `
                            <div>
                                <h4 class="font-medium">${escapeHtml(item.title)}</h4>
                                <p class="text-gray-500 text-sm">$${item.price.toFixed(2)} x ${item.qty}</p>
                            </div>
                            <div class="flex items-center space-x-2">
                                <button class="px-2 py-1 bg-gray-200 rounded decrease" data-id="${item.id}">-</button>
                                <button class="px-2 py-1 bg-gray-200 rounded increase" data-id="${item.id}">+</button>
                                <button class="text-red-500 remove" data-id="${item.id}" aria-label="Remove item"><i class="fas fa-trash"></i></button>
                            </div>
                        `;
                        cartItems.appendChild(itemDiv);
                    });
                }

                // Totals
                const subtotal = cart.reduce((sum, item) => sum + item.price * item.qty, 0);
                cartSubtotal.textContent = `$${subtotal.toFixed(2)}`;
                cartTotal.textContent = `$${subtotal.toFixed(2)}`;

                // Attach item events
                attachCartItemEvents();
            }

            // Attach increase/decrease/remove handlers
            function attachCartItemEvents() {
                document.querySelectorAll('.increase').forEach(btn => {
                    btn.onclick = function () {
                        const id = this.getAttribute('data-id');
                        const item = cart.find(i => i.id === id);
                        if (item) {
                            item.qty += 1;
                            updateCart();
                        }
                    };
                });

                document.querySelectorAll('.decrease').forEach(btn => {
                    btn.onclick = function () {
                        const id = this.getAttribute('data-id');
                        const item = cart.find(i => i.id === id);
                        if (!item) return;
                        if (item.qty > 1) {
                            item.qty -= 1;
                        } else {
                            cart = cart.filter(i => i.id !== id);
                        }
                        updateCart();
                    };
                });

                document.querySelectorAll('.remove').forEach(btn => {
                    btn.onclick = function () {
                        const id = this.getAttribute('data-id');
                        cart = cart.filter(i => i.id !== id);
                        updateCart();
                    };
                });
            }

            // Load initial cart
            updateCart();

            // Basic helper to avoid injection in titles (good practice)
            function escapeHtml(unsafe) {
                return unsafe
                    .replace(/&/g, "&amp;")
                    .replace(/</g, "&lt;")
                    .replace(/>/g, "&gt;")
                    .replace(/"/g, "&quot;")
                    .replace(/'/g, "&#039;");
            }
        });