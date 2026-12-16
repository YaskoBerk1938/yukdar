const $ = (s, k = document) => k.querySelector(s);
const $$ = (s, k = document) => [...k.querySelectorAll(s)];
const azHareket = matchMedia('(prefers-reduced-motion: reduce)');
// Tarayıcı destekliyorsa değişikliği geçişle, yoksa doğrudan uygular
const gecis = fn => document.startViewTransition ? document.startViewTransition(fn).finished : Promise.resolve(fn());

/* Üst menü */
const ust = $('.ust'), menu = $('#menu'), ac = $('.ac');
const menuAyarla = acik => { menu.classList.toggle('acik', acik); ac.setAttribute('aria-expanded', acik); };
addEventListener('scroll', () => ust.classList.toggle('kaydi', scrollY > 30), { passive: true });
ac.onclick = () => menuAyarla(!menu.classList.contains('acik'));
menu.onclick = e => e.target.closest('a') && menuAyarla(false);
addEventListener('keydown', e => e.key === 'Escape' && menuAyarla(false));

const gozcu = new IntersectionObserver(kayitlar => kayitlar.forEach(k => {
  const a = $(`nav a[href="#${k.target.id}"]`);
  if (k.isIntersecting) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
}), { rootMargin: '-45% 0px -54%' });
$$('section.band').forEach(b => gozcu.observe(b));

/* Giriş fotoğrafları */
const kareler = $$('.kareler img'), secim = $$('.secim button'), dur = $('.dur');
let sira = 0, sayac;
function goster(n) {
  if (n === sira) return;
  kareler.forEach((k, i) => k.className = i === sira ? 'eski' : '');
  kareler[n].offsetWidth; // geçişin kapalı hâlden başlaması için
  kareler[n].className = 'on';
  secim.forEach((b, i) => b.setAttribute('aria-pressed', i === n));
  const serit = $('.secim');
  serit.scrollTo({ left: secim[n].offsetLeft - serit.offsetLeft, behavior: 'smooth' });
  sira = n;
}
function oynat(acik) {
  clearInterval(sayac);
  sayac = acik ? setInterval(() => document.hidden || goster((sira + 1) % kareler.length), 5000) : 0;
  dur.textContent = acik ? 'Durdur' : 'Oynat';
}
secim.forEach((b, i) => b.onclick = () => { oynat(false); goster(i); });
dur.onclick = () => oynat(!sayac);
oynat(!azHareket.matches);

/* Proje süzgeci */
const izgara = $('.izgara'), kartlar = $$('.izgara li'), hepsi = $('.hepsi'), ILK = 12;
let tur = '', tamami = false;
function diz() {
  let n = 0;
  kartlar.forEach(k => k.hidden = !((!tur || k.dataset.tur === tur) && (tur || tamami || n++ < ILK)));
  hepsi.hidden = !!tur || tamami;
  $$('.suz button').forEach(b => b.setAttribute('aria-pressed', b.dataset.tur === tur));
}
async function dizGecisle() {
  izgara.classList.add('oynat');
  try { await gecis(diz); } finally { izgara.classList.remove('oynat'); }
}
$('.suz').onclick = e => {
  const b = e.target.closest('button');
  if (b && b.dataset.tur !== tur) { tur = b.dataset.tur; dizGecisle(); }
};
hepsi.onclick = () => {
  tamami = true; dizGecisle();
  $('a', kartlar[ILK]).focus({ preventScroll: true });
};
diz();

/* Proje penceresi. Künyesi olmayan projede yalnızca ad, tür ve bağlantı görünür. */
const KUNYE = {
  'ekmas-konut-projesi': { tanim: 'Ticari alanlar ve bir konut bloğundan oluşan projenin betonarme inşaat işlerini yaptık. İmalatlar Kasım 2018\'de tamamlanıp işverene teslim edildi.', Yer: 'Mavişehir / İzmir', İdare: 'Ekmas İnşaat', Yüklenici: 'Salihoğlu İnşaat Ltd. Şti.', Bitiş: '2018' },
  'solaris-gure-evleri': { tanim: 'Kendi arsamız üzerinde, her biri ayrı havuzlu, asansörlü, yerden ısıtmalı ve şömineli 6 villa. İskanları alındı.', Yer: 'Güre / Edremit', İdare: 'Yatırım projesi', Yüklenici: 'Yükdar İnşaat', Bitiş: '2023' },
  'esas-holding-holding-binasi-renevasyonu': { tanim: 'Yönetim binasında yeni güvenlik ve danışma binaları, dış cephe, karşılama lobisi, personel dinlenme alanları, yemekhane, mutfak ve asansörler anahtar teslim yenilendi.', Yer: 'Kavacık / İstanbul', İdare: 'Esas Gayrimenkul', Yüklenici: 'Yükdar İnşaat', Sözleşme: '10.06.2024', Bitiş: '30.10.2024' },
  'hayirli-sabanci-anadolu-lisesi': { tanim: 'Spor alanlarının zemini, ekipmanı ve tel çitleri, tören alanının renkli asfaltı, dış cephe ve iç boya, kapılar ve bütün çatı izolasyonu yenilendi.', Yer: 'Turgutreis / Bodrum', İdare: 'İl Milli Eğitim Müdürlüğü', Yüklenici: 'Yükdar İnşaat', Sözleşme: '05.10.2025', Bitiş: '30.11.2025' }
};
const pencere = $('dialog'), dFoto = $('dialog img');
let kartFoto;
function doldur(a) {
  const { tanim = '', ...bilgi } = KUNYE[a.pathname.slice(1)] || { Tür: $('small', a).textContent };
  kartFoto = $('img', a);
  dFoto.src = kartFoto.src;
  $('#d-ad').textContent = $('b', a).textContent;
  $('.tanim').textContent = tanim;
  $('.ic .btn').href = a.href;
  $('.ic dl').replaceChildren(...Object.entries(bilgi).flatMap(([k, v]) =>
    [['dt', k], ['dd', v]].map(([e, t]) => Object.assign(document.createElement(e), { textContent: t }))));
}
async function tasi(kimden, kime, fn) { // fotoğraf karttan pencereye, pencereden karta uçar
  kimden.style.viewTransitionName = 'foto';
  try {
    await gecis(() => { kimden.style.viewTransitionName = ''; fn(); kime.style.viewTransitionName = 'foto'; });
  } finally { kime.style.viewTransitionName = ''; }
}
izgara.onclick = e => {
  const a = e.target.closest('a');
  if (!a || e.ctrlKey || e.metaKey || e.shiftKey) return;
  e.preventDefault();
  doldur(a);
  tasi(kartFoto, dFoto, () => { pencere.showModal(); pencere.scrollTop = 0; });
};
const kapat = () => tasi(dFoto, kartFoto, () => pencere.close());
$('.kapat').onclick = kapat;
pencere.oncancel = e => { e.preventDefault(); kapat(); };
pencere.onclick = e => e.target === pencere && kapat();
