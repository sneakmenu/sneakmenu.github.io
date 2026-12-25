// Sneak Menu site config
const PAYPAL_EMAIL = 'ebonejohnson93@gmail.com'; // PayPal receiving email
const DISCORD_INVITE = 'https://discord.gg/5rhjgWnXMC'; // Official Sneak Menu Discord invite
const CONTACT_EMAIL = 'joshworlddigitalllc@gmail.com';

function getSelectedPlan(productCard) {
  const selected = productCard.querySelector('.plan-option.selected');
  return {
    plan: selected ? selected.dataset.plan : 'Monthly',
    price: selected ? selected.dataset.price : '27.99'
  };
}

function updateBuyButtons() {
  document.querySelectorAll('.product-card').forEach(card => {
    const btn = card.querySelector('.buy-btn');
    const { plan, price } = getSelectedPlan(card);
    const label = btn.querySelector('.btn-label');
    if (label) label.textContent = `Buy Now - $${price}`;
  });
}

function openCheckout(product, plan, price) {
  document.getElementById('summaryProduct').textContent = product;
  document.getElementById('summaryPlan').textContent = plan;
  document.getElementById('summaryTotal').textContent = `$${price} USD`;
  const modal = document.getElementById('checkoutModal');
  modal.classList.add('open');
  modal.setAttribute('aria-hidden', 'false');
  document.body.style.overflow = 'hidden';
}

function closeCheckout() {
  const modal = document.getElementById('checkoutModal');
  modal.classList.remove('open');
  modal.setAttribute('aria-hidden', 'true');
  document.body.style.overflow = '';
}

