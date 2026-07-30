// Trigger the hero text reveal once styles have settled
requestAnimationFrame(() => document.body.classList.add('loaded'));

// Reveal sections and draw the skill-grid borders as they scroll into view
const observer = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (!entry.isIntersecting) return;
    entry.target.classList.add(entry.target.classList.contains('grid-cell') ? 'active' : 'visible');
    observer.unobserve(entry.target);
  });
}, { threshold: 0.15 });

document.querySelectorAll('.reveal, .grid-cell').forEach((el) => observer.observe(el));

// Mobile menu
const menuToggle = document.getElementById('menu-toggle');
const mobileMenu = document.getElementById('mobile-menu');
const bar1 = document.getElementById('bar1');
const bar2 = document.getElementById('bar2');
const bar3 = document.getElementById('bar3');
let menuOpen = false;

function setMenu(open) {
  menuOpen = open;
  mobileMenu.classList.toggle('opacity-0', !open);
  mobileMenu.classList.toggle('pointer-events-none', !open);
  menuToggle.setAttribute('aria-expanded', String(open));
  bar1.style.transform = open ? 'rotate(45deg) translate(3px, 3px)' : '';
  bar2.style.opacity = open ? '0' : '1';
  bar3.style.transform = open ? 'rotate(-45deg) translate(3px, -3px)' : '';
  document.body.style.overflow = open ? 'hidden' : '';
}

menuToggle.addEventListener('click', () => setMenu(!menuOpen));
document.querySelectorAll('.mobile-link').forEach((link) => {
  link.addEventListener('click', () => setMenu(false));
});
