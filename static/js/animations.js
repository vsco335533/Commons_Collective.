/**
 * COMMONS COLLECTIVE — ANIMATIONS
 * Professional Reveal-on-Scroll & Transitions
 */

document.addEventListener('DOMContentLoaded', () => {
    // ── Reveal on Scroll ──────────────────────────────────────────
    const revealElements = document.querySelectorAll('.hero-inner, .content-section, .card, .nav-card, .way-item, .placeholder, .form-wrap, .page-header-inner, .article-wrap > *');

    const revealObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('reveal-active');
            }
        });
    }, {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    });

    revealElements.forEach(el => {
        el.classList.add('reveal-init');
        revealObserver.observe(el);
    });

    // ── Hover Effects Enhancement ────────────────────────────────
    const interactiveElements = document.querySelectorAll('.btn, .nav-card, .card');
    interactiveElements.forEach(el => {
        el.addEventListener('mouseenter', () => {
            el.style.transform = 'translateY(-4px)';
            el.style.transition = 'transform 0.3s cubic-bezier(0.2, 0, 0.2, 1)';
        });
        el.addEventListener('mouseleave', () => {
            el.style.transform = 'translateY(0)';
        });
    });

    // ── Smooth Page Links ────────────────────────────────────────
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
});
