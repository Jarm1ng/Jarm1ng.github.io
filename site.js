(() => {
  const root = document.documentElement;
  const header = document.querySelector('.site-header');
  const menu = header.querySelector('.menu');
  const nav = document.getElementById('navigation');
  const theme = header.querySelector('.theme');
  const dark = matchMedia('(prefers-color-scheme: dark)');
  const mobile = matchMedia('(max-width: 860px)');
  let preference;
  try {
    const saved = localStorage.getItem('jf-theme');
    if (saved === 'light' || saved === 'dark') preference = saved;
  } catch {}

  function applyTheme() {
    const scheme = preference || (dark.matches ? 'dark' : 'light');
    root.dataset.theme = scheme;
    theme.setAttribute('aria-label', scheme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode');
    document.querySelector('meta[name="theme-color"]').content = getComputedStyle(root).getPropertyValue('--paper').trim();
  }
  applyTheme();
  theme.hidden = false;
  dark.addEventListener('change', applyTheme);
  theme.addEventListener('click', () => {
    preference = root.dataset.theme === 'dark' ? 'light' : 'dark';
    applyTheme();
    try { localStorage.setItem('jf-theme', preference); } catch {}
  });

  function showMenu(open) {
    nav.hidden = mobile.matches && !open;
    menu.setAttribute('aria-expanded', String(open));
    menu.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
    menu.querySelector('path').setAttribute('d', open ? 'M5 5l14 14M5 19 19 5' : 'M2 8h20M2 16h20');
  }

  // Keep the navigation after its trigger in mobile keyboard order.
  function fitMenu() {
    if (mobile.matches) menu.parentElement.after(nav);
    else menu.parentElement.before(nav);
    showMenu(false);
  }
  menu.hidden = false;
  fitMenu();
  mobile.addEventListener('change', fitMenu);
  menu.addEventListener('click', () => showMenu(nav.hidden));
  document.addEventListener('click', e => {
    if (mobile.matches && !nav.hidden && !menu.contains(e.target)) showMenu(false);
  });
  document.addEventListener('focusin', e => {
    if (mobile.matches && !nav.hidden && !header.contains(e.target)) showMenu(false);
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && mobile.matches && !nav.hidden) {
      showMenu(false);
      menu.focus();
    }
  });

  const links = [...nav.querySelectorAll('a')];
  const sections = links.map(link => document.querySelector(link.hash));
  let active = links[0];
  let scheduled = false;
  function markSection() {
    scheduled = false;
    const line = header.offsetHeight + Math.min(150, innerHeight * .2);
    const atEnd = Math.ceil(scrollY + innerHeight) >= root.scrollHeight - 1;
    const index = atEnd ? links.length - 1 : sections.findLastIndex(s => s.getBoundingClientRect().top <= line);
    const current = links[Math.max(index, 0)];
    if (active !== current) {
      active.removeAttribute('aria-current');
      current.setAttribute('aria-current', 'location');
      active = current;
    }
  }
  function scheduleUpdate() {
    if (!scheduled) requestAnimationFrame(markSection);
    scheduled = true;
  }
  window.addEventListener('scroll', scheduleUpdate, { passive: true });
  window.addEventListener('resize', scheduleUpdate);
  window.addEventListener('pageshow', scheduleUpdate);
  markSection();

  document.getElementById('year').textContent = new Date().getFullYear();

  // Download links work directly when scripts or clipboard access are unavailable.
  const dialog = document.querySelector('dialog');
  const bib = dialog.querySelector('pre');
  const copy = document.getElementById('copy-citation');
  const label = copy.querySelector('span');
  const download = dialog.querySelector('a');
  const copyEmail = document.getElementById('copy-email');
  let timer;

  if (navigator.clipboard?.writeText) {
    copyEmail.hidden = false;
    copyEmail.addEventListener('click', async () => {
      const message = copyEmail.nextElementSibling;
      try {
        await navigator.clipboard.writeText(copyEmail.previousElementSibling.textContent);
        message.textContent = 'Email address copied';
      } catch {
        message.textContent = 'Select the address to copy it manually';
      }
      clearTimeout(timer);
      timer = setTimeout(() => { message.textContent = ''; }, 2500);
    });
  } else {
    copy.hidden = true;
  }

  if (!dialog.showModal || location.protocol === 'file:') return;
  document.querySelectorAll('.cite').forEach(link => {
    link.addEventListener('click', async e => {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      e.preventDefault();
      download.href = link.href;
      bib.textContent = 'Loading citation…';
      label.textContent = 'Copy BibTeX';
      copy.disabled = true;
      dialog.showModal();
      try {
        const response = await fetch(link.href);
        if (!response.ok) throw new Error();
        const citation = await response.text();
        if (download.href !== link.href) return;
        bib.textContent = citation.trim();
        copy.disabled = false;
      } catch {
        if (download.href === link.href) bib.textContent = 'Unable to load this citation. Please try the download link.';
      }
    });
  });
  dialog.addEventListener('click', e => {
    if (e.target === dialog) {
      const { left, right, top, bottom } = dialog.getBoundingClientRect();
      if (e.clientX < left || e.clientX > right || e.clientY < top || e.clientY > bottom) dialog.close();
    }
  });
  copy.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(bib.textContent);
      label.textContent = 'Copied';
    } catch {
      const range = document.createRange();
      range.selectNodeContents(bib);
      const selection = window.getSelection();
      selection.removeAllRanges();
      selection.addRange(range);
      label.textContent = 'Copy selection';
    }
  });
})();
