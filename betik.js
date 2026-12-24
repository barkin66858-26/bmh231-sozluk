let tumKavramlar = [];
let seciliHafta = "hepsi";

const kartKapsayici = document.getElementById("kart-kapsayici");
const durumIletisi = document.getElementById("durum-iletisi");
const sonucSayisi = document.getElementById("sonuc-sayisi");
const aramaKutusu = document.getElementById("arama-kutusu");
const haftaDugmeleri = document.querySelectorAll("#hafta-dugmeleri button");
const temaDugmesi = document.getElementById("tema-dugmesi");

// Kayıtlı temayı sayfa açılır açılmaz uygula
const kayitliTema = localStorage.getItem("tema");
if (kayitliTema === "koyu") {
    document.body.classList.add("koyu-tema");
    temaDugmesi.textContent = "☀️ Açık Tema";
}

// 1. Veriyi JSON dosyasından çekme
async function kavramlariYukle() {
    durumIletisi.textContent = "Kavramlar yükleniyor...";
    sonucSayisi.textContent = "";

    try {
        const yanit = await fetch("kavramlar.json");
        if (!yanit.ok) {
            throw new Error("HTTP " + yanit.status);
        }
        tumKavramlar = await yanit.json();
        durumIletisi.textContent = "";
        filtreleVeCiz();
    } catch (hata) {
        durumIletisi.textContent = "Kavramlar yüklenirken bir hata oluştu: " + hata.message;
        sonucSayisi.textContent = "";
    }
}

// 2. Kartları DOM API (createElement ve textContent) ile oluşturma
function kartlariCiz(liste) {
    kartKapsayici.innerHTML = "";
    sonucSayisi.textContent = `${liste.length} kavram gösteriliyor`;

    if (liste.length === 0) {
        durumIletisi.textContent = "Aramanıza uygun kavram yok.";
        return;
    }

    durumIletisi.textContent = "";

    liste.forEach((kavram) => {
        const article = document.createElement("article");
        article.className = "kart";

        const ustDiv = document.createElement("div");
        ustDiv.className = "kart-ust";

        const baslik = document.createElement("h2");
        baslik.textContent = kavram.terim;

        const rozet = document.createElement("span");
        rozet.className = "hafta-rozeti";
        rozet.textContent = `Hafta ${kavram.hafta}`;

        ustDiv.appendChild(baslik);
        ustDiv.appendChild(rozet);

        const tanim = document.createElement("p");
        tanim.textContent = kavram.tanim;

        article.appendChild(ustDiv);
        article.appendChild(tanim);

        if (kavram.ornek) {
            const ornek = document.createElement("code");
            ornek.className = "ornek";
            ornek.textContent = kavram.ornek;
            article.appendChild(ornek);
        }

        kartKapsayici.appendChild(article);
    });
}

// 3. Arama ve hafta süzgecini birlikte uygulama
function filtreleVeCiz() {
    const aranan = aramaKutusu.value.trim().toLocaleLowerCase("tr");

    const suzulmusListe = tumKavramlar.filter((kavram) => {
        const haftaUygun = seciliHafta === "hepsi" || String(kavram.hafta) === seciliHafta;

        const terimKucuk = kavram.terim.toLocaleLowerCase("tr");
        const tanimKucuk = kavram.tanim.toLocaleLowerCase("tr");
        const aramaUygun =
            aranan === "" ||
            terimKucuk.includes(aranan) ||
            tanimKucuk.includes(aranan);

        return haftaUygun && aramaUygun;
    });

    kartlariCiz(suzulmusListe);
}

// Arama olayı
aramaKutusu.addEventListener("input", filtreleVeCiz);

// Hafta düğmeleri olayı
haftaDugmeleri.forEach((dugme) => {
    dugme.addEventListener("click", () => {
        haftaDugmeleri.forEach((d) => d.classList.remove("secili"));
        dugme.classList.add("secili");
        seciliHafta = dugme.dataset.hafta;
        filtreleVeCiz();
    });
});

// Ek Özellik (A): Açık/Koyu Tema Düğmesi + localStorage kaydı
temaDugmesi.addEventListener("click", () => {
    const koyuMu = document.body.classList.toggle("koyu-tema");
    temaDugmesi.textContent = koyuMu ? "☀️ Açık Tema" : "🌙 Koyu Tema";
    localStorage.setItem("tema", koyuMu ? "koyu" : "acik");
});

// Başlangıçta verileri yükle
kavramlariYukle();