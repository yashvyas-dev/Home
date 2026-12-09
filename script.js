// 1. Scrollspy (Native CSS scroll-target-group on index + IntersectionObserver on work.html)
const desktopNav = document.querySelector('.desktop-nav');
const navLinks = document.querySelectorAll('.desktop-nav a');
const sections = document.querySelectorAll('main section[id]');

if (desktopNav?.dataset.page === 'work') {
  const workLink = desktopNav.querySelector('a[href="work.html"]');
  const contactLink = desktopNav.querySelector('a[href="#contact"]');
  const contactSection = document.getElementById('contact');

  if (workLink && contactLink && contactSection) {
    const workSpy = new IntersectionObserver(
      (entries) => {
        const isContactVisible = entries.some((entry) => entry.isIntersecting);
        workLink.classList.toggle('target-current', !isContactVisible);
        workLink.setAttribute('aria-current', !isContactVisible ? 'page' : 'false');
        contactLink.classList.toggle('target-current', isContactVisible);
        contactLink.setAttribute('aria-current', isContactVisible ? 'true' : 'false');
      },
      { threshold: 0.35 }
    );
    workSpy.observe(contactSection);
  }
} else if (CSS.supports('scroll-target-group: auto')) {
  const syncAriaCurrent = () => {
    const currentLink = document.querySelector('.desktop-nav a:target-current');
    navLinks.forEach((link) => {
      link.setAttribute('aria-current', link === currentLink ? 'true' : 'false');
    });
  };
  syncAriaCurrent();
  document.addEventListener('scrollend', syncAriaCurrent);
} else {
  const spyObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const id = entry.target.getAttribute('id');
          navLinks.forEach((link) => {
            const isActive = link.getAttribute('href') === `#${id}`;
            link.classList.toggle('target-current', isActive);
            link.setAttribute('aria-current', isActive ? 'true' : 'false');
          });
        }
      });
    },
    { rootMargin: '-45% 0px -45% 0px', threshold: 0 }
  );
  sections.forEach((section) => spyObserver.observe(section));
}

// 2. Mobile Navigation Drawer (<dialog> + scroll-snap)
const drawer = document.getElementById('mobile-drawer');
const openBtn = document.getElementById('drawer-open');
const closeBtn = document.getElementById('drawer-close');

if (drawer && openBtn && closeBtn) {
  const scroller = drawer.querySelector('.Drawer-scroller');
  const sheet = drawer.querySelector('.Drawer-sheet');
  const drawerLinks = drawer.querySelectorAll('.Drawer-links a');

  async function openDrawer() {
    drawer.showModal();

    if (!CSS.supports('scroll-initial-target', 'nearest')) {
      scroller.scrollTo({ left: scroller.offsetWidth, behavior: 'instant' });
      await new Promise((resolve) =>
        requestAnimationFrame(() => requestAnimationFrame(resolve))
      );
    }

    scroller.scrollTo({ left: 0, behavior: 'auto' });
  }

  function closeDrawer() {
    scroller.scrollTo({ left: scroller.offsetWidth, behavior: 'auto' });
  }

  if (!CSS.supports('animation-timeline: scroll()')) {
    scroller.addEventListener('scroll', () => {
      const width = sheet.offsetWidth || 1;
      const ratio = Math.max(0, Math.min(1, 1 - scroller.scrollLeft / width));
      drawer.style.setProperty('--drawer-backdrop', String(ratio));
    });
  }

  const visibleThreshold = 1 / Math.max(window.innerWidth, 320);
  const drawerObserver = new IntersectionObserver(
    (entries) => {
      const entry = entries.at(-1);
      if (!entry) return;
      if (entry.intersectionRatio < visibleThreshold && drawer.open) {
        drawer.close();
        openBtn.setAttribute('aria-expanded', 'false');
      } else if (entry.intersectionRatio === 1) {
        openBtn.setAttribute('aria-expanded', 'true');
      }
    },
    { root: drawer, threshold: [visibleThreshold, 1] }
  );
  drawerObserver.observe(sheet);

  openBtn.addEventListener('click', openDrawer);
  closeBtn.addEventListener('click', closeDrawer);

  drawer.addEventListener('click', (event) => {
    if (!sheet.contains(event.target)) {
      closeDrawer();
    }
  });

  drawer.addEventListener('cancel', (event) => {
    if (event.cancelable) {
      event.preventDefault();
      closeDrawer();
    }
  });

  drawerLinks.forEach((link) => {
    link.addEventListener('click', () => {
      closeDrawer();
    });
  });
}

// 3. Subtle Entrance Animations (respecting prefers-reduced-motion)
const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const revealElements = document.querySelectorAll('.reveal');

if (!prefersReducedMotion && 'IntersectionObserver' in window) {
  document.documentElement.classList.add('js-reveal-ready');

  const revealObserver = new IntersectionObserver(
    (entries, observer) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    },
    { rootMargin: '0px 0px -40px 0px', threshold: 0.08 }
  );

  revealElements.forEach((el) => revealObserver.observe(el));
} else {
  revealElements.forEach((el) => el.classList.add('is-visible'));
}

// 4. Project Category Filters
const filterButtons = document.querySelectorAll('.filter-btn');
const projectCards = document.querySelectorAll('.project-card');

filterButtons.forEach((btn) => {
  btn.addEventListener('click', () => {
    const filter = btn.dataset.filter;

    filterButtons.forEach((b) => {
      const active = b === btn;
      b.classList.toggle('is-active', active);
      b.setAttribute('aria-pressed', active ? 'true' : 'false');
    });

    projectCards.forEach((card) => {
      const categories = (card.dataset.categories || '').split(' ');
      const shouldShow = filter === 'all' || categories.includes(filter);
      card.hidden = !shouldShow;
    });
  });
});

// 5. Copy Email Convenience Button
const copyBtn = document.getElementById('copy-email-btn');
if (copyBtn) {
  copyBtn.addEventListener('click', async () => {
    const email = copyBtn.dataset.email || '';
    try {
      await navigator.clipboard.writeText(email);
      const original = copyBtn.textContent;
      copyBtn.textContent = 'Copied!';
      setTimeout(() => {
        copyBtn.textContent = original;
      }, 2000);
    } catch {
      copyBtn.textContent = 'Use mailto link';
    }
  });
}

// 7. Playable Impact Switcher (Shopify Development vs AI Image Generation)
const impactTabs = document.querySelectorAll('.impact-tab');
const impactCopy = document.getElementById('impact-copy');

const impactMessages = {
  dev: 'Custom Liquid architecture, mobile-first PDP/cart drawer UI enhancements, and conversion-focused AI product imagery built to maximize D2C store speed and sales.',
  ai: 'Upgrading product, lifestyle, and campaign visuals with tailored AI-generated imagery directly improves shopper trust, engagement, and store conversion rates.',
};

if (impactTabs.length && impactCopy) {
  impactTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      const key = tab.dataset.impact;
      if (!key || !impactMessages[key]) return;

      impactTabs.forEach((t) => {
        const active = t === tab;
        t.classList.toggle('is-active', active);
        t.setAttribute('aria-pressed', active ? 'true' : 'false');
      });

      impactCopy.classList.add('is-switching');
      setTimeout(() => {
        impactCopy.textContent = impactMessages[key];
        impactCopy.classList.remove('is-switching');
      }, 150);
    });
  });
}

// 6. Current Year
const yearEl = document.getElementById('current-year');
if (yearEl) {
  yearEl.textContent = String(new Date().getFullYear());
}
