document.addEventListener('DOMContentLoaded', () => {
  // 1. Mobile Hamburger Menu Toggle
  const hamburger = document.getElementById('hamburger');
  const navMenu = document.getElementById('nav-menu');
  const navLinks = document.querySelectorAll('.nav-link');

  hamburger.addEventListener('click', () => {
    navMenu.classList.toggle('active');
  });

  navLinks.forEach(link => {
    link.addEventListener('click', () => {
      navMenu.classList.remove('active');
    });
  });

  // 2. Product Size Selection (อัปเดตราคาตามขนาดขวดที่เลือก)
  const productCards = document.querySelectorAll('.product-card');

  productCards.forEach(card => {
    const sizeButtons = card.querySelectorAll('.size-btn');
    const priceDisplay = card.querySelector('.price-value');

    sizeButtons.forEach(btn => {
      btn.addEventListener('click', () => {
        // ลบคลาส active ออกจากปุ่มอื่นในการ์ดเดียวกัน
        sizeButtons.forEach(b => b.classList.remove('active'));
        // เพิ่มคลาส active ให้ปุ่มที่กด
        btn.classList.add('active');
        // อัปเดตตัวเลขราคา
        priceDisplay.textContent = btn.getAttribute('data-price');
      });
    });
  });

  // 3. Shopping Cart State & Functions
  let cart = [];
  const cartCountEl = document.getElementById('cart-count');
  const cartItemsContainer = document.getElementById('cart-items-container');
  const cartTotalEl = document.getElementById('cart-total');
  const toastEl = document.getElementById('toast');

  function showToast(message) {
    toastEl.textContent = message;
    toastEl.classList.add('show');
    setTimeout(() => {
      toastEl.classList.remove('show');
    }, 2500);
  }

  function updateCartUI() {
    // อัปเดตตัวเลขบนปุ่มตะกร้า
    const totalQty = cart.reduce((sum, item) => sum + item.qty, 0);
    cartCountEl.textContent = totalQty;

    // อัปเดตรายการใน Modal
    if (cart.length === 0) {
      cartItemsContainer.innerHTML = '<p class="empty-cart-msg">ยังไม่มีสินค้าในตะกร้า</p>';
      cartTotalEl.textContent = '0';
      return;
    }

    let html = '';
    let totalPrice = 0;

    cart.forEach((item, index) => {
      const subtotal = item.price * item.qty;
      totalPrice += subtotal;

      html += `
        <div class="cart-item">
          <div class="cart-item-info">
            <h4>${item.name}</h4>
            <span>ขนาด: ${item.size} x ${item.qty} ขวด</span>
          </div>
          <div class="cart-item-actions">
            <span class="cart-item-price">${subtotal}.-</span>
            <button type="button" class="remove-item-btn" data-index="${index}" title="ลบรายการ">×</button>
          </div>
        </div>
      `;
    });

    cartItemsContainer.innerHTML = html;
    cartTotalEl.textContent = totalPrice.toLocaleString();

    // ผูก Event ลบสินค้าแต่ละชิ้น
    document.querySelectorAll('.remove-item-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const idx = parseInt(e.target.getAttribute('data-index'), 10);
        cart.splice(idx, 1);
        updateCartUI();
      });
    });
  }

  function addItemToCart(name, size, price) {
    const existingItem = cart.find(item => item.name === name && item.size === size);
    if (existingItem) {
      existingItem.qty += 1;
    } else {
      cart.push({ name, size, price: Number(price), qty: 1 });
    }
    updateCartUI();
    showToast(`เพิ่ม "${name} (${size})" ลงตะกร้าแล้ว`);
  }

  // ปุ่ม "หยิบใส่ตะกร้า" ในการ์ดสินค้า
  document.querySelectorAll('.add-to-cart-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      const card = e.target.closest('.product-card');
      const productName = card.getAttribute('data-product-name');
      const activeSizeBtn = card.querySelector('.size-btn.active');
      const size = activeSizeBtn.getAttribute('data-size');
      const price = activeSizeBtn.getAttribute('data-price');

      addItemToCart(productName, size, price);
    });
  });

  // ปุ่ม "รับโปรโมชั่น / สั่งซื้อเซ็ตนี้"
  const promoOrderBtn = document.getElementById('promo-order-btn');
  if (promoOrderBtn) {
    promoOrderBtn.addEventListener('click', () => {
      addItemToCart('เซ็ตน้ำหอมโปรโมชั่น บี โอ วาย (ครบ 3 กลิ่น)', 'เซ็ตขวดเล็ก 3 ขวด', 499);
      cartModal.classList.add('active');
    });
  }

  // 4. Cart Modal Open / Close / Checkout
  const cartModal = document.getElementById('cart-modal');
  const openCartBtn = document.getElementById('open-cart-btn');
  const closeCartBtn = document.getElementById('close-cart-btn');
  const checkoutBtn = document.getElementById('checkout-btn');

  openCartBtn.addEventListener('click', () => {
    cartModal.classList.add('active');
  });

  closeCartBtn.addEventListener('click', () => {
    cartModal.classList.remove('active');
  });

  cartModal.addEventListener('click', (e) => {
    if (e.target === cartModal) {
      cartModal.classList.remove('active');
    }
  });

  checkoutBtn.addEventListener('click', () => {
    if (cart.length === 0) {
      showToast('กรุณาเลือกสินค้าลงตะกร้าก่อนสั่งซื้อ');
      return;
    }

    const orderSummary = cart
      .map(item => `- ${item.name} (${item.size}) x${item.qty} = ${item.price * item.qty} บาท`)
      .join('\n');
    const total = cart.reduce((sum, item) => sum + item.price * item.qty, 0);

    alert(`ขอบคุณที่สั่งซื้อกับร้าน บี โอ วาย (BOY Perfume)!\n\nสรุปรายการสั่งซื้อ:\n${orderSummary}\n\nยอดชำระทั้งหมด: ${total} บาท\n(ทีมงานจะติดต่อกลับเพื่อยืนยันการจัดส่งทันที)`);

    cart = [];
    updateCartUI();
    cartModal.classList.remove('active');
  });
});