/**
 * RG Furniture | Furniture Shop Interactions
 */

document.addEventListener('DOMContentLoaded', () => {

    // --- 1. Navbar Scroll Effect ---
    const navbar = document.getElementById('navbar');

    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            navbar.classList.add('scrolled');
        } else {
            navbar.classList.remove('scrolled');
        }
    });

    // --- 2. Scroll Animations (Intersection Observer) ---
    const fadeUpElements = document.querySelectorAll('.fade-up-anim');

    const animateOnScroll = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
                observer.unobserve(entry.target); // Run once per element
            }
        });
    }, {
        threshold: 0.1,
        rootMargin: "0px 0px -50px 0px"
    });

    fadeUpElements.forEach(el => animateOnScroll.observe(el));

    // --- 3. Shopping Cart Logic ---
    let cart = [];
    const cartCountElements = document.querySelectorAll('.cart-count');
    const cartTotalItemsElements = document.querySelectorAll('.cart-total-items');
    const cartTotalAmountElement = document.getElementById('cartTotalAmount');
    const cartItemsContainer = document.getElementById('cartItemsContainer');
    const emptyCartMessage = document.getElementById('emptyCartMessage');
    const checkoutBtn = document.getElementById('checkoutBtn');

    // Initialize Toast
    const toastEl = document.getElementById('cartToast');
    const toast = new bootstrap.Toast(toastEl, { delay: 3000 });

    // Add to Cart Functionality
    const addToCartBtns = document.querySelectorAll('.add-to-cart-btn');

    addToCartBtns.forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.preventDefault();

            const product = {
                id: btn.getAttribute('data-id'),
                name: btn.getAttribute('data-name'),
                price: parseFloat(btn.getAttribute('data-price')),
                img: btn.getAttribute('data-img'),
                quantity: 1
            };

            // Check if item exists in cart
            const existingItem = cart.find(item => item.id === product.id);
            if (existingItem) {
                existingItem.quantity += 1;
            } else {
                cart.push(product);
            }

            // Update UI
            updateCartUI();

            // Show Toast Success
            toast.show();

            // Optional: visual feedback on button
            const originalText = btn.innerHTML;
            btn.innerHTML = '<i class="fa-solid fa-check"></i> Added';
            btn.classList.add('btn-success');
            btn.classList.remove('btn-dark');

            setTimeout(() => {
                btn.innerHTML = originalText;
                btn.classList.remove('btn-success');
                btn.classList.add('btn-dark');
            }, 2000);
        });
    });

    // Update Cart Display
    window.updateCartUI = function () {
        // Calculate totals
        const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
        const totalPrice = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);

        // Update badges
        cartCountElements.forEach(el => {
            el.textContent = totalItems;
            // Add pulse animation
            el.classList.remove('pulse');
            void el.offsetWidth; // trigger reflow
            el.classList.add('pulse');
        });

        cartTotalItemsElements.forEach(el => el.textContent = totalItems);
        cartTotalAmountElement.textContent = totalPrice.toFixed(2);

        // Update Container visibility
        if (cart.length === 0) {
            emptyCartMessage.classList.remove('d-none');
            cartItemsContainer.classList.add('d-none');
            checkoutBtn.disabled = true;
        } else {
            emptyCartMessage.classList.add('d-none');
            cartItemsContainer.classList.remove('d-none');
            cartItemsContainer.classList.add('d-flex', 'flex-column', 'gap-3');
            checkoutBtn.disabled = false;

            // Render items
            renderCartItems();
        }
    };

    function renderCartItems() {
        cartItemsContainer.innerHTML = '';

        cart.forEach((item, index) => {
            const itemHTML = `
                <div class="d-flex border rounded p-2 align-items-center bg-white shadow-sm transition-all cart-item-anim">
                    <img src="${item.img}" alt="${item.name}" class="cart-item-img me-3">
                    <div class="flex-grow-1">
                        <h6 class="mb-1 font-serif text-truncate" style="max-width: 150px;">${item.name}</h6>
                        <div class="text-primary fw-bold mb-1">$${item.price.toFixed(2)}</div>
                        <div class="d-flex align-items-center">
                            <button class="btn btn-sm btn-outline-secondary py-0 px-2 update-qty" data-index="${index}" data-change="-1">-</button>
                            <span class="mx-2 small">${item.quantity}</span>
                            <button class="btn btn-sm btn-outline-secondary py-0 px-2 update-qty" data-index="${index}" data-change="1">+</button>
                        </div>
                    </div>
                    <button class="btn btn-link link-danger p-0 ms-2 remove-item" data-index="${index}" title="Remove item">
                        <i class="fa-solid fa-trash-can"></i>
                    </button>
                </div>
            `;
            cartItemsContainer.insertAdjacentHTML('beforeend', itemHTML);
        });

        // Add event listeners to new buttons
        attachCartListeners();
    }

    function attachCartListeners() {
        // Quantity update buttons
        document.querySelectorAll('.update-qty').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const index = parseInt(btn.getAttribute('data-index'));
                const change = parseInt(btn.getAttribute('data-change'));

                if (cart[index].quantity + change > 0) {
                    cart[index].quantity += change;
                } else {
                    cart.splice(index, 1); // Remove if qty goes to 0
                }
                updateCartUI();
            });
        });

        // Remove buttons
        document.querySelectorAll('.remove-item').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const index = parseInt(btn.getAttribute('data-index'));
                cart.splice(index, 1);
                updateCartUI();
            });
        });
    }

    // --- 4. Newsletter Setup ---
    const newsletterForm = document.getElementById('newsletterForm');
    if (newsletterForm) {
        newsletterForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const btn = newsletterForm.querySelector('button');
            const input = newsletterForm.querySelector('input');
            const originalText = btn.textContent;

            btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i>';
            btn.disabled = true;
            input.disabled = true;

            setTimeout(() => {
                btn.innerHTML = '<i class="fa-solid fa-check"></i>';
                btn.classList.add('bg-success', 'border-success');
                input.value = '';

                setTimeout(() => {
                    btn.textContent = originalText;
                    btn.classList.remove('bg-success', 'border-success');
                    btn.disabled = false;
                    input.disabled = false;
                }, 3000);
            }, 1000);
        });
    }

    // Update Year
    const yearSpan = document.getElementById('year');
    if (yearSpan) {
        yearSpan.textContent = new Date().getFullYear();
    }
});