document.addEventListener('DOMContentLoaded', () => {
  // Year
  const y = document.getElementById('year');
  if (y) y.textContent = new Date().getFullYear();

  // Contact links
  const discord = document.getElementById('discordLink');
  if (discord && DISCORD_INVITE && !DISCORD_INVITE.includes('REPLACE_ME')) {
    discord.href = DISCORD_INVITE;
  }

  // Visitor counter (visible next to logo)
  const viewEl = document.getElementById('viewCount');
  if (viewEl) {
    const domain = 'sneakmenu.store';
    const countedKey = 'sneakmenu_view_counted';
    const local = ['localhost', '127.0.0.1'].includes(window.location.hostname);
    const sendVisit = async (countIt) => {
      try {
        const controller = new AbortController();
        const timer = setTimeout(() => controller.abort(), 5000);
        const opts = countIt
          ? {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ domain, page_path: window.location.pathname || '/', page_title: document.title, referrer: document.referrer })
            }
          : {};
        const res = await fetch(`https://visitor.6developer.com/visit?domain=${encodeURIComponent(domain)}`, { ...opts, signal: controller.signal });
        clearTimeout(timer);
        const data = await res.json();
        if (typeof data.totalCount === 'number') viewEl.textContent = `Views: ${data.totalCount.toLocaleString()}`;
      } catch (_) {
        viewEl.textContent = 'Views: —';
      }
    };
    const shouldCount = !local && !sessionStorage.getItem(countedKey);
    if (shouldCount) sessionStorage.setItem(countedKey, '1');
    sendVisit(shouldCount);
  }

  // Holiday snow (lightweight)
  const snow = document.getElementById('snow');
  if (snow) {
    const chars = ['❄', '❅', '❆', '✦'];
    const flakes = 48;
    for (let i = 0; i < flakes; i++) {
      const f = document.createElement('span');
      f.className = 'snowflake';
      f.textContent = chars[i % chars.length];
      f.style.left = Math.random() * 100 + 'vw';
      f.style.animationDuration = (7 + Math.random() * 10) + 's';
      f.style.animationDelay = (Math.random() * 10) + 's';
      f.style.fontSize = (10 + Math.random() * 14) + 'px';
      f.style.opacity = (0.35 + Math.random() * 0.55).toFixed(2);
      snow.appendChild(f);
    }
  }

  // Festive letters on main hero title (safe, text-only)
  const hero = document.querySelector('.holiday-hero-title');
  if (hero) {
    const walker = document.createTreeWalker(hero, NodeFilter.SHOW_TEXT, {
      acceptNode(node) {
        if (!node.nodeValue || !node.nodeValue.trim()) return NodeFilter.FILTER_REJECT;
        if (node.parentElement && node.parentElement.closest('.xmas-tree')) return NodeFilter.FILTER_REJECT;
        return NodeFilter.FILTER_ACCEPT;
      }
    });
    const nodes = [];
    while (walker.nextNode()) nodes.push(walker.currentNode);
    let letterIndex = 0;
    nodes.forEach(node => {
      const frag = document.createDocumentFragment();
      for (const ch of node.nodeValue) {
        if (/[A-Za-z]/.test(ch) && letterIndex % 5 === 0) {
          const span = document.createElement('span');
          span.className = 'festive-letter ' + (letterIndex % 10 === 0 ? 'alt' : '');
          span.textContent = ch;
          frag.appendChild(span);
        } else {
          frag.appendChild(document.createTextNode(ch));
        }
        if (/[A-Za-z]/.test(ch)) letterIndex++;
      }
      node.parentNode.replaceChild(frag, node);
    });
  }

  // Plan selection
  document.querySelectorAll('.plan-options').forEach(group => {
    group.addEventListener('click', (e) => {
      const btn = e.target.closest('.plan-option');
      if (!btn) return;
      group.querySelectorAll('.plan-option').forEach(b => b.classList.remove('selected'));
      btn.classList.add('selected');
      updateBuyButtons();
    });
  });

  // Buy buttons
  document.querySelectorAll('.buy-btn').forEach(btn => {
    // wrap text for dynamic update
    if (!btn.querySelector('.btn-label')) {
      const arrow = btn.querySelector('.btn-arrow');
      btn.innerHTML = '<span class="btn-label">Buy Now</span> <span class="btn-arrow">&rarr;</span>';
    }
    btn.addEventListener('click', () => {
      const card = btn.closest('.product-card');
      const product = btn.dataset.product;
      const { plan, price } = getSelectedPlan(card);
      openCheckout(product, plan, price);
    });
  });

  updateBuyButtons();

  // Modal controls
  document.getElementById('modalClose').addEventListener('click', closeCheckout);
  document.getElementById('modalBackdrop').addEventListener('click', closeCheckout);
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeCheckout();
  });

  // PayPal checkout
  document.getElementById('paypalBtn').addEventListener('click', () => {
    const product = document.getElementById('summaryProduct').textContent;
    const plan = document.getElementById('summaryPlan').textContent;
    const total = document.getElementById('summaryTotal').textContent.replace(/[^0-9.]/g, '');
    const contact = document.getElementById('customerContact').value.trim();
    const itemName = `${product} - ${plan} (XMAS25 25% OFF)`;
    const custom = contact ? `Contact: ${contact} | Promo: XMAS25` : 'Promo: XMAS25';

    const url = new URL('https://www.paypal.com/cgi-bin/webscr');
    url.searchParams.set('cmd', '_xclick');
    url.searchParams.set('business', PAYPAL_EMAIL);
    url.searchParams.set('item_name', itemName);
    url.searchParams.set('amount', total);
    url.searchParams.set('currency_code', 'USD');
    url.searchParams.set('no_shipping', '1');
    url.searchParams.set('return', window.location.href.split('#')[0] + '#thankyou');
    url.searchParams.set('cancel_return', window.location.href.split('#')[0] + '#products');
    url.searchParams.set('custom', custom);

    window.open(url.toString(), '_blank', 'noopener');
  });

  // Smooth scroll for in-page anchors (fallback safe)
  document.querySelectorAll('a[href^="#"]').forEach(a => {
    a.addEventListener('click', (e) => {
      const id = a.getAttribute('href');
      if (!id || id === '#') return;
      const target = document.querySelector(id);
      if (target) {
        e.preventDefault();
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        history.pushState(null, '', id);
      }
    });
  });
});

