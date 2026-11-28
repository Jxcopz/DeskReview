/* DeskReview public page interactions */
'use strict';
const productGrid = document.querySelector('#product-grid');
const searchInput = document.querySelector('#product-search');
const searchForm = document.querySelector('#search-form');
const categoryButtons = document.querySelectorAll('[data-category-filter]');
const emptyState = document.querySelector('#empty-state');
const resultsCount = document.querySelector('#results-count');
const productDialog = document.querySelector('#product-dialog');
const dialogContent = document.querySelector('#product-dialog-content');
const TEMP_PRODUCTS_KEY = 'deskreview-products-session-transfer';
let activeCategory = 'all';
// Receive the admin list once, then clear it so reloading this page resets it.
let products = loadProductsForPublicPage();

function loadProductsForPublicPage() {
    const initialProducts = Array.isArray(window.DESKREVIEW_INITIAL_PRODUCTS)
        ? [...window.DESKREVIEW_INITIAL_PRODUCTS]
        : [];

    try {
        const transferredData = sessionStorage.getItem(TEMP_PRODUCTS_KEY);
        sessionStorage.removeItem(TEMP_PRODUCTS_KEY);
        const transferredProducts = JSON.parse(transferredData);
        return Array.isArray(transferredProducts) ? transferredProducts : initialProducts;
    } catch (error) {
        sessionStorage.removeItem(TEMP_PRODUCTS_KEY);
        return initialProducts;
    }
}

function escapeHTML(value) { return String(value).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); }

function formatPrice(value) { return new Intl.NumberFormat('th-TH', { style: 'currency', currency: 'THB', maximumFractionDigits: 0 }).format(Number(value) || 0); }

function renderProductCards() { productGrid.innerHTML = products.map(p => `<article class="product-card" data-product-card data-id="${escapeHTML(p.id)}" data-category="${escapeHTML(p.category)}" data-search="${escapeHTML(`${p.name} ${p.brand} ${p.shortDesc}`.toLocaleLowerCase('th-TH'))}"><button class="product-image-button" type="button" data-open-product="${escapeHTML(p.id)}" aria-label="ดูรายละเอียด ${escapeHTML(p.name)}"><img class="product-image" src="${escapeHTML(p.image || 'https://placehold.co/640x480/f1f5f9/64748b?text=DeskReview')}" alt="${escapeHTML(p.name)}" loading="lazy"></button><div class="product-content"><div class="product-tags">${p.isFeatured ? '<span class="tag tag-featured">แนะนำ</span>' : ''}${p.weeklyPick ? '<span class="tag tag-weekly">รีวิวประจำสัปดาห์</span>' : ''}</div><p class="eyebrow">${escapeHTML(p.brand)}</p><h3>${escapeHTML(p.name)}</h3><p class="product-desc">${escapeHTML(p.shortDesc)}</p><div class="product-bottom"><strong>${formatPrice(p.price)}</strong><span class="rating">★ ${Number(p.rating || 0).toFixed(1)}</span></div><button class="text-link" type="button" data-open-product="${escapeHTML(p.id)}">ดูรายละเอียด →</button></div></article>`).join(''); filterProducts(); }
function filterProducts() { const q = (searchInput.value || '').normalize('NFC').toLocaleLowerCase('th-TH').trim(); let n = 0; document.querySelectorAll('[data-product-card]').forEach(card => { const show = (activeCategory === 'all' || card.dataset.category === activeCategory) && (!q || card.dataset.search.normalize('NFC').includes(q)); card.hidden = !show; if (show) n++; }); emptyState.hidden = n !== 0; resultsCount.textContent = `พบสินค้า ${n} รายการ`; }
function getYouTubeId(url) { try { const u = new URL(url); if (u.hostname === 'youtu.be') return u.pathname.slice(1); if (u.hostname.endsWith('youtube.com')) return u.searchParams.get('v') || ''; } catch (e) { } return ''; }
function showProduct(id) { const p = products.find(x => String(x.id) === String(id)); if (!p) return; const specs = (p.specs || []).map(x => `<tr><td>${escapeHTML(x.label)}</td><td>${escapeHTML(x.value)}</td></tr>`).join(''); const yt = getYouTubeId(p.videoUrl); const q = encodeURIComponent(p.name); dialogContent.innerHTML = `<div class="dialog-product"><img src="${escapeHTML(p.image || 'https://placehold.co/640x480/f1f5f9/64748b?text=DeskReview')}" alt="${escapeHTML(p.name)}"><div><p class="eyebrow">${escapeHTML(p.brand)}</p><h2>${escapeHTML(p.name)}</h2><p>${escapeHTML(p.desc || p.shortDesc)}</p><div class="dialog-price">${formatPrice(p.price)}</div><p class="rating">★ ${Number(p.rating || 0).toFixed(1)} / 5</p>${specs ? `<table class="spec-table"><tbody>${specs}</tbody></table>` : ''}<div class="dialog-links"><a href="https://shopee.co.th/search?keyword=${q}" target="_blank" rel="noopener noreferrer">ค้นหาบน Shopee ↗</a><a href="https://www.lazada.co.th/catalog/?q=${q}" target="_blank" rel="noopener noreferrer">ค้นหาบน Lazada ↗</a>${yt ? `<a href="https://www.youtube.com/watch?v=${yt}" target="_blank" rel="noopener noreferrer">ดูวิดีโอรีวิว ↗</a>` : ''}</div></div></div>`; productDialog.showModal(); }
searchInput.addEventListener('input', filterProducts); searchForm.addEventListener('submit', e => { e.preventDefault(); filterProducts(); });
categoryButtons.forEach(b => b.addEventListener('click', () => { activeCategory = b.dataset.categoryFilter; categoryButtons.forEach(x => { const on = x === b; x.classList.toggle('is-active', on); x.setAttribute('aria-pressed', String(on)); }); filterProducts(); }));
productGrid.addEventListener('click', e => { const b = e.target.closest('[data-open-product]'); if (b) showProduct(b.dataset.openProduct); });
document.querySelectorAll('[data-close-dialog]').forEach(b => b.addEventListener('click', () => productDialog.close())); productDialog.addEventListener('click', e => { if (e.target === productDialog) productDialog.close(); });
// Initial product cards are rendered from the shared product data so admin changes appear on the public page.
renderProductCards();
