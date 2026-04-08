document.addEventListener('DOMContentLoaded', () => {
    // Mobile Navigation Toggle
    const menuToggle = document.querySelector('.menu-toggle');
    const navLinks = document.querySelector('.nav-links');

    if (menuToggle) {
        menuToggle.addEventListener('click', () => {
            navLinks.classList.toggle('active');
        });
    }

    // Star Field Animation
    const starField = document.getElementById('starField');
    if (starField) {
        const starCount = 100;
        for (let i = 0; i < starCount; i++) {
            const star = document.createElement('div');
            star.classList.add('star');

            // Random position
            const x = Math.random() * 100;
            const y = Math.random() * 100;
            const size = Math.random() * 2 + 1; // 1px to 3px
            const duration = Math.random() * 20 + 10; // 10s to 30s
            const delay = Math.random() * -30; // Negative delay to start mid-animation

            star.style.left = `${x}%`;
            star.style.top = `${y}%`;
            star.style.width = `${size}px`;
            star.style.height = `${size}px`;
            star.style.animationDuration = `${duration}s`;
            star.style.animationDelay = `${delay}s`;

            starField.appendChild(star);
        }
    }

    // Smooth Scroll for Anchor Links
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();

            if (navLinks.classList.contains('active')) {
                navLinks.classList.remove('active'); // Close menu on click
            }

            const targetSection = document.querySelector(this.getAttribute('href'));
            if (targetSection) {
                targetSection.scrollIntoView({
                    behavior: 'smooth'
                });
            } else if (this.getAttribute('href') === '#') {
                window.scrollTo({
                    top: 0,
                    behavior: 'smooth'
                });
            }
        });
    });

    // Navbar Scroll Effect
    const navbar = document.querySelector('.navbar');
    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            navbar.classList.add('scrolled');
        } else {
            navbar.classList.remove('scrolled');
        }
    });

    // Reveal on Scroll
    const observerOptions = {
        threshold: 0.1
    };

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
            }
        });
    }, observerOptions);

    document.querySelectorAll('.section').forEach(section => {
        section.classList.add('fade-in-section'); // Add CSS class for transition
        observer.observe(section);
    });

    // Beehiiv Newsletter Logic
    const BEEHIIV_URL = 'https://magic.beehiiv.com/v1/855e695e-34f0-4db9-9152-e144e951b54d';

    // Silently subscribes an email to Beehiiv in the background (no new tab)
    function subscribeToBeehiivSilent(email) {
        const url = BEEHIIV_URL + '?email=' + encodeURIComponent(email);
        // Use no-cors fetch so the request fires silently without CORS errors
        fetch(url, { method: 'GET', mode: 'no-cors' }).catch(() => { });
        localStorage.setItem('newsletterSubscribed', 'true');
    }

    // Opens Beehiiv in a new tab (used for the standalone newsletter form)
    function subscribeToBeehiiv(email) {
        const url = BEEHIIV_URL + '?email=' + encodeURIComponent(email);
        window.open(url, '_blank');
        localStorage.setItem('newsletterSubscribed', 'true');
    }

    // Inline newsletter form (Resources section)
    const inlineForm = document.getElementById('inlineNewsletterForm');
    if (inlineForm) {
        inlineForm.addEventListener('submit', function (e) {
            e.preventDefault();
            const email = document.getElementById('inlineNewsletterEmail').value;
            if (email) subscribeToBeehiiv(email);
        });
    }

    // Lead Magnet Forms — subscribe to Beehiiv silently then redirect to document
    const leadMagnets = [
        { formId: 'form-audit', redirect: 'resource-audit.html' },
        { formId: 'form-narrative', redirect: 'resource-narrative.html' },
        { formId: 'form-calculator', redirect: 'resource-calculator.html' }
    ];

    leadMagnets.forEach(({ formId, redirect }) => {
        const form = document.getElementById(formId);
        if (!form) return;

        form.addEventListener('submit', function (e) {
            e.preventDefault();

            // Find the email input inside this specific form
            const emailInput = form.querySelector('input[type="email"]');
            const email = emailInput ? emailInput.value.trim() : '';

            if (!email) {
                emailInput && emailInput.focus();
                return;
            }

            // Subscribe to Beehiiv silently in the background
            subscribeToBeehiivSilent(email);

            // Redirect to the document page
            window.location.href = redirect;
        });
    });

    // Talent Pool form on roles.html — subscribe to Beehiiv silently then let Formspree handle the rest
    const talentPoolForm = document.getElementById('form-talent-pool');
    if (talentPoolForm) {
        talentPoolForm.addEventListener('submit', function (e) {
            e.preventDefault();

            const emailInput = talentPoolForm.querySelector('input[type="email"]');
            const email = emailInput ? emailInput.value.trim() : '';

            // Silently subscribe to Beehiiv newsletter
            if (email) subscribeToBeehiivSilent(email);

            // Submit to Formspree via fetch (sends data to Samantha's email)
            const formData = new FormData(talentPoolForm);
            fetch(talentPoolForm.action, {
                method: 'POST',
                body: formData,
                headers: { 'Accept': 'application/json' }
            }).then(response => {
                if (response.ok) {
                    // Show a success confirmation and clear the form
                    talentPoolForm.innerHTML = '<p style="text-align:center; color: var(--color-gold); font-size: 1.1rem; padding: 2rem 0;">✅ Thank you! Your profile has been submitted confidentially. We will be in touch.</p>';
                } else {
                    alert('There was an error submitting your profile. Please try again or email us directly.');
                }
            }).catch(() => {
                alert('Network error. Please try again or email us directly at samantha@waypointstrategypartners.com.');
            });
        });
    }


    // Payment Modal Logic (safely handles pages that don't have it)
    const modal = document.getElementById("paymentModal");
    const closeBtn = document.getElementsByClassName("close-modal")[0];
    const triggerButtons = document.querySelectorAll(".payment-trigger");

    if (modal && closeBtn) {
        triggerButtons.forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.preventDefault();
                modal.style.display = "block";
            });
        });

        closeBtn.onclick = function () {
            modal.style.display = "none";
        }

        window.addEventListener('click', function (event) {
            if (event.target == modal) {
                modal.style.display = "none";
            }
        });
    }

    // Application Modal Logic (roles.html)
    const appModal = document.getElementById('applicationModal');
    const appForm = document.getElementById('form-application');
    const appRoleInput = document.getElementById('app-role');
    const appRoleTitle = document.getElementById('modal-role-title');
    const appCloseBtn = document.querySelector('.close-application');
    const appFormMsg = document.getElementById('app-form-msg');

    if (appModal) {
        // Open modal when any "Apply Now" button is clicked
        document.querySelectorAll('.apply-btn').forEach(btn => {
            btn.addEventListener('click', function () {
                const role = this.getAttribute('data-role');
                appRoleInput.value = role;
                appRoleTitle.textContent = role;
                appForm.reset();
                appFormMsg.style.display = 'none';
                appModal.style.display = 'block';
                document.body.style.overflow = 'hidden'; // prevent background scroll
            });
        });

        // Close on X button
        if (appCloseBtn) {
            appCloseBtn.addEventListener('click', () => {
                appModal.style.display = 'none';
                document.body.style.overflow = '';
            });
        }

        // Close on click outside modal content
        appModal.addEventListener('click', function (e) {
            if (e.target === appModal) {
                appModal.style.display = 'none';
                document.body.style.overflow = '';
            }
        });

        // Handle form submission
        if (appForm) {
            appForm.addEventListener('submit', function (e) {
                e.preventDefault();

                const emailInput = appForm.querySelector('input[type="email"]');
                const email = emailInput ? emailInput.value.trim() : '';

                // Silently subscribe to Beehiiv
                if (email) subscribeToBeehiivSilent(email);

                // Submit to Formspree
                const formData = new FormData(appForm);
                fetch('https://formspree.io/f/xbdaanpr', {
                    method: 'POST',
                    body: formData,
                    headers: { 'Accept': 'application/json' }
                }).then(response => {
                    if (response.ok) {
                        appForm.innerHTML = `
                            <p style="text-align:center; color: var(--color-gold); font-size: 1.15rem; padding: 2rem 0; line-height: 1.6;">
                                ✅ <strong>Application received.</strong><br>
                                <span style="color:rgba(255,255,255,0.8); font-size:0.95rem;">Thank you for your interest. We review all applications confidentially and will be in touch within 5 business days.</span>
                            </p>`;
                    } else {
                        appFormMsg.textContent = 'Something went wrong. Please email samantha@waypointstrategypartners.com directly.';
                        appFormMsg.style.display = 'block';
                    }
                }).catch(() => {
                    appFormMsg.textContent = 'Network error. Please try again or email us directly.';
                    appFormMsg.style.display = 'block';
                });
            });
        }
    }

});
