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
  hepsi.hidden = !!tur || tamami || kartlar.length <= ILK;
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
  $('a', kartlar[ILK])?.focus({ preventScroll: true });
};
diz();

/* Proje penceresi. Künye, karttaki data-kunye içinden okunur. */
const pencere = $('dialog'), dFoto = $('dialog img');
let kartFoto;
function doldur(a) {
  const { tanim, baglanti, ...bilgi } = JSON.parse(a.parentNode.dataset.kunye);
  kartFoto = $('img', a);
  dFoto.src = kartFoto.src;
  $('#d-ad').textContent = $('b', a).textContent;
  $('.tanim').textContent = tanim;
  $('.ic .btn').hidden = !baglanti;
  if (baglanti) $('.ic .btn').href = baglanti;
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
