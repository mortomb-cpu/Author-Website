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

    // ---- Forms: shared submit handling ----
    function wireForm(form, { invalid, busy, send, success, failure }) {
        if (!form) return;
        const btn = form.querySelector('button[type="submit"]');
        const label = btn.querySelector('span');
        const idleText = label.textContent;

        form.addEventListener('submit', async (e) => {
            e.preventDefault();
            if (btn.disabled) return;
            if (!form.checkValidity()) {
                toast(invalid, 'error');
                form.reportValidity();
                return;
            }
            const data = new FormData(form);
            btn.disabled = true;
            label.textContent = busy;
            try {
                await send(data);
                toast(success(data));
                form.reset();
            } catch (err) {
                // Keep what the visitor typed so they can retry.
                toast(failure, 'error');
            } finally {
                btn.disabled = false;
                label.textContent = idleText;
            }
        });
    }

    // ---- Newsletter form (MailerLite) ----
    wireForm(document.getElementById('newsletterForm'), {
        invalid: 'Please fill the form and agree to the privacy policy.',
        busy: 'Joining...',
        async send(data) {
            const body = new FormData();
            body.append('fields[email]', data.get('email'));
            body.append('fields[name]', data.get('name'));
            body.append('ml-submit', '1');
            body.append('anticsrf', 'true');
            const res = await fetch('https://assets.mailerlite.com/jsonp/2026769/forms/180725101560333996/subscribe', {
                method: 'POST',
                body
            });
            const json = await res.json();
            if (!res.ok || !json.success) throw new Error('Signup rejected');
        },
        success: (data) => 'Signal received. Welcome aboard, ' + data.get('name') + '.',
        failure: 'Signup failed. Please check your email address and try again.'
    });

    // ---- Contact form (Formspree) ----
    // One-way: emails the author, never subscribes the sender to a list.
    wireForm(document.getElementById('contactForm'), {
        invalid: 'Please complete the message and agree to the privacy policy.',
        busy: 'Sending...',
        async send(data) {
            // Replies go to the sender rather than Formspree's no-reply address.
            data.set('_replyto', data.get('email'));
            const res = await fetch('https://formspree.io/f/xdalbgpj', {
                method: 'POST',
                body: data,
                headers: { 'Accept': 'application/json' }
            });
            if (!res.ok) throw new Error('Message rejected');
        },
        success: () => 'Transmission sent. Expect a reply from the author.',
        failure: 'Message not sent. Please try again or email moran@morantomer.com.'
    });
})();
