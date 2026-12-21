// Wall of Innovations — page interactions.
// Usually you only need to edit index.html and styles.css.
(() => {
  'use strict';

  const cards = [...document.querySelectorAll('.project')];
  const filters = [...document.querySelectorAll('.filter')];
  const search = document.getElementById('project-search');
  const count = document.getElementById('result-count');
  const empty = document.getElementById('empty-state');
  const dialog = document.getElementById('project-dialog');
  const details = document.getElementById('dialog-body');
  const feature = document.querySelector('.feature');

  const readText = (parent, selector) =>
    parent.querySelector(selector)?.textContent.trim().replace(/\s+/g, ' ') || '';

  let filter = 'All';
  let previousFocus = null;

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
      // Preserve the final value for the optional details dialog.
      element.dataset.metricFinal = element.textContent.trim();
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

  // Create safe text and links for the project details popup.
  function elem(tag, className, text) {
    const element = document.createElement(tag);
    if (className) element.className = className;
    if (text) element.textContent = text;
    return element;
  }

  function link(text, url, primary) {
    const anchor = elem('a', 'button' + (primary ? ' primary' : ''), text + ' ↗');
    anchor.href = url;
    anchor.target = '_blank';
    anchor.rel = 'noopener noreferrer';
    return anchor;
  }

  // The Green Ink popup reads the same description and growth numbers from
  // the featured card. Edit those numbers once in index.html.
  function featuredDescription() {
    const intro = readText(feature, '.feature-intro');
    const growth = readText(feature, '.growth-summary');
    const metrics = [...feature.querySelectorAll('.proof-item')].map(item => {
      return (item.querySelector('strong')?.dataset.metricFinal || readText(item, 'strong')) + ' ' + readText(item, 'span').toLowerCase();
    });
    const metricText = metrics.length > 1
      ? metrics.slice(0, -1).join(', ') + ' and ' + metrics[metrics.length - 1]
      : metrics.join('');
    return [intro, growth.replace(/:$/, '') + (metricText ? ' ' + metricText + '.' : '')]
      .filter(Boolean).join(' ');
  }

  function openDialog(button) {
    previousFocus = button;
    details.replaceChildren();
    let title, description, kind, category, readme, prototype, img;

    if (button.id === 'greenink-details') {
      title = readText(feature, 'h2');
      description = featuredDescription();
      kind = 'Live product';
      category = 'EdTech';
      prototype = feature.querySelector('.feature-actions a').href;
      img = feature.querySelector('.feature-device img');
    } else {
      const card = button.closest('.project');
      title = readText(card, 'h3');
      description = readText(card, '.card-body p');
      kind = card.dataset.type;
      category = card.dataset.category;
      readme = card.querySelector('.case-link').href;
      prototype = card.querySelector('.prototype-link')?.href;
      img = card.querySelector('img');
    }

    const tags = elem('div', 'tags');
    tags.append(elem('span', 'status', kind), elem('span', 'category', category));
    details.append(tags, elem('h2', '', title), elem('p', '', description));
    details.querySelector('h2').id = 'dialog-title';

    if (img && !img.closest('.project-media')?.classList.contains('img-error')) {
      const picture = elem('img', '');
      picture.src = img.currentSrc || img.src;
      picture.alt = img.alt;
      picture.addEventListener('error', () => picture.remove());
      if (img.dataset.solutionCrop === 'after') {
        const crop = elem('div', 'solution-preview');
        crop.append(picture);
        details.append(crop);
      } else {
        details.append(picture);
      }
    }

    if (kind !== 'Live product') {
      const intro = kind === 'Knowledge sharing' || kind === 'Learning'
        ? 'Knowledge-sharing resource.' : kind === 'Others'
        ? 'Independent portfolio project.' : 'Independent portfolio case study.';
      details.append(elem('p', '', intro +
        ' See the original repository for the full context and supporting material.'));
    }

    const actions = elem('div', 'actions');
    if (prototype) {
      actions.append(link(kind === 'Live product' ? 'Open Green Ink' : 'Open prototype',
        prototype, true));
    }
    if (readme) actions.append(link(kind === 'Case study' || kind === 'Prototype' ? 'Read original case study' : 'Read on GitHub', readme, !prototype));
    details.append(actions);

    if (typeof dialog.showModal === 'function') dialog.showModal();
    else dialog.open = true;

    document.getElementById('close-dialog').focus();
  }

  document.querySelectorAll('[data-details]').forEach(button =>
    button.addEventListener('click', () => openDialog(button))
  );
  document.getElementById('close-dialog').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', event => {
    if (event.target === dialog) dialog.close();
  });
  dialog.addEventListener('close', () => previousFocus?.focus());

  // If an asset is removed or its filename is incorrect, show clean fallback text.
  document.querySelectorAll('.project-media img').forEach(img => {
    const fail = () => img.closest('.project-media').classList.add('img-error');
    img.addEventListener('error', fail);
    if (img.complete && img.naturalWidth === 0) fail();
  });

  update();
})();
