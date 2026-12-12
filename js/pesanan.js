$(document).ready(function () {
  const KEY_KERANJANG = "laperbox_keranjang";
  const KEY_PESANAN = "laperbox_pesanan";

  function formatRp(angka) {
    return "Rp" + Number(angka || 0).toLocaleString("id-ID");
  }

  function ambilKeranjang() {
    try {
      const data = JSON.parse(localStorage.getItem(KEY_KERANJANG));
      return Array.isArray(data) ? data : [];
    } catch (e) {
      return [];
    }
  }

  function simpanKeranjang(items) {
    localStorage.setItem(KEY_KERANJANG, JSON.stringify(items));
  }

  function ambilPesanan() {
    try {
      const data = JSON.parse(localStorage.getItem(KEY_PESANAN));
      return Array.isArray(data) ? data : [];
    } catch (e) {
      return [];
    }
  }

  function simpanPesanan(daftar) {
    localStorage.setItem(KEY_PESANAN, JSON.stringify(daftar));
  }

  function pathFoto(src) {
    if (!src) return "asset/baso.jpg";
    return String(src).replace(/^(\.\.\/)+/, "").replace(/^\//, "");
  }

  function renderKeranjang() {
    const items = ambilKeranjang();
    let totalBayar = 0;
    let totalQty = 0;

    if (items.length === 0) {
      $("#daftarKeranjangMenu").html(
        '<p class="text-muted text-center my-4 mb-0">Belum ada item di keranjang.</p>'
      );
      $("#totalQtyKeranjang").text("0 item");
      $("#totalKeranjangMenu").text(formatRp(0));
      $("#badgeKeranjang").text(0);
      return;
    }

    let html = '<ul class="list-group list-group-flush">';

    $.each(items, function (index, item) {
      const nama = item.nama || "Menu LaperBox";
      const harga = Number(item.harga) || 0;
      const qty = Math.max(1, Number(item.qty) || 1);
      const subtotal = harga * qty;

      totalBayar += subtotal;
      totalQty += qty;

      html +=
        '<li class="list-group-item d-flex justify-content-between align-items-center gap-3 px-0 py-3">' +
          '<div class="d-flex align-items-center gap-3">' +
            '<img src="' + pathFoto(item.foto) + '" alt="' + nama + '" class="rounded-3 border object-fit-cover flex-shrink-0" width="56" height="56">' +
            "<div>" +
              '<div class="fw-bold">' + nama + ' <span class="badge text-bg-success ms-1">' + qty + "x</span></div>" +
              '<div class="small text-muted">Paket: ' + (item.paket || "Porsi Reguler") + (item.catatan ? " • Catatan: " + item.catatan : "") + "</div>" +
              '<div class="small text-muted">' + formatRp(harga) + " / porsi</div>" +
            "</div>" +
          "</div>" +
          '<div class="text-end">' +
            '<div class="fw-bold">' + formatRp(subtotal) + "</div>" +
            '<button type="button" class="btn btn-link btn-sm text-danger text-decoration-none p-0 btn-hapus-item" data-index="' + index + '">Hapus</button>' +
          "</div>" +
        "</li>";
    });

    html += "</ul>";

    $("#daftarKeranjangMenu").html(html);
    $("#totalQtyKeranjang").text(totalQty + " item");
    $("#totalKeranjangMenu").text(formatRp(totalBayar));
    $("#badgeKeranjang").text(totalQty);
  }

  function prosesCheckout(e) {
    if (e) e.preventDefault();

    const items = ambilKeranjang();
    const nama = $.trim($("#inputNamaPemesan").val());
    const lokasi = $.trim($("#inputLokasiAmbil").val());

    if (items.length === 0) {
      $("#pesanCheckout").html(
        '<div class="alert alert-warning py-2 px-3 mb-0">Keranjang masih kosong.</div>'
      );
      return;
    }

    if (!nama) {
      $("#pesanCheckout").html(
        '<div class="alert alert-danger py-2 px-3 mb-0">Nama pemesan wajib diisi.</div>'
      );
      $("#inputNamaPemesan").focus();
      return;
    }

    let totalBayar = 0;
    let totalQty = 0;
    const ringkasan = [];

    $.each(items, function (_, item) {
      const qty = Math.max(1, Number(item.qty) || 1);
      const harga = Number(item.harga) || 0;
      totalBayar += qty * harga;
      totalQty += qty;
      ringkasan.push((item.nama || "Menu") + " (" + qty + "x)");
    });

    const pesananBaru = {
      id: "LBX-" + Date.now(),
      namaPemesan: nama,
      lokasiAmbil: lokasi || "-",
      items: items,
      ringkasanMenu: ringkasan.join(", "),
      totalItem: totalQty,
      totalBayar: totalBayar,
      waktu: new Date().toLocaleString("id-ID")
    };

    const daftarPesanan = ambilPesanan();
    daftarPesanan.unshift(pesananBaru);
    simpanPesanan(daftarPesanan);

    localStorage.removeItem(KEY_KERANJANG);
    renderKeranjang();

    $("#inputNamaPemesan").val("");
    $("#inputLokasiAmbil").val("");

    $("#pesanCheckout").html(
      '<div class="alert alert-success py-2 px-3 mb-0">' +
        '<div class="fw-bold mb-1">Pesanan Tersimpan!</div>' +
        "<div>ID: <strong>" + pesananBaru.id + "</strong></div>" +
        "<div>Pemesan: <strong>" + nama + "</strong></div>" +
        (lokasi ? "<div>Lokasi: " + lokasi + "</div>" : "") +
        "<div>Total: <strong>" + formatRp(totalBayar) + "</strong></div>" +
      "</div>"
    );
  }

  renderKeranjang();

  $(document).on("click", ".btn-hapus-item", function () {
    const idx = parseInt($(this).attr("data-index"), 10);
    const items = ambilKeranjang();
    items.splice(idx, 1);
    simpanKeranjang(items);
    renderKeranjang();
  });

  $(document).on("click", "#btnKosongkanKeranjang", function () {
    localStorage.removeItem(KEY_KERANJANG);
    $("#pesanCheckout").empty();
    renderKeranjang();
  });

  $(document).on("submit", "#formCheckout", prosesCheckout);
  $(document).on("click", "#btnCheckout", prosesCheckout);
});