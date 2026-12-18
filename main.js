
import './style.css';

// FORMAT RUPIAH
const formatRupiah = (number) => {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0
  }).format(number);
};

// MOBILE MENU
const menuBtn = document.getElementById('menu-btn');
const mobileMenu = document.getElementById('mobile-menu');

if (menuBtn && mobileMenu) {
  menuBtn.addEventListener('click', () => {
    mobileMenu.classList.toggle('hidden');

    const isExpanded = !mobileMenu.classList.contains('hidden');
    menuBtn.setAttribute('aria-expanded', isExpanded);
    menuBtn.textContent = isExpanded ? '×' : '☰';
  });

  document.querySelectorAll('.mobile-link').forEach(link => {
    link.addEventListener('click', () => {
      mobileMenu.classList.add('hidden');
      menuBtn.setAttribute('aria-expanded', 'false');
      menuBtn.textContent = '☰';
    });
  });
}

// SMOOTH SCROLL
document.querySelectorAll('a[href^="#"]').forEach(link => {
  link.addEventListener('click', function (e) {
    const href = this.getAttribute('href');

    if (!href || href === '#') return;

    const target = document.querySelector(href);

    if (target) {
      e.preventDefault();
      target.scrollIntoView({ behavior: 'smooth' });
    }
  });
});

// REVEAL ANIMATION
const revealElements = document.querySelectorAll('.reveal');

if ('IntersectionObserver' in window) {
  const revealObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        revealObserver.unobserve(entry.target);
      }
    });
  }, {
    threshold: 0.1
  });

  revealElements.forEach(element => {
    revealObserver.observe(element);
  });
} else {
  revealElements.forEach(element => {
    element.classList.add('visible');
  });
}

// COPYRIGHT YEAR
const yearElement = document.getElementById('year');

if (yearElement) {
  yearElement.textContent = new Date().getFullYear();
}

// FORM PEMESANAN
const orderForm = document.getElementById('contact-form');
const quantityList = document.getElementById('quantity-list');
const orderTotal = document.getElementById('order-total');

if (orderForm && quantityList && orderTotal) {
  const productChoices = document.querySelectorAll('.product-choice');

  // MENYIMPAN JUMLAH PRODUK
  const savedQuantities = {};

  // MENGAMBIL PRODUK YANG DIPILIH
  function getSelectedProducts() {
    return Array.from(productChoices).filter(product => product.checked);
  }

  // MENAMPILKAN KOLOM JUMLAH PRODUK
  function renderQuantityInputs() {
    const selectedProducts = getSelectedProducts();

    if (selectedProducts.length === 0) {
      quantityList.innerHTML = `
        <p class="text-sm text-stone-400 bg-rose-light rounded-xl p-4">
          Belum ada produk yang dipilih.
        </p>
      `;

      updateOrderTotal();
      return;
    }

    quantityList.innerHTML = selectedProducts.map((product, index) => {
      const price = Number(product.dataset.price);
      const quantity = savedQuantities[product.value] || 1;

      return `
        <div class="flex items-center justify-between gap-4 border border-pink-100 rounded-xl p-4">
          <div class="min-w-0">
            <p class="font-semibold text-sm text-rose-dark">
              ${product.value}
            </p>
            <p class="text-xs text-stone-500 mt-1">
              ${formatRupiah(price)}
            </p>
          </div>

          <div class="flex items-center gap-2 shrink-0">
            <button
              type="button"
              class="quantity-minus w-8 h-8 rounded-full bg-rose-soft text-rose-dark font-bold"
              data-index="${index}"
            >−</button>

            <input
              type="number"
              class="quantity-input w-14 text-center border border-pink-200 rounded-lg py-2 text-sm"
              data-index="${index}"
              data-price="${price}"
              data-product="${product.value}"
              value="${quantity}"
              min="1"
              max="99"
            >

            <button
              type="button"
              class="quantity-plus w-8 h-8 rounded-full bg-rose-main text-white font-bold"
              data-index="${index}"
            >+</button>
          </div>
        </div>
      `;
    }).join('');

    updateOrderTotal();
  }

  // MENGHITUNG TOTAL HARGA
  function updateOrderTotal() {
    let total = 0;

    quantityList.querySelectorAll('.quantity-input').forEach(input => {
      const quantity = Math.max(
        1,
        Math.min(99, Number(input.value) || 1)
      );

      const price = Number(input.dataset.price);

      savedQuantities[input.dataset.product] = quantity;
      total += quantity * price;
    });

    orderTotal.textContent = formatRupiah(total);
  }

  // PERUBAHAN PILIHAN PRODUK
  productChoices.forEach(product => {
    product.addEventListener('change', renderQuantityInputs);
  });

  // TOMBOL TAMBAH DAN KURANG
  quantityList.addEventListener('click', event => {
    const button = event.target.closest(
      '.quantity-plus, .quantity-minus'
    );

    if (!button) return;

    const input = quantityList.querySelector(
      `.quantity-input[data-index="${button.dataset.index}"]`
    );

    if (!input) return;

    let quantity = Number(input.value) || 1;

    if (button.classList.contains('quantity-plus')) {
      quantity = Math.min(99, quantity + 1);
    } else {
      quantity = Math.max(1, quantity - 1);
    }

    input.value = quantity;
    updateOrderTotal();
  });

  // INPUT JUMLAH MANUAL
  quantityList.addEventListener('input', event => {
    if (event.target.classList.contains('quantity-input')) {
      updateOrderTotal();
    }
  });

  quantityList.addEventListener('change', event => {
    if (event.target.classList.contains('quantity-input')) {
      const input = event.target;

      input.value = Math.max(
        1,
        Math.min(99, Number(input.value) || 1)
      );

      updateOrderTotal();
    }
  });

  // KIRIM PESANAN KE WHATSAPP
  orderForm.addEventListener('submit', function (e) {
    e.preventDefault();

    const name = document.getElementById('name')?.value.trim() || '';
    const phone = document.getElementById('phone')?.value.trim() || '';
    const date = document.getElementById('date')?.value || '-';
    const address = document.getElementById('address')?.value.trim() || '-';
    const notes = document.getElementById('notes')?.value.trim() || '-';

    const selectedProducts = getSelectedProducts();

    if (selectedProducts.length === 0) {
      alert('Silakan pilih minimal satu produk atau paket terlebih dahulu.');
      return;
    }

    let total = 0;
    const orderDetails = [];

    selectedProducts.forEach((product, index) => {
      const quantity = savedQuantities[product.value] || 1;
      const price = Number(product.dataset.price);
      const subtotal = price * quantity;

      total += subtotal;

      orderDetails.push(
        `${index + 1}. ${product.value}\n` +
        `Jumlah: ${quantity}\n` +
        `Harga satuan: ${formatRupiah(price)}\n` +
        `Subtotal: ${formatRupiah(subtotal)}`
      );
    });

    const message = `
Halo Maison Délice! Saya ingin melakukan pemesanan.

Nama: ${name}
Nomor WhatsApp: ${phone}

DETAIL PESANAN:
${orderDetails.join('\n\n')}

TOTAL PESANAN: ${formatRupiah(total)}

Tanggal Pengambilan: ${date}
Alamat Pengiriman: ${address}
Catatan Tambahan: ${notes}

Mohon konfirmasi pesanan saya. Terima kasih.
    `;

    const whatsappURL =
      `https://wa.me/6288291601707?text=${encodeURIComponent(message)}`;

    window.open(whatsappURL, '_blank');
  });
}
