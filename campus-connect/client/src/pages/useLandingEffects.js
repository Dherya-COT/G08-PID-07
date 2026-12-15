import { useEffect } from 'react';

/** Behaviours from the original landing page: mobile-menu auto-close, scroll-spy, header shadow. */
export function useLandingEffects() {
  useEffect(() => {
    const root = document.querySelector('.cc-landing');
    if (!root) return;
    const menu = root.querySelector('#menu-check');
    const navLinks = Array.from(root.querySelectorAll('.nav-links a'));
    const header = root.querySelector('header');
    const sections = Array.from(root.querySelectorAll('main section[id]'));
    const linkById = {};
    navLinks.forEach(l => { const h = l.getAttribute('href'); if (h?.startsWith('#')) linkById[h.slice(1)] = l; });

    const closeMenu = () => { if (menu) menu.checked = false; };
    navLinks.forEach(l => l.addEventListener('click', closeMenu));

    let ticking = false;
    const update = () => {
      const pos = window.scrollY + 140;
      let current = null;
      sections.forEach(s => { if (s.offsetTop <= pos) current = s.id; });
      navLinks.forEach(l => l.classList.remove('active'));
      if (current && linkById[current]) linkById[current].classList.add('active');
      if (header) header.style.boxShadow = window.scrollY > 8 ? '0 8px 24px rgba(13,27,56,0.08)' : 'none';
      ticking = false;
    };
    const onScroll = () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } };
    window.addEventListener('scroll', onScroll, { passive: true });
    update();

    return () => {
      window.removeEventListener('scroll', onScroll);
      navLinks.forEach(l => l.removeEventListener('click', closeMenu));
    };
  }, []);
}
