// icerik/ + kaynak/ + gorsel/ + admin/ klasörlerinden yayınlanacak siteyi dist/ içine üretir.
const fs = require('fs'), path = require('path');
process.chdir(__dirname);
const oku = f => JSON.parse(fs.readFileSync(f, 'utf8'));
const e = s => String(s ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const TURLER = { konut: 'Konut', enerji: 'Enerji ve su', tesis: 'Endüstriyel tesis', yenileme: 'Yenileme ve ticari', egitim: 'Okul ve otel' };

const site = oku('icerik/site.json');
const projeler = fs.readdirSync('icerik/projeler').filter(f => f.endsWith('.json')).map(f => {
  const p = oku(`icerik/projeler/${f}`);
  p.dosya = decodeURI(p.foto || '').replace(/^\//, '');
  if (!p.ad || !TURLER[p.tur]) throw new Error(`${f}: proje adı veya türü eksik`);
  if (!p.dosya || !fs.existsSync(p.dosya)) throw new Error(`${f}: fotoğraf bulunamadı (${p.foto})`);
  if (p.baglanti && !/^https?:\/\//.test(p.baglanti)) throw new Error(`${f}: bağlantı https:// ile başlamalı`);
  return p;
}).sort((a, b) => (a.sira ?? 0) - (b.sira ?? 0) || a.ad.localeCompare(b.ad, 'tr'));

const src = p => e(encodeURI(p.dosya));
const kunye = p => Object.fromEntries(Object.entries({
  tanim: p.tanim, baglanti: p.baglanti, Tür: TURLER[p.tur], Yer: p.yer, İdare: p.idare,
  Yüklenici: p.yuklenici, Sözleşme: p.sozlesme, Bitiş: p.bitis
}).filter(([, v]) => v));
const ok = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 19L19 5M8 5h11v11"/></svg>';
const kart = (p, i) => `
    <li data-tur="${p.tur}" data-kunye="${e(JSON.stringify(kunye(p)))}" style="--ad:p${i}"><a href="${e(p.baglanti || encodeURI(p.dosya))}"><span class="foto"><img src="${src(p)}" loading="lazy" alt="">${ok}</span><b>${e(p.ad)}</b><small>${TURLER[p.tur]}</small></a></li>`;
const secili = projeler.filter(p => p.giris);
const giris = secili.length ? secili : projeler.slice(0, 4);
const rakam = t => t.replace(/\D/g, '').replace(/^0/, '90'); // 0532... → 90532...
const i = site.iletisim;

const deger = {
  adet: projeler.length,
  kareler: giris.map((p, n) => `<img src="${src(p)}" alt="${e(p.ad)}"${n ? '' : ' class="on"'}>`).join(''),
  secim: giris.map((p, n) => `<button type="button" aria-pressed="${!n}">${e(p.ad)}</button>`).join(''),
  suzgec: [['', 'Tümü'], ...Object.entries(TURLER)].map(([k, ad]) => [k, ad, projeler.filter(p => !k || p.tur === k).length])
    .filter(([, , n]) => n).map(([k, ad, n]) => `
      <button type="button" data-tur="${k}" aria-pressed="${!k}">${ad} <i>${n}</i></button>`).join(''),
  kartlar: projeler.map(kart).join(''),
  baslik: site.giris.baslik.map(s => `<span>${e(s)}</span>`).join(' '),
  girisMetin: e(site.giris.metin),
  kurumsalBaslik: e(site.kurumsal.baslik),
  paragraflar: site.kurumsal.paragraflar.map(p => `<p>${e(p)}</p>`).join(''),
  yillar: site.kurumsal.yillar.map(y => `<li><b>${e(y.yil)}</b><span>${e(y.olay)}</span></li>`).join(''),
  misyon: e(site.kalite.misyon), vizyon: e(site.kalite.vizyon),
  maddeler: site.kalite.maddeler.map((m, n) => `
      <details name="kalite"${n ? '' : ' open'}><summary>${e(m.baslik)}</summary><p>${e(m.metin)}</p></details>`).join(''),
  telefon: e(i.telefon), telefonNo: '+' + rakam(i.telefon), whatsappNo: rakam(i.whatsapp),
  sabit: e(i.sabit), sabitNo: '+' + rakam(i.sabit), eposta: e(i.eposta),
  adres: e(i.adres), harita: encodeURIComponent(i.adres), saatler: e(i.saatler), unvan: e(i.unvan),
  yil: new Date().getFullYear()
};
const html = fs.readFileSync('kaynak/sablon.html', 'utf8').replace(/\{\{(\w+)\}\}/g, (_, k) => {
  if (!(k in deger)) throw new Error(`Şablonda bilinmeyen alan: ${k}`);
  return deger[k];
});

fs.rmSync('dist', { recursive: true, force: true });
fs.mkdirSync('dist');
for (const k of ['gorsel', 'admin']) fs.cpSync(k, path.join('dist', k), { recursive: true });
for (const f of ['stil.css', 'site.js']) fs.copyFileSync(`kaynak/${f}`, `dist/${f}`);
fs.writeFileSync('dist/index.html', html);
console.log(`dist/ hazır: ${projeler.length} proje`);
