document.addEventListener("DOMContentLoaded", function () {
  const STORAGE_KEY = "laperbox_keranjang";

  const fotoProduk = document.getElementById("fotoProduk");
  const namaProduk = document.getElementById("namaProduk");
  const hargaSatuanEl = document.getElementById("hargaSatuan");
  const paketTerpilihEl = document.getElementById("paketTerpilih");
  const btnMinus = document.getElementById("btnMinus");
  const btnPlus = document.getElementById("btnPlus");
  const inputJumlah = document.getElementById("inputJumlah");
  const stokProdukEl = document.getElementById("stokProduk");
  const inputCatatan = document.getElementById("inputCatatan");
  const subtotalTampil = document.getElementById("subtotalTampil");
  const btnTambahKeranjang = document.getElementById("btnTambahKeranjang");
  const badgeKeranjang = document.getElementById("badgeKeranjang");
  const paketButtons = document.querySelectorAll(".paket-btn");

  function formatRupiah(angka) {
    return "Rp" + angka.toLocaleString("id-ID");
  }

  function ambilKeranjang() {
    const data = localStorage.getItem(STORAGE_KEY);
    return data ? JSON.parse(data) : [];
  }

  function simpanKeranjang(data) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  }

  function getHargaAktif() {
    return parseInt(hargaSatuanEl.dataset.harga, 10) || 0;
  }

  function getStokAktif() {
    return parseInt(stokProdukEl.textContent, 10) || 1;
  }

  function updateBadge() {
    const keranjang = ambilKeranjang();
    let totalQty = 0;

    for (let i = 0; i < keranjang.length; i++) {
      totalQty += keranjang[i].qty;
    }

    badgeKeranjang.textContent = totalQty;
  }

  function updateSubtotal() {
    const stok = getStokAktif();
    let qty = parseInt(inputJumlah.value, 10);

    if (isNaN(qty) || qty < 1) {
      qty = 1;
    } else if (qty > stok) {
      qty = stok;
    }

    inputJumlah.value = qty;
    const total = getHargaAktif() * qty;
    subtotalTampil.textContent = formatRupiah(total);
  }

  // Pilihan paket promo
  paketButtons.forEach(function (btn) {
    btn.addEventListener("click", function () {
      paketButtons.forEach(function (item) {
        item.classList.remove("active");
      });
      btn.classList.add("active");

      const namaPaket = btn.dataset.paket;
      const hargaPaket = parseInt(btn.dataset.harga, 10) || 0;

      paketTerpilihEl.textContent = namaPaket;
      hargaSatuanEl.dataset.harga = hargaPaket;
      hargaSatuanEl.textContent = formatRupiah(hargaPaket);
      updateSubtotal();
    });
  });

  // Kurang & tambah jumlah
  btnMinus.addEventListener("click", function () {
    let qty = parseInt(inputJumlah.value, 10) || 1;
    if (qty > 1) {
      inputJumlah.value = qty - 1;
      updateSubtotal();
    }
  });

  btnPlus.addEventListener("click", function () {
    const stok = getStokAktif();
    let qty = parseInt(inputJumlah.value, 10) || 1;
    if (qty < stok) {
      inputJumlah.value = qty + 1;
      updateSubtotal();
    }
  });

  inputJumlah.addEventListener("input", updateSubtotal);
  inputJumlah.addEventListener("change", updateSubtotal);

  // Kirim data ke keranjang
  btnTambahKeranjang.addEventListener("click", function () {
    const qty = parseInt(inputJumlah.value, 10);
    const stok = getStokAktif();
    const catatan = inputCatatan.value.trim();

    if (isNaN(qty) || qty < 1 || qty > stok) {
      alert("Jumlah harus antara 1 sampai " + stok);
      return;
    }

    const itemBaru = {
      nama: namaProduk.textContent.trim(),
      paket: paketTerpilihEl.textContent.trim(),
      foto: fotoProduk.getAttribute("src"),
      harga: getHargaAktif(),
      qty: qty,
      catatan: catatan,
    };

    const keranjang = ambilKeranjang();
    const indexAda = keranjang.findIndex(
      (item) =>
        item.nama === itemBaru.nama &&
        item.paket === itemBaru.paket &&
        item.catatan === itemBaru.catatan,
    );

    if (indexAda !== -1) {
      keranjang[indexAda].qty += qty;
    } else {
      keranjang.push(itemBaru);
    }

    simpanKeranjang(keranjang);
    updateBadge();

    inputJumlah.value = 1;
    inputCatatan.value = "";
    updateSubtotal();
  });

  updateBadge();
  updateSubtotal();
});

$("#btnKeranjang").on("click", function () {
  window.location.href = "/keranjang.html";
});

