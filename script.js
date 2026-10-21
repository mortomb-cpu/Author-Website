// The Brewster Protocols — Author Site v2
// Minimal, focused interactions.

(function () {
    'use strict';

    // ---- Mobile nav toggle ----
    const navToggle = document.getElementById('navToggle');
    const navLinks = document.getElementById('navLinks');
    if (navToggle && navLinks) {
        navToggle.addEventListener('click', () => {
            const open = navLinks.classList.toggle('is-open');
            navToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
        });
        navLinks.querySelectorAll('a').forEach(a => {
            a.addEventListener('click', () => {
                navLinks.classList.remove('is-open');
                navToggle.setAttribute('aria-expanded', 'false');
            });
        });
    }

    // ---- Reveal on scroll ----
    const reveals = document.querySelectorAll('.reveal');
    if ('IntersectionObserver' in window && reveals.length) {
        const io = new IntersectionObserver(entries => {
            entries.forEach(e => {
                if (e.isIntersecting) {
                    e.target.classList.add('is-visible');
                    io.unobserve(e.target);
                }
            });
        }, { threshold: 0.08, rootMargin: '0px 0px -40px 0px' });
        reveals.forEach(el => io.observe(el));
    } else {
        reveals.forEach(el => el.classList.add('is-visible'));
    }

    // ---- Toast ----
    function toast(message, type = 'ok') {
        const t = document.createElement('div');
        t.className = 'toast' + (type === 'error' ? ' toast--error' : '');
        t.textContent = message;
        document.body.appendChild(t);
        requestAnimationFrame(() => t.classList.add('is-visible'));
        setTimeout(() => {
            t.classList.remove('is-visible');
            setTimeout(() => t.remove(), 400);
        }, 4000);
    }

    // ---- Newsletter form (stub — swap for MailerLite/Formspree later) ----
    const newsletterForm = document.getElementById('newsletterForm');
    if (newsletterForm) {
        newsletterForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const data = Object.fromEntries(new FormData(newsletterForm));
            if (!data.email || !data.consent) {
                toast('Please fill the form and agree to the privacy policy.', 'error');
                return;
            }
            toast('Signal received. Welcome aboard, ' + (data.name || 'operative') + '.');
            newsletterForm.reset();
        });
    }

    // ---- Contact form (stub) ----
    const contactForm = document.getElementById('contactForm');
    if (contactForm) {
        contactForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const data = Object.fromEntries(new FormData(contactForm));
            if (!data.email || !data.message || !data.consent) {
                toast('Please complete the message and agree to the privacy policy.', 'error');
                return;
            }
            toast('Transmission sent. Expect a reply from the author.');
            contactForm.reset();
        });
    }
})();
