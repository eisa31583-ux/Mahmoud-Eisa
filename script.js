// ===== البيانات =====
const products = [
  {id:1, name:'سماعات بلوتوث', price:850,  cat:'إلكترونيات', emoji:'🎧'},
  {id:2, name:'ساعة ذكية',     price:1800, cat:'إلكترونيات', emoji:'⌚'},
  {id:3, name:'لابتوب',        price:22000,cat:'إلكترونيات', emoji:'💻'},
  {id:4, name:'تيشيرت قطن',    price:250,  cat:'ملابس',      emoji:'👕'},
  {id:5, name:'جاكيت شتوي',    price:1200, cat:'ملابس',      emoji:'🧥'},
  {id:6, name:'حذاء رياضي',    price:1500, cat:'ملابس',      emoji:'👟'},
  {id:7, name:'نظارة شمس',     price:400,  cat:'إكسسوارات',  emoji:'🕶️'},
  {id:8, name:'شنطة ظهر',      price:600,  cat:'إكسسوارات',  emoji:'🎒'}
];

// ===== الحالة =====
let cart = {};          // { id: quantity }
let category = 'الكل';
let query = '';
let sortBy = 'default';

try { cart = JSON.parse(localStorage.getItem('cart') || '{}') || {}; } catch (e) { cart = {}; }
function save(){ try { localStorage.setItem('cart', JSON.stringify(cart)); } catch (e) {} }

const $ = id => document.getElementById(id);
const fmt = n => n.toLocaleString('ar-EG') + ' ج.م';

// ===== عرض المنتجات =====
function renderFilters(){
  const cats = ['الكل', ...new Set(products.map(p => p.cat))];
  $('filters').innerHTML = cats.map(c =>
    `<button class="chip ${c===category?'active':''}" data-cat="${c}">${c}</button>`).join('') +
    `<select class="sort" id="sort">
       <option value="default">الترتيب الافتراضي</option>
       <option value="low">السعر: الأقل أولاً</option>
       <option value="high">السعر: الأعلى أولاً</option>
     </select>`;
  $('sort').value = sortBy;
}

function renderProducts(){
  let list = products.filter(p =>
    (category === 'الكل' || p.cat === category) && p.name.includes(query.trim()));
  if (sortBy === 'low') list.sort((a,b) => a.price - b.price);
  if (sortBy === 'high') list.sort((a,b) => b.price - a.price);
  $('grid').innerHTML = list.length ? list.map(p => `
    <article class="card">
      <div class="pic">${p.emoji}</div>
      <h3>${p.name}</h3>
      <span class="cat">${p.cat}</span>
      <span class="price">${fmt(p.price)}</span>
      <button class="btn" data-add="${p.id}">أضف للسلة</button>
    </article>`).join('') : '<p class="empty" style="grid-column:1/-1">مفيش منتجات مطابقة 🔍</p>';
}

// ===== السلة =====
function renderCart(){
  const ids = Object.keys(cart);
  let total = 0, count = 0;
  $('items').innerHTML = ids.length ? ids.map(id => {
    const p = products.find(x => x.id == id), q = cart[id];
    total += p.price * q; count += q;
    return `<div class="item">
      <span class="em">${p.emoji}</span>
      <div class="info"><strong>${p.name}</strong><br><small>${fmt(p.price)}</small>
        <div class="qty">
          <button data-dec="${id}">−</button><span>${q}</span><button data-inc="${id}">+</button>
        </div></div>
      <button class="rm" data-rm="${id}" aria-label="حذف">🗑️</button>
    </div>`;
  }).join('') : '<p class="empty">السلة فاضية 🛒</p>';
  $('total').textContent = fmt(total);
  $('count').textContent = count;
  $('checkout').disabled = !ids.length;
  save();
}

function addToCart(id){
  $('msg').style.display = 'none';
  cart[id] = (cart[id] || 0) + 1;
  renderCart();
  toast('تمت الإضافة للسلة ✅');
}
function changeQty(id, d){ cart[id] += d; if (cart[id] <= 0) delete cart[id]; renderCart(); }

function toast(text){
  const t = $('toast'); t.textContent = text; t.classList.add('show');
  clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove('show'), 1500);
}

// ===== الأحداث =====
$('filters').addEventListener('click', e => {
  const c = e.target.closest('[data-cat]'); if (!c) return;
  category = c.dataset.cat; renderFilters(); renderProducts();
});
$('filters').addEventListener('change', e => {
  if (e.target.id === 'sort'){ sortBy = e.target.value; renderProducts(); }
});
$('search').addEventListener('input', e => { query = e.target.value; renderProducts(); });
$('grid').addEventListener('click', e => {
  const b = e.target.closest('[data-add]'); if (b) addToCart(b.dataset.add);
});
$('items').addEventListener('click', e => {
  const t = e.target;
  if (t.dataset.inc) changeQty(t.dataset.inc, 1);
  if (t.dataset.dec) changeQty(t.dataset.dec, -1);
  if (t.dataset.rm){ delete cart[t.dataset.rm]; renderCart(); }
});

// على الموبايل (مفيش hover) السلة بتفتح وتقفل بالضغط
const touch = window.matchMedia('(hover: none)').matches;
$('openCart').onclick = () => { if (touch) $('cartWrap').classList.toggle('open'); };
document.addEventListener('click', e => {
  if (touch && !$('cartWrap').contains(e.target)) $('cartWrap').classList.remove('open');
});

$('clear').onclick = () => { cart = {}; renderCart(); };
$('checkout').onclick = () => {
  cart = {}; renderCart();
  $('msg').style.display = 'block';
};

renderFilters(); renderProducts(); renderCart();