/* ── Scroll reveal ─────────────────────────── */
const revealEls = document.querySelectorAll('.reveal');
const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry, i) => {
    if (entry.isIntersecting) {
      // Stagger siblings within the same parent
      const siblings = Array.from(entry.target.parentElement.querySelectorAll('.reveal'));
      const idx = siblings.indexOf(entry.target);
      entry.target.style.transitionDelay = (idx * 80) + 'ms';
      entry.target.classList.add('visible');
      revealObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.12 });

revealEls.forEach(el => revealObserver.observe(el));

/* ── Hamburger menu ────────────────────────── */
const hamburger = document.getElementById('hamburger');
const mobileMenu = document.getElementById('mobileMenu');
hamburger.addEventListener('click', () => {
  mobileMenu.classList.toggle('open');
});
// Close mobile menu on link click
mobileMenu.querySelectorAll('a').forEach(a => {
  a.addEventListener('click', () => mobileMenu.classList.remove('open'));
});

/* ── Billing toggle ────────────────────────── */
let isAnnual = false;

function toggleBilling() {
  isAnnual = !isAnnual;
  const btn = document.getElementById('billingToggle');
  const monthlyLabel = document.getElementById('monthlyLabel');
  const annualLabel  = document.getElementById('annualLabel');

  btn.classList.toggle('on', isAnnual);
  monthlyLabel.classList.toggle('active', !isAnnual);
  annualLabel.classList.toggle('active', isAnnual);

  document.querySelectorAll('.price-amount').forEach(el => {
    const val = isAnnual ? el.dataset.annual : el.dataset.monthly;
    el.textContent = val;
  });
}

/* ── FAQ accordion ─────────────────────────── */
function toggleFaq(item) {
  const isOpen = item.classList.contains('open');
  // Close all
  document.querySelectorAll('.faq-item').forEach(i => i.classList.remove('open'));
  // Open clicked if it was closed
  if (!isOpen) item.classList.add('open');
}

/* ── Sticky nav shadow ─────────────────────── */
window.addEventListener('scroll', () => {
  const nav = document.getElementById('navbar');
  nav.style.boxShadow = window.scrollY > 10
    ? '0 2px 24px rgba(0,0,0,.5)'
    : 'none';
});

/* ── CTA email form ─────────────────────────── */
function handleCtaForm(e) {
  e.preventDefault();
  const input = e.target.querySelector('.cta-email');
  const btn   = e.target.querySelector('button');
  const original = btn.textContent;
  btn.textContent = '✓ Check your inbox!';
  btn.disabled = true;
  input.value = '';
  setTimeout(() => {
    btn.textContent = original;
    btn.disabled = false;
  }, 3000);
}

/* ── Close mobile menu on outside click ─────── */
document.addEventListener('click', (e) => {
  const menu = document.getElementById('mobileMenu');
  const ham   = document.getElementById('hamburger');
  if (menu.classList.contains('open') && !menu.contains(e.target) && !ham.contains(e.target)) {
    menu.classList.remove('open');
  }
});

/* ── Animate progress bar when visible ──────── */
const progressBar = document.querySelector('.fhcp-fill');
if (progressBar) {
  const barObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.style.width = entry.target.style.width || '74%';
        barObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.5 });
  progressBar.style.width = '0%';
  barObserver.observe(progressBar);
}
