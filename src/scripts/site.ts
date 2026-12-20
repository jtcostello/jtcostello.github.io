import PhotoSwipeLightbox from 'photoswipe/lightbox';
import 'photoswipe/style.css';

// Theme toggle (the initial theme is set inline in <head> to avoid a flash).
document.querySelector('.theme-toggle')?.addEventListener('click', () => {
  const next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
  document.documentElement.dataset.theme = next;
  localStorage.setItem('theme', next);
});

// Header gets a hairline border once you scroll.
const header = document.querySelector('.site-header');
const onScroll = () => header?.classList.toggle('scrolled', window.scrollY > 8);
addEventListener('scroll', onScroll, { passive: true });
onScroll();

// Fade in sections as they scroll into view.
const io = new IntersectionObserver(
  (entries) => {
    for (const e of entries) {
      if (e.isIntersecting) {
        e.target.classList.add('in');
        io.unobserve(e.target);
      }
    }
  },
  { rootMargin: '0px 0px -8% 0px' },
);
document.querySelectorAll('.reveal').forEach((el) => io.observe(el));

// Images that are still downloading fade in instead of popping.
document.querySelectorAll<HTMLImageElement>('main img').forEach((img) => {
  if (img.complete) return;
  img.classList.add('fade-img');
  const done = () => img.classList.add('loaded');
  img.addEventListener('load', done, { once: true });
  img.addEventListener('error', done, { once: true });
});

// Email link, assembled here so it isn't sitting in the HTML for scrapers.
document.querySelectorAll<HTMLAnchorElement>('a[data-email-user]').forEach((a) => {
  a.href = `mailto:${a.dataset.emailUser}@${a.dataset.emailDomain}`;
});

// "+N more" authors on publications.
document.querySelectorAll<HTMLButtonElement>('button[data-more-authors]').forEach((b) => {
  b.addEventListener('click', () => {
    b.parentElement?.querySelector('.rest')?.removeAttribute('hidden');
    b.remove();
  });
});

// Click any zoomable image to open a full-screen viewer; swipe/arrow between
// images in the same group (each page's <main> is one group).
if (document.querySelector('a.zoomable')) {
  const lightbox = new PhotoSwipeLightbox({
    gallery: 'main',
    children: 'a.zoomable',
    pswpModule: () => import('photoswipe'),
    bgOpacity: 0.94,
    showHideAnimationType: 'zoom',
  });
  lightbox.init();
}

// Research page: show all papers or only first-author ones.
document.querySelectorAll<HTMLButtonElement>('.filter button').forEach((btn) => {
  btn.addEventListener('click', () => {
    const list = document.querySelector<HTMLElement>('.pub-list');
    if (!list) return;
    list.dataset.show = btn.dataset.filter;
    document.querySelectorAll('.filter button').forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
    list.querySelectorAll('.reveal').forEach((el) => el.classList.add('in'));
  });
});
