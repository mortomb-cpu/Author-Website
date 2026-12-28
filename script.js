// The Brewster Protocols — Author Site v2
// Minimal, focused interactions.

(function () {
    'use strict';

    // ---- Mobile nav toggle ----
    const navToggle = document.getElementById('navToggle');
    const navLinks = document.getElementById('navLinks');
    if (navToggle && navLinks) {
        const setOpen = (open) => {
            navLinks.classList.toggle('is-open', open);
            navToggle.setAttribute('aria-expanded', String(open));
        };
        navToggle.addEventListener('click', () => setOpen(!navLinks.classList.contains('is-open')));
        navLinks.querySelectorAll('a').forEach(a => a.addEventListener('click', () => setOpen(false)));
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && navLinks.classList.contains('is-open')) {
                setOpen(false);
                navToggle.focus();
            }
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
        t.setAttribute('role', type === 'error' ? 'alert' : 'status');
        document.body.appendChild(t);
        t.textContent = message;
        requestAnimationFrame(() => t.classList.add('is-visible'));
        setTimeout(() => {
            t.classList.remove('is-visible');
            setTimeout(() => t.remove(), 400);
        }, 4000);
    }

    // ---- Contact form (Formspree) ----
    // One-way: emails the author, never subscribes the sender to a list.
    const contactForm = document.getElementById('contactForm');
    if (contactForm) {
        const btn = contactForm.querySelector('button[type="submit"]');
        const label = btn.querySelector('span');
        const idleText = label.textContent;

        contactForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            if (btn.disabled) return;
            if (!contactForm.checkValidity()) {
                toast('Please complete the message and agree to the privacy policy.', 'error');
                contactForm.reportValidity();
                return;
            }
            const data = new FormData(contactForm);
            // Replies go to the sender rather than Formspree's no-reply address.
            data.set('_replyto', data.get('email'));
            btn.disabled = true;
            label.textContent = 'Sending...';
            try {
                const res = await fetch('https://formspree.io/f/xdalbgpj', {
                    method: 'POST',
                    body: data,
                    headers: { 'Accept': 'application/json' }
                });
                if (!res.ok) throw new Error('Message rejected');
                toast('Transmission sent. Expect a reply from the author.');
                contactForm.reset();
            } catch (err) {
                // Keep what the visitor typed so they can retry.
                toast('Message not sent. Please try again or email moran@morantomer.com.', 'error');
            } finally {
                btn.disabled = false;
                label.textContent = idleText;
            }
        });
    }
})();
