// Motion helpers for the Midnight & Lime design. They hold no content.
import { useEffect, useState } from 'react';

export const motionAllowed = () =>
  matchMedia('(prefers-reduced-motion: no-preference)').matches && 'IntersectionObserver' in window;

const clamp = (value) => Math.min(1, Math.max(0, value));

// Adds "is-in" to every [data-reveal] element the first time it scrolls into view.
// The hidden starting state only exists while <html> has the "motion" class (set in main.jsx),
// so content is always visible when motion is off or this code cannot run.
export function useReveal(deps) {
  useEffect(() => {
    if (!document.documentElement.classList.contains('motion')) return;
    const observer = new IntersectionObserver(entries => entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('is-in');
      observer.unobserve(entry.target);
    }), { threshold: 0.15, rootMargin: '0px 0px -8% 0px' });
    document.querySelectorAll('[data-reveal]:not(.is-in)').forEach(element => observer.observe(element));
    return () => observer.disconnect();
  }, deps); // eslint-disable-line react-hooks/exhaustive-deps
}

// Writes scroll-linked CSS variables (the CSS only uses them for transforms):
//   <html> --scroll : page scroll in screen heights (0 → 1.5), used by the hero parallax.
//   [data-stage] --stage : 0 → 1 while the element travels from the bottom of the screen to 35%.
// Runs at most once per frame and never changes how scrolling behaves.
export function useScrollVariables(deps) {
  useEffect(() => {
    if (!document.documentElement.classList.contains('motion')) return;
    let frame = 0;
    const update = () => {
      frame = 0;
      const height = innerHeight;
      document.documentElement.style.setProperty('--scroll', Math.min(scrollY / height, 1.5).toFixed(4));
      document.querySelectorAll('[data-stage]').forEach(element => {
        const box = element.getBoundingClientRect();
        if (box.bottom < 0 || box.top > height) return;
        element.style.setProperty('--stage', clamp((height - box.top) / (height * 0.65 + box.height * 0.6)).toFixed(4));
      });
    };
    const request = () => { if (!frame) frame = requestAnimationFrame(update); };
    update();
    addEventListener('scroll', request, { passive: true });
    addEventListener('resize', request);
    return () => {
      removeEventListener('scroll', request);
      removeEventListener('resize', request);
      cancelAnimationFrame(frame);
    };
  }, deps); // eslint-disable-line react-hooks/exhaustive-deps
}

// True once the page has scrolled past the top (used for the header's solid state).
export function useScrolled(offset = 24) {
  const [scrolled, setScrolled] = useState(() => scrollY > offset);
  useEffect(() => {
    const update = () => setScrolled(scrollY > offset);
    addEventListener('scroll', update, { passive: true });
    return () => removeEventListener('scroll', update);
  }, [offset]);
  return scrolled;
}

// The id of the section currently in the middle of the screen (for the active navigation link).
export function useActiveSection(ids) {
  const [active, setActive] = useState('');
  const key = ids.join(',');
  useEffect(() => {
    if (!('IntersectionObserver' in window)) return;
    const observer = new IntersectionObserver(entries => entries.forEach(entry => {
      if (entry.isIntersecting) setActive(entry.target.id);
    }), { rootMargin: '-45% 0px -50% 0px' });
    key.split(',').forEach(id => { const element = document.getElementById(id); if (element) observer.observe(element); });
    return () => observer.disconnect();
  }, [key]);
  return active;
}
