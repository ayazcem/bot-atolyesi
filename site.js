// Paketler, SSS ve Discord linki paketler.json'dan gelir (botun #bot-paketleri paneliyle aynı dosya).
document.documentElement.classList.add("js");

const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({"&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"}[c]));

// Sohbet örneği: mesajlar bir kez, sırayla görünür (hareket azaltma açıksa hepsi hemen).
(function sohbet() {
  const mesajlar = [...document.querySelectorAll(".dc .mesaj")];
  const azalt = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const gecikmeler = [300, 1100, 2900, 3700];
  mesajlar.forEach((m, i) => setTimeout(() => m.classList.add("gorunur"), azalt ? 0 : gecikmeler[i] ?? i * 800));
})();

function fiyatNotu(n) {
  if (!n) return "";
  return n.startsWith("'") ? esc(n) : " " + esc(n);
}

fetch("paketler.json", {cache: "no-cache"})
  .then(r => r.json())
  .then(v => {
    const davet = v.discord_davet || "#";
    document.querySelectorAll("[data-davet]").forEach(a => { a.href = davet; a.target = "_blank"; a.rel = "noopener"; });
    if (v.marka) {
      document.getElementById("marka").textContent = v.marka;
      document.getElementById("altMarka").textContent = v.marka;
    }
    const pb = esc(v.para_birimi || "₺");

    document.getElementById("paketListe").innerHTML = (v.paketler || []).map(p => `
      <article class="paket${p.populer ? " populer" : ""}">
        ${p.populer ? '<span class="rozet">En çok tercih edilen</span>' : ""}
        <h3>${esc(p.ad)}</h3>
        <p class="ozet">${esc(p.ozet)}</p>
        <div class="fiyat">${esc(p.fiyat)} ${pb}<small>${fiyatNotu(p.fiyat_not).trim()}</small></div>
        <ul>${p.ozellikler.map(o => `<li${/her şey$/.test(o) ? ' class="dahil"' : ""}>${esc(o)}</li>`).join("")}</ul>
        <div class="teslim">Teslim: ${esc(p.teslim)}</div>
        ${/^https:\/\//.test(p.link || "")
          ? `<a class="dugme" href="${esc(p.link)}" target="_blank" rel="noopener">hesap.com.tr'de satın al</a>`
          : `<a class="dugme" href="${esc(davet)}" target="_blank" rel="noopener">${esc(p.ad)} paketini sipariş et</a>`}
      </article>`).join("");

    document.getElementById("ekstralar").innerHTML = (v.ekstralar || [])
      .map(x => `<li><span>${esc(x.ad)}</span><b>${esc(x.fiyat)}</b></li>`).join("");
    document.getElementById("odeme").textContent = v.odeme || "";

    document.getElementById("sssListe").innerHTML = (v.sss || [])
      .map(([s, c]) => `<details><summary>${esc(s)}</summary><p>${esc(c)}</p></details>`).join("");
  })
  .catch(() => {
    document.getElementById("paketListe").innerHTML =
      '<p class="yukleniyor">Paketler yüklenemedi. Sayfayı yenile ya da fiyatları Discord sunucumuzda gör.</p>';
  });
