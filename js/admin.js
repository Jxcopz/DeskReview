/* DeskReview - Product management */
'use strict';

const INITIAL_PRODUCTS = Array.isArray(window.DESKREVIEW_INITIAL_PRODUCTS)
  ? window.DESKREVIEW_INITIAL_PRODUCTS
  : [];
const TEMP_PRODUCTS_KEY = 'deskreview-products-session-transfer';

const form = document.querySelector('#admin-form');
const tableBody = document.querySelector('#admin-table-body');
const formTitle = document.querySelector('#admin-form-title');
const showFormButton = document.querySelector('#show-admin-form');
const cancelButtons = document.querySelectorAll(
  '#cancel-admin-form, #cancel-admin-form-bottom'
);

// Changes stay in this page's memory and reset when the page is reloaded.
let products = loadProducts();

/** Get a form control by its name without relying on named properties. */
function getField(name) {
  return form?.querySelector(`[name="${name}"]`) ?? null;
}

/** Read products from the bundled data for this page session. */
function loadProducts() {
  try {
    return [...INITIAL_PRODUCTS];

    /* Persistent storage intentionally disabled. */
  } catch (error) {
    console.error('โหลดข้อมูลสินค้าไม่สำเร็จ:', error);
    return [...INITIAL_PRODUCTS];
  }
}

/** Keep this compatibility hook as a no-op; data is memory-only. */
function saveProducts() {
  try {
    return true;
  } catch (error) {
    console.error('บันทึกข้อมูลสินค้าไม่สำเร็จ:', error);
    showMessage('บันทึกไม่สำเร็จ เบราว์เซอร์อาจปิดกั้น Local Storage หรือพื้นที่จัดเก็บเต็ม', 'error');
    return false;
  }
}

/** Make the current in-memory list available to the next public page load. */
function shareProductsWithPublicPage() {
  try {
    sessionStorage.setItem(TEMP_PRODUCTS_KEY, JSON.stringify(products));
  } catch (error) {
    console.warn('ส่งข้อมูลสินค้าไปหน้าหลักไม่สำเร็จ:', error);
  }
}

/** Show a status message above the product form. */
function showMessage(message, type = 'success') {
  let messageBox = document.querySelector('#admin-message');

  if (!messageBox) {
    messageBox = document.createElement('p');
    messageBox.id = 'admin-message';
    messageBox.setAttribute('role', 'status');
    messageBox.setAttribute('aria-live', 'polite');
    messageBox.style.cssText = 'margin:16px 0;padding:12px 16px;border-radius:10px;font-size:13px;';
    tableBody?.closest('.table-wrap')?.before(messageBox);
  }

  messageBox.textContent = message;
  messageBox.style.background = type === 'error' ? '#fef2f2' : '#ecfdf5';
  messageBox.style.color = type === 'error' ? '#b91c1c' : '#047857';
}

