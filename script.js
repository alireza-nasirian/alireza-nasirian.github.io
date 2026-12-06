(function () {
  const html = document.documentElement;

  // Theme toggle
  const toggle = document.querySelector('.theme-toggle');
  toggle.setAttribute('aria-pressed', html.classList.contains('light'));
  toggle.addEventListener('click', function () {
    const isLight = html.classList.toggle('light');
    localStorage.setItem('theme', isLight ? 'light' : 'dark');
    toggle.setAttribute('aria-pressed', isLight);
  });

  document.getElementById('year').textContent = new Date().getFullYear();

  // Durations: data-start / data-end are "YYYY-MM"; months are counted inclusively
  const now = new Date();
  const currentMonth = now.getFullYear() * 12 + now.getMonth();

  function toMonthIndex(value) {
    const [year, month] = value.split('-').map(Number);
    return year * 12 + (month - 1);
  }

  function formatMonths(total) {
    const years = Math.floor(total / 12);
    const months = total % 12;
    if (!years) return months + 'mo';
    return months ? years + 'y ' + months + 'mo' : years + 'y';
  }

  document.querySelectorAll('[data-start]').forEach(function (el) {
    const start = toMonthIndex(el.dataset.start);
    const end = el.dataset.end ? toMonthIndex(el.dataset.end) : currentMonth;
    const text = formatMonths(Math.max(end - start + 1, 1));
    const running = !el.dataset.end && !el.hasAttribute('data-plain');
    el.textContent = running ? 'running · ' + text : text;
  });

  // Links to a step open its <details> before the browser scrolls to it
  function openTarget(hash) {
    if (!hash || hash.length < 2) return;
    const target = document.getElementById(decodeURIComponent(hash.slice(1)));
    if (target && target.tagName === 'DETAILS') target.open = true;
  }

  document.addEventListener('click', function (event) {
    const link = event.target.closest('a[href^="#"]');
    if (link) openTarget(link.getAttribute('href'));
  });
  window.addEventListener('hashchange', function () {
    openTarget(location.hash);
  });
  openTarget(location.hash);

  // Expand / collapse all steps in a job
  document.querySelectorAll('[data-toggle-all]').forEach(function (button) {
    const steps = Array.from(button.closest('.job').querySelectorAll('details.step'));

    function sync() {
      const allOpen = steps.every(function (step) { return step.open; });
      button.textContent = allOpen ? 'Collapse all' : 'Expand all';
    }

    button.addEventListener('click', function () {
      const open = !steps.every(function (step) { return step.open; });
      steps.forEach(function (step) { step.open = open; });
      sync();
    });
    steps.forEach(function (step) { step.addEventListener('toggle', sync); });
    button.hidden = false;
    sync();
  });

  // Highlight the sidebar job that is currently on screen
  const nav = document.querySelector('.jobs-nav');
  const navLinks = Array.from(nav.querySelectorAll('a[href^="#"]'));
  const sections = navLinks
    .map(function (link) { return document.querySelector(link.getAttribute('href')); })
    .filter(Boolean);

  // On narrow screens the nav is a horizontal strip; keep the current job visible in it
  function revealInNav(link) {
    if (nav.scrollWidth <= nav.clientWidth) return;
    const left = link.offsetLeft - nav.offsetLeft;
    const right = left + link.offsetWidth;
    if (left < nav.scrollLeft || right > nav.scrollLeft + nav.clientWidth) {
      nav.scrollTo({ left: Math.max(left - 16, 0) });
    }
  }

  function setCurrent(id) {
    navLinks.forEach(function (link) {
      if (link.getAttribute('href') === '#' + id) {
        link.setAttribute('aria-current', 'true');
        revealInNav(link);
      } else {
        link.removeAttribute('aria-current');
      }
    });
  }

  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) setCurrent(entry.target.id);
        });
      },
      { rootMargin: '-30% 0px -60% 0px' }
    );
    sections.forEach(function (section) { observer.observe(section); });
  }

  window.addEventListener('load', function () {
    document.getElementById('render-time').textContent = Math.round(performance.now()) + 'ms';
    document.querySelector('.render-note').hidden = false;
  });
})();
