let aktifKullanici = "";

// 👤 KULLANICI GİRİŞ
function girisYap() {
  let kadi = document.getElementById("kadiInput").value;
  let sifre = document.getElementById("sifreInput").value;

  let kullanicilar = JSON.parse(localStorage.getItem("kullanicilar")) || [];

  let varmi = kullanicilar.find(k => k.ad === kadi && k.sifre === sifre);

  if (!varmi) return alert("Hatalı giriş");

  aktifKullanici = kadi;
  girisBasarili();
}

// 🔐 ADMIN GİRİŞ
function adminGiris() {
  let kadi = document.getElementById("adminKadi").value;
  let sifre = document.getElementById("adminSifre").value;

  if (kadi === "admin" && sifre === "123") {
    aktifKullanici = "admin";
    document.getElementById("adminPanel").style.display = "block";
    girisBasarili();
  } else {
    alert("Admin hatalı");
  }
}

// 🟢 ORTAK GİRİŞ
function girisBasarili() {
  document.getElementById("girisEkrani").style.display = "none";
  document.getElementById("panel").style.display = "block";

  urunleriGoster();
  sepetiGoster();
  siparisleriGoster();
}

// 📝 KAYIT
function kayitOl() {
  let liste = JSON.parse(localStorage.getItem("kullanicilar")) || [];

  liste.push({
    ad: document.getElementById("ykadi").value,
    sifre: document.getElementById("ysifre").value,
    email: document.getElementById("yemail").value
  });

  localStorage.setItem("kullanicilar", JSON.stringify(liste));
  alert("Kayıt tamam");
}

// 📦 ÜRÜN EKLE
function urunEkle() {
  let liste = JSON.parse(localStorage.getItem("urunler")) || [];

  liste.push({
    ad: document.getElementById("urunAd").value,
    fiyat: document.getElementById("urunFiyat").value,
    resim: document.getElementById("urunResim").value
  });

  localStorage.setItem("urunler", JSON.stringify(liste));

  window.dispatchEvent(new Event("storage"));
  urunleriGoster();
}

// ❌ ÜRÜN SİL
function urunSil(i) {
  let liste = JSON.parse(localStorage.getItem("urunler")) || [];
  liste.splice(i, 1);

  localStorage.setItem("urunler", JSON.stringify(liste));

  window.dispatchEvent(new Event("storage"));
  urunleriGoster();
}

// 📦 ÜRÜNLERİ GÖSTER
function urunleriGoster() {
  let liste = JSON.parse(localStorage.getItem("urunler")) || [];

  let html = "";

  liste.forEach((u, i) => {
    let resim = u.resim || "https://via.placeholder.com/100";

    html += `
      <div class="urun">
        <img src="${resim}" onerror="this.src='https://via.placeholder.com/100'">
        <h4>${u.ad}</h4>
        <p>${u.fiyat} TL</p>

        ${aktifKullanici === "admin"
          ? `<button onclick="urunSil(${i})">Sil</button>`
          : `<button onclick="sepeteEkle(${i})">Sepete Ekle</button>`
        }
      </div>
    `;
  });

  document.getElementById("urunler").innerHTML = html;
}

// 🛒 SEPET
function sepeteEkle(i) {
  let urunler = JSON.parse(localStorage.getItem("urunler")) || [];
  let sepet = JSON.parse(localStorage.getItem("sepet")) || [];

  sepet.push(urunler[i]);

  localStorage.setItem("sepet", JSON.stringify(sepet));
  sepetiGoster();
}

function sepettenSil(i) {
  let sepet = JSON.parse(localStorage.getItem("sepet")) || [];
  sepet.splice(i, 1);

  localStorage.setItem("sepet", JSON.stringify(sepet));
  sepetiGoster();
}

function sepetiGoster() {
  let sepet = JSON.parse(localStorage.getItem("sepet")) || [];

  let html = "";
  let toplam = 0;

  sepet.forEach((u, i) => {
    toplam += Number(u.fiyat);

    html += `
      <div class="sepet-urun">
        <img src="${u.resim || 'https://via.placeholder.com/100'}">
        <span>${u.ad} - ${u.fiyat} TL</span>
        <button onclick="sepettenSil(${i})">❌</button>
      </div>
    `;
  });

  html += `<h3>Toplam: ${toplam} TL</h3>`;

  if (sepet.length > 0) {
    html += `<button onclick="simdiAl()">Şimdi Al</button>`;
  }

  document.getElementById("sepet").innerHTML = html;
}

// 🧾 SİPARİŞ
function simdiAl() {
  let sepet = JSON.parse(localStorage.getItem("sepet")) || [];
  let siparisler = JSON.parse(localStorage.getItem("siparisler")) || [];
  let kullanicilar = JSON.parse(localStorage.getItem("kullanicilar")) || [];

  let k = kullanicilar.find(x => x.ad === aktifKullanici);

  let toplam = 0;
  sepet.forEach(u => toplam += Number(u.fiyat));

  siparisler.push({
    kullanici: aktifKullanici,
    email: k?.email || "-",
    urunler: sepet,
    toplam: toplam
  });

  localStorage.setItem("siparisler", JSON.stringify(siparisler));
  localStorage.removeItem("sepet");

  window.dispatchEvent(new Event("storage"));
  sepetiGoster();
}

// 📋 ADMİN SİPARİŞ
function siparisleriGoster() {
  if (aktifKullanici !== "admin") return;

  let siparisler = JSON.parse(localStorage.getItem("siparisler")) || [];

  let html = "";

  siparisler.forEach((s, i) => {
    html += `
      <div>
        <p>${s.kullanici} - ${s.email}</p>
        <p>${s.toplam} TL</p>
        <button onclick="siparisSil(${i})">Sil</button>
      </div>
    `;
  });

  document.getElementById("siparisler").innerHTML = html;
}

function siparisSil(i) {
  let s = JSON.parse(localStorage.getItem("siparisler")) || [];
  s.splice(i, 1);

  localStorage.setItem("siparisler", JSON.stringify(s));

  window.dispatchEvent(new Event("storage"));
  siparisleriGoster();
}

// 🔥 ANLIK GÜNCELLEME
window.addEventListener("storage", () => {
  urunleriGoster();
  sepetiGoster();
  siparisleriGoster();
});