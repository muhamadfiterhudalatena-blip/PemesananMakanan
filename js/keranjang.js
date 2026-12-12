(function () {
  const KEY_KERANJANG = "laperbox_keranjang";
  const KEY_PESANAN = "laperbox_pesanan";

  function formatRp(angka) {
    return "Rp" + Number(angka || 0).toLocaleString("id-ID");
  }

  function ambilData(key) {
    try {
      const raw = localStorage.getItem(key);
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch (e) {
      return [];
    }
  }

  function simpanData(key, value) {
    localStorage.setItem(key, JSON.stringify(value));
  }

  function hapusKeranjang() {
    localStorage.removeItem(KEY_KERANJANG);
  }

  function bersihkanFoto(src) {
    if (!src) return "asset/baso.jpg";
    return String(src)
      .replace(/^(\.\.\/)+/, "")
      .replace(/^\//, "");
  }

  function renderKeranjang() {
    const items = ambilData(KEY_KERANJANG);
    const wadah = document.getElementById("daftarKeranjangMenu");
    const totalQtyEl = document.getElementById("totalQtyKeranjang");
    const totalHargaEl = document.getElementById("totalKeranjangMenu");
    const badgeEl = document.getElementById("badgeKeranjang");

    let totalBayar = 0;
    let totalItem = 0;

    if (!items.length) {
      if (wadah) {
        wadah.innerHTML =
          '<p class="text-muted text-center my-4 mb-0">Belum ada item di keranjang.</p>';
      }
      if (totalQtyEl) totalQtyEl.textContent = "0 item";
      if (totalHargaEl) totalHargaEl.textContent = formatRp(0);
      if (badgeEl) badgeEl.textContent = "0";
      return;
    }

    let html = '<ul class="list-group list-group-flush">';

    items.forEach(function (item, index) {
      const nama = item.nama || "Menu LaperBox";
      const harga = Number(item.harga) || 0;
      const qty = Math.max(1, Number(item.qty) || 1);
      const subtotal = harga * qty;

      totalBayar += subtotal;
      totalItem += qty;

      html +=
        '<li class="list-group-item d-flex justify-content-between align-items-center gap-3 px-0 py-3">' +
        '<div class="d-flex align-items-center gap-3">' +
        '<img src="' +
        bersihkanFoto(item.foto) +
        '" alt="' +
        nama +
        '" class="rounded-3 border object-fit-cover flex-shrink-0" width="56" height="56">' +
        "<div>" +
        '<div class="fw-bold">' +
        nama +
        ' <span class="badge text-bg-success ms-1">' +
        qty +
        "x</span></div>" +
        '<div class="small text-muted">Paket: ' +
        (item.paket || "Porsi Reguler") +
        (item.catatan ? " • Catatan: " + item.catatan : "") +
        "</div>" +
        '<div class="small text-muted">' +
        formatRp(harga) +
        " / porsi</div>" +
        "</div>" +
        "</div>" +
        '<div class="text-end">' +
        '<div class="fw-bold">' +
        formatRp(subtotal) +
        "</div>" +
        '<button type="button" class="btn btn-link btn-sm text-danger text-decoration-none p-0 btn-hapus-item" data-index="' +
        index +
        '">Hapus</button>' +
        "</div>" +
        "</li>";
    });

    html += "</ul>";

    if (wadah) wadah.innerHTML = html;
    if (totalQtyEl) totalQtyEl.textContent = totalItem + " item";
    if (totalHargaEl) totalHargaEl.textContent = formatRp(totalBayar);
    if (badgeEl) badgeEl.textContent = String(totalItem);
  }

  function prosesCheckout(e) {
    if (e) e.preventDefault();

    const items = ambilData(KEY_KERANJANG);
    const inputNama = document.getElementById("inputNamaPemesan");
    const inputLokasi = document.getElementById("inputLokasiAmbil");
    const pesanBox = document.getElementById("pesanCheckout");

    const nama = inputNama ? inputNama.value.trim() : "";
    const lokasi = inputLokasi ? inputLokasi.value.trim() : "";

    if (!items.length) {
      if (pesanBox) {
        pesanBox.innerHTML =
          '<div class="alert alert-warning py-2 px-3 mb-0">Keranjang masih kosong, pilih menu dulu ya.</div>';
      }
      return;
    }

    if (!nama) {
      if (pesanBox) {
        pesanBox.innerHTML =
          '<div class="alert alert-danger py-2 px-3 mb-0">Nama pemesan wajib diisi.</div>';
      }
      if (inputNama) inputNama.focus();
      return;
    }

    let totalBayar = 0;
    let totalItem = 0;
    const ringkasan = [];

    items.forEach(function (item) {
      const qty = Math.max(1, Number(item.qty) || 1);
      const harga = Number(item.harga) || 0;
      totalBayar += qty * harga;
      totalItem += qty;
      ringkasan.push((item.nama || "Menu") + " (" + qty + "x)");
    });

    // Simpan ke riwayat pesanan
    const riwayat = ambilData(KEY_PESANAN);
    riwayat.unshift({
      id: "LBX-" + Date.now(),
      namaPemesan: nama,
      lokasiAmbil: lokasi || "-",
      items: items,
      ringkasanMenu: ringkasan.join(", "),
      totalItem: totalItem,
      totalBayar: totalBayar,
      waktu: new Date().toLocaleString("id-ID"),
    });
    simpanData(KEY_PESANAN, riwayat);

    // Hapus data keranjang dari localStorage & render ulang UI
    hapusKeranjang();
    renderKeranjang();

    if (inputNama) inputNama.value = "";
    if (inputLokasi) inputLokasi.value = "";

    if (pesanBox) {
      pesanBox.innerHTML =
        '<div class="alert alert-success py-2 px-3 mb-0">' +
        '<div class="fw-bold mb-1">Pesanan Terkirim & Keranjang Dikosongkan!</div>' +
        "<div>Pemesan: <strong>" +
        nama +
        "</strong></div>" +
        (lokasi ? "<div>Lokasi: " + lokasi + "</div>" : "") +
        "<div>Total: <strong>" +
        formatRp(totalBayar) +
        "</strong></div>" +
        "</div>";
    }
  }

  document.addEventListener("DOMContentLoaded", function () {
    renderKeranjang();
  });

  document.addEventListener("click", function (e) {
    const hapusBtn = e.target.closest(".btn-hapus-item");
    if (hapusBtn) {
      const idx = parseInt(hapusBtn.getAttribute("data-index"), 10);
      const items = ambilData(KEY_KERANJANG);
      items.splice(idx, 1);
      simpanData(KEY_KERANJANG, items);
      renderKeranjang();
      return;
    }

    if (e.target.closest("#btnKosongkanKeranjang")) {
      hapusKeranjang();
      const pesanBox = document.getElementById("pesanCheckout");
      if (pesanBox) pesanBox.innerHTML = "";
      renderKeranjang();
      return;
    }

    if (e.target.closest("#btnCheckout")) {
      prosesCheckout(e);
    }
  });

  document.addEventListener("submit", function (e) {
    if (e.target && e.target.id === "formCheckout") {
      prosesCheckout(e);
    }
  });
})();
