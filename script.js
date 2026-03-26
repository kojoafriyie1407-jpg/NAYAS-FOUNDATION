document.addEventListener('DOMContentLoaded', function() {
    const navLinks = document.querySelectorAll('.nav-link');
    const tabContents = document.querySelectorAll('.tab-content');
    const hamburger = document.querySelector('.hamburger');
    const navList = document.querySelector('.nav-list');
    const filterBtns = document.querySelectorAll('.filter-btn');
    const galleryItems = document.querySelectorAll('.gallery-item');
    const lightbox = document.getElementById('lightbox');
    const lightboxImage = document.getElementById('lightboxImage');
    const lightboxClose = document.querySelector('.lightbox-close');
    const applicationForm = document.getElementById('applicationForm');
    const formMessage = document.getElementById('formMessage');
    const copyBtns = document.querySelectorAll('.copy-btn');
    const amountBtns = document.querySelectorAll('.amount-btn');
    const donateBtn = document.getElementById('donateBtn');
    const header = document.querySelector('.header');

    let selectedAmount = 0;

    function switchTab(tabId) {
        navLinks.forEach(link => {
            link.classList.remove('active');
            if (link.getAttribute('data-tab') === tabId) {
                link.classList.add('active');
            }
        });

        tabContents.forEach(content => {
            content.classList.remove('active');
            if (content.id === tabId) {
                content.classList.add('active');
            }
        });

        navList.classList.remove('active');
        document.getElementById(tabId).scrollIntoView({ behavior: 'smooth' });
    }

    navLinks.forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            switchTab(this.getAttribute('data-tab'));
        });
    });

    document.querySelectorAll('[data-tab]').forEach(el => {
        el.addEventListener('click', function(e) {
            const tabId = this.getAttribute('data-tab');
            if (tabId) {
                e.preventDefault();
                switchTab(tabId);
            }
        });
    });

    hamburger.addEventListener('click', function() {
        this.classList.toggle('active');
        navList.classList.toggle('active');
    });

    filterBtns.forEach(btn => {
        btn.addEventListener('click', function() {
            const filter = this.getAttribute('data-filter');
            filterBtns.forEach(b => b.classList.remove('active'));
            this.classList.add('active');
            galleryItems.forEach(item => {
                const category = item.getAttribute('data-category');
                item.classList.toggle('hidden', filter !== 'all' && category !== filter);
            });
        });
    });

    document.querySelectorAll('.lightbox-btn').forEach(btn => {
        btn.addEventListener('click', function() {
            const img = this.closest('.gallery-image').querySelector('img');
            lightboxImage.src = img.src.replace('w=600', 'w=1200');
            lightbox.classList.add('active');
        });
    });

    lightboxClose.addEventListener('click', () => lightbox.classList.remove('active'));
    lightbox.addEventListener('click', (e) => {
        if (e.target === lightbox) lightbox.classList.remove('active');
    });

    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') lightbox.classList.remove('active');
    });

    function animateStats() {
        document.querySelectorAll('.stat-number').forEach(stat => {
            const target = parseInt(stat.getAttribute('data-count'));
            const duration = 2500;
            const start = performance.now();
            
            function update(currentTime) {
                const elapsed = currentTime - start;
                const progress = Math.min(elapsed / duration, 1);
                const eased = 1 - Math.pow(1 - progress, 3);
                stat.textContent = Math.floor(target * eased).toLocaleString();
                if (progress < 1) requestAnimationFrame(update);
            }
            requestAnimationFrame(update);
        });
    }

    const statsObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                animateStats();
                statsObserver.disconnect();
            }
        });
    }, { threshold: 0.5 });

    const statsSection = document.querySelector('.stats');
    if (statsSection) statsObserver.observe(statsSection);

    copyBtns.forEach(btn => {
        btn.addEventListener('click', function() {
            const text = this.getAttribute('data-copy');
            navigator.clipboard.writeText(text).then(() => {
                showToast('Copied to clipboard!', 'success');
                this.textContent = 'Copied!';
                setTimeout(() => {
                    this.textContent = this.getAttribute('data-original-text') || 'Copy Number';
                }, 2000);
            });
        });
    });

    amountBtns.forEach(btn => {
        btn.addEventListener('click', function() {
            amountBtns.forEach(b => b.classList.remove('active'));
            this.classList.add('active');
            selectedAmount = parseInt(this.getAttribute('data-amount'));
        });
    });

    if (donateBtn) {
        donateBtn.addEventListener('click', async function() {
            const phone = document.getElementById('donorPhone')?.value;
            const name = document.getElementById('donorName')?.value || 'Anonymous';
            const email = document.getElementById('donorEmail')?.value;
            
            if (!phone) {
                showToast('Please enter your phone number', 'error');
                return;
            }

            if (selectedAmount <= 0) {
                showToast('Please select or enter an amount', 'error');
                return;
            }

            const btn = this;
            const originalText = btn.innerHTML;
            btn.innerHTML = '<span class="spinner"></span> Processing...';
            btn.disabled = true;

            try {
                const response = await fetch('momo-api.php?action=initiate', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        amount: selectedAmount,
                        phone: phone,
                        name: name,
                        email: email
                    })
                });

                const result = await response.json();

                if (result.success) {
                    showToast(result.message, 'success');
                    document.getElementById('paymentInstructions').innerHTML = `
                        <div class="payment-success">
                            <div class="success-icon">✓</div>
                            <h4>Payment Initiated</h4>
                            <p>Transaction ID: <code>${result.transaction_id}</code></p>
                            <p>Amount: $${result.amount}</p>
                            <p class="instruction">${result.instructions}</p>
                            <button class="btn btn-primary" onclick="checkStatus('${result.transaction_id}')">
                                I've Paid - Check Status
                            </button>
                        </div>
                    `;
                } else {
                    showToast(result.message || 'Payment failed', 'error');
                }
            } catch (error) {
                showToast('Connection error. Please try again.', 'error');
            } finally {
                btn.innerHTML = originalText;
                btn.disabled = false;
            }
        });
    }

    window.checkStatus = async function(transactionId) {
        try {
            const response = await fetch(`momo-api.php?action=status&transaction_id=${transactionId}`);
            const result = await response.json();
            
            if (result.success && result.status === 'completed') {
                showToast('Payment confirmed! Thank you for your donation!', 'success');
            } else {
                showToast('Payment not yet received. Please check again shortly.', 'error');
            }
        } catch (error) {
            showToast('Error checking payment status', 'error');
        }
    };

    if (applicationForm) {
        applicationForm.addEventListener('submit', async function(e) {
            e.preventDefault();

            const submitBtn = this.querySelector('button[type="submit"]');
            const originalText = submitBtn.innerHTML;
            submitBtn.innerHTML = '<span class="spinner"></span> Submitting...';
            submitBtn.disabled = true;

            const formData = new FormData(this);

            try {
                const response = await fetch('submit_application.php', {
                    method: 'POST',
                    body: formData
                });

                const result = await response.json();

                formMessage.textContent = result.message;
                formMessage.className = 'form-message ' + (result.success ? 'success' : 'error');
                formMessage.style.display = 'block';

                if (result.success) {
                    applicationForm.reset();
                    showToast('Application submitted successfully!', 'success');
                }
            } catch (error) {
                formMessage.textContent = 'An error occurred. Please try again.';
                formMessage.className = 'form-message error';
                formMessage.style.display = 'block';
            } finally {
                submitBtn.innerHTML = originalText;
                submitBtn.disabled = false;
            }
        });
    }

    function showToast(message, type = 'success') {
        const existingToast = document.querySelector('.toast');
        if (existingToast) existingToast.remove();

        const toast = document.createElement('div');
        toast.className = `toast ${type}`;
        toast.innerHTML = `
            <span>${type === 'success' ? '✓' : '✕'}</span>
            <span>${message}</span>
        `;
        document.body.appendChild(toast);

        requestAnimationFrame(() => toast.classList.add('show'));

        setTimeout(() => {
            toast.classList.remove('show');
            setTimeout(() => toast.remove(), 400);
        }, 4000);
    }

    window.addEventListener('scroll', () => {
        header.classList.toggle('scrolled', window.scrollY > 50);
    });

    const smoothScrollLinks = document.querySelectorAll('a[href^="#"]');
    smoothScrollLinks.forEach(anchor => {
        anchor.addEventListener('click', function(e) {
            const href = this.getAttribute('href');
            if (href !== '#') {
                e.preventDefault();
                const target = document.querySelector(href);
                if (target) target.scrollIntoView({ behavior: 'smooth' });
            }
        });
    });

    const observerOptions = { root: null, rootMargin: '0px', threshold: 0.1 };
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
            }
        });
    }, observerOptions);

    document.querySelectorAll('.mission-card, .gallery-item, .donation-card').forEach(el => {
        observer.observe(el);
    });
});
