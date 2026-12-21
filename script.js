// Wall of Innovations — page interactions.
// Usually you only need to edit index.html and styles.css.
(() => {
  'use strict';

  const cards = [...document.querySelectorAll('.project')];
  const filters = [...document.querySelectorAll('.filter')];
  const search = document.getElementById('project-search');
  const count = document.getElementById('result-count');
  const empty = document.getElementById('empty-state');
  const feature = document.querySelector('.feature');

  const readText = (parent, selector) =>
    parent.querySelector(selector)?.textContent.trim().replace(/\s+/g, ' ') || '';

  let filter = 'All';

  // Read project titles and descriptions from HTML so edits automatically
  // appear in search. Update the totals when the project collection changes.
  const summary = document.querySelectorAll('.stats .stat strong');
  if (summary.length >= 2) {
    summary[0].textContent = String(cards.length);
    summary[1].textContent = String(cards.filter(card => card.querySelector('.prototype-link.open')).length);
  }

  // Animate the Green Ink growth figures once, when they enter the viewport.
  // The final values are read from the static HTML; no live data is fetched.
  const proof = feature?.querySelector('.product-proof');
  const growthMetrics = [...(proof?.querySelectorAll('.proof-item strong') || [])]
    .map(element => {
      const number = element.firstChild;
      const finalText = number?.nodeType === Node.TEXT_NODE ? number.nodeValue.trim() : '';
      const target = Number(finalText.replace(/,/g, ''));
      if (!/^\d[\d,]*$/.test(finalText) || !Number.isSafeInteger(target)) return null;
      return { number, finalText, target };
    }).filter(Boolean);

  if (proof && growthMetrics.length && 'IntersectionObserver' in window &&
      !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const formatter = new Intl.NumberFormat('en-US');
    const duration = 1450;
    const observer = new IntersectionObserver(entries => {
      if (!entries.some(entry => entry.isIntersecting)) return;
      observer.disconnect();
      growthMetrics.forEach(metric => { metric.number.nodeValue = '0'; });
      let start;
      function frame(now) {
        start ??= now;
        const progress = Math.min((now - start) / duration, 1);
        const eased = 1 - Math.pow(1 - progress, 3);
        growthMetrics.forEach(metric => {
          metric.number.nodeValue = progress === 1
            ? metric.finalText
            : formatter.format(Math.min(metric.target, Math.floor(metric.target * eased)));
        });
        if (progress < 1) requestAnimationFrame(frame);
      }
      requestAnimationFrame(frame);
    }, { threshold: 0.2 });
    observer.observe(proof);
  }

  function update() {
    const terms = search.value.toLowerCase().trim().split(/\s+/).filter(Boolean);
    let shown = 0;

    cards.forEach(card => {
      const hasPrototype = Boolean(card.querySelector('.prototype-link.open'));
      const text = [
        readText(card, 'h3'),
        readText(card, '.card-body p'),
        card.dataset.category,
        card.dataset.type,
        hasPrototype ? 'interactive prototypes prototype' : ''
      ].join(' ').toLowerCase();
      const visible =
        (filter === 'All' || (filter === 'Case studies & prototypes'
          ? card.dataset.type === 'Case study' || hasPrototype
          : filter === 'Prototype' ? hasPrototype : card.dataset.type === filter)) &&
        terms.every(term => text.includes(term));

      card.hidden = !visible;
      if (visible) shown++;
    });

    count.textContent = shown + ' of ' + cards.length + ' projects';
    empty.hidden = shown !== 0;
  }

  filters.forEach(button => {
    button.addEventListener('click', () => {
      filter = button.dataset.filter;
      filters.forEach(item =>
        item.setAttribute('aria-pressed', String(item === button))
      );
      update();
    });
  });

  search.addEventListener('input', update);
  document.getElementById('clear-search').addEventListener('click', () => {
    search.value = '';
    filter = 'All';
    filters.forEach(button =>
      button.setAttribute('aria-pressed', String(button.dataset.filter === 'All'))
    );
    update();
    search.focus();
  });

  // If an asset is removed or its filename is incorrect, show clean fallback text.
  document.querySelectorAll('.project-media img').forEach(img => {
    const fail = () => img.closest('.project-media').classList.add('img-error');
    img.addEventListener('error', fail);
    if (img.complete && img.naturalWidth === 0) fail();
  });

  update();
})();