/** Escape text before inserting it into an HTML template. */
function escapeHTML(value) {
  const replacements = {
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
  };

  return String(value ?? '').replace(/[&<>"']/g, character => replacements[character]);
}

/** Allow only safe image URLs or relative asset paths. */
function getSafeImageUrl(value) {
  const imageUrl = String(value ?? '').trim();

  if (!imageUrl) {
    return 'https://placehold.co/100x100?text=No+Image';
  }

  if (/^(https?:\/\/|assets\/|\.\/|\/)/i.test(imageUrl)) {
    return imageUrl;
  }

  return 'https://placehold.co/100x100?text=No+Image';
}

/** Format a number as Thai Baht. */
function formatPrice(value) {
  return new Intl.NumberFormat('th-TH', {
    style: 'currency',
    currency: 'THB',
    maximumFractionDigits: 0
  }).format(Number(value) || 0);
}

/** Render the current product list in the management table. */
function renderProducts() {
  if (!tableBody) return;

  if (products.length === 0) {
    tableBody.innerHTML = '<tr><td colspan="5">ยังไม่มีสินค้า</td></tr>';
    return;
  }

  tableBody.innerHTML = products.map(product => `
    <tr>
      <td>
        <div class="table-product">
          <img src="${escapeHTML(getSafeImageUrl(product.image))}" alt="" loading="lazy">
          <span>${escapeHTML(product.name)}<br><small>${escapeHTML(product.brand)}</small></span>
        </div>
      </td>
      <td>${escapeHTML(product.category)}</td>
      <td>${formatPrice(product.price)}</td>
      <td>★ ${Number(product.rating || 0).toFixed(1)}</td>
      <td>
        <div class="table-actions">
          <button type="button" data-edit="${escapeHTML(product.id)}">แก้ไข</button>
          <button class="delete-button" type="button" data-delete="${escapeHTML(product.id)}">ลบ</button>
        </div>
      </td>
    </tr>
  `).join('');
}

/** Reset and hide the product form. */
function closeForm() {
  if (!form) return;

  form.reset();
  getField('id').value = '';
  getField('rating').value = '5';
  form.hidden = true;

  if (formTitle) {
    formTitle.textContent = 'เพิ่มสินค้าใหม่';
  }
}

/** Open the form and populate it with an existing product. */
function editProduct(productId) {
  const product = products.find(item => String(item.id) === String(productId));
  if (!product || !form) return;

  const fieldNames = [
    'id', 'name', 'brand', 'category', 'price', 'rating',
    'image', 'videoUrl', 'shortDesc', 'desc'
  ];

  fieldNames.forEach(name => {
    const field = getField(name);
    if (field) field.value = product[name] ?? '';
  });

  getField('isFeatured').checked = Boolean(product.isFeatured);
  getField('weeklyPick').checked = Boolean(product.weeklyPick);

  formTitle.textContent = 'แก้ไขสินค้า';
  form.hidden = false;
  form.scrollIntoView({ behavior: 'smooth', block: 'center' });
}

/** Build a product object from the form fields. */
function getProductFromForm() {
  const productId = getField('id').value || createProductId();
  const existingProduct = products.find(item => String(item.id) === productId);

  return {
    id: productId,
    name: getField('name').value.trim(),
    brand: getField('brand').value.trim().toUpperCase(),
    category: getField('category').value,
    price: Number(getField('price').value),
    rating: Number(getField('rating').value || 0),
    image: getField('image').value.trim(),
    videoUrl: getField('videoUrl').value.trim(),
    shortDesc: getField('shortDesc').value.trim(),
    desc: getField('desc').value.trim(),
    isFeatured: getField('isFeatured').checked,
    weeklyPick: getField('weeklyPick').checked,
    specs: existingProduct?.specs ?? []
  };
}

/** Generate a unique product ID. */
function createProductId() {
  if (window.crypto?.randomUUID) {
    return window.crypto.randomUUID();
  }

  return `product-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

/** Add a product or update the selected product. */
function handleFormSubmit(event) {
  event.preventDefault();

  if (!form.reportValidity()) return;

  const product = getProductFromForm();
  const isEditing = products.some(item => String(item.id) === product.id);

  if (isEditing) {
    products = products.map(item =>
      String(item.id) === product.id ? product : item
    );
  } else {
    products = [product, ...products];
  }

  shareProductsWithPublicPage();
  renderProducts();
  closeForm();
  showMessage(isEditing ? 'แก้ไขข้อมูลสินค้าเรียบร้อยแล้ว' : 'เพิ่มสินค้าเรียบร้อยแล้ว');
}

/** Handle edit and delete button clicks in the table. */
function handleTableClick(event) {
  const target = event.target;
  if (!(target instanceof Element)) return;

  const editButton = target.closest('[data-edit]');
  const deleteButton = target.closest('[data-delete]');

  if (editButton) {
    editProduct(editButton.dataset.edit);
    return;
  }

  if (!deleteButton) return;

  const productId = deleteButton.dataset.delete;
  const product = products.find(item => String(item.id) === productId);
  if (!product) return;

  if (!window.confirm(`ต้องการลบสินค้า “${product.name}” หรือไม่?`)) return;

  products = products.filter(item => String(item.id) !== productId);

  shareProductsWithPublicPage();
  renderProducts();
  showMessage('ลบสินค้าเรียบร้อยแล้ว');
}

/** Initialize the product management page. */
function initializeAdminPage() {
  if (!form || !tableBody) return;

  const notice = document.querySelector('.admin-notice');
  if (notice) {
    notice.textContent = 'ข้อมูลที่เพิ่ม แก้ไข หรือลบจะอยู่เฉพาะในหน่วยความจำของหน้านี้เท่านั้น เมื่อรีโหลดหรือปิดหน้า ข้อมูลจะกลับเป็นค่าเริ่มต้น';
  }

  showFormButton?.addEventListener('click', () => {
    closeForm();
    form.hidden = false;
    formTitle.textContent = 'เพิ่มสินค้าใหม่';
    form.scrollIntoView({ behavior: 'smooth', block: 'center' });
  });

  cancelButtons.forEach(button => {
    button.addEventListener('click', closeForm);
  });

  form.addEventListener('submit', handleFormSubmit);
  tableBody.addEventListener('click', handleTableClick);

  renderProducts();
}

initializeAdminPage();
