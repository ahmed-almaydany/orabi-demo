(function () {
  var WA = '201070003535';
  var KEY = 'orabi_cart_v1';
  var cart = {};
  try { cart = JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch (e) { cart = {}; }

  function save() { try { localStorage.setItem(KEY, JSON.stringify(cart)); } catch (e) {} }
  function money(n) { return n.toLocaleString('en-US') + ' ج.م'; }
  function totals() {
    var c = 0, t = 0;
    Object.keys(cart).forEach(function (k) { c += cart[k].qty; t += cart[k].qty * cart[k].price; });
    return { c: c, t: t };
  }
  function toast(msg) {
    var box = document.getElementById('toast');
    if (!box) return;
    var d = box.firstElementChild;
    d.textContent = msg; d.classList.add('show');
    clearTimeout(box._t); box._t = setTimeout(function () { d.classList.remove('show'); }, 1600);
  }
  function render() {
    var s = totals();
    var cc = document.getElementById('cartCount'), ct = document.getElementById('cartTotal'),
        st = document.getElementById('sheetTotal'), bar = document.getElementById('cartbar'),
        list = document.getElementById('cartItems');
    if (cc) cc.textContent = s.c;
    if (ct) ct.textContent = s.t;
    if (st) st.textContent = money(s.t);
    if (bar) bar.classList.toggle('show', s.c > 0);
    if (list) {
      list.innerHTML = '';
      var keys = Object.keys(cart);
      if (!keys.length) { list.innerHTML = '<p style="color:#a89c8e;font-size:.9rem">السلة فاضية — اختار من المنيو.</p>'; return; }
      keys.forEach(function (k) {
        var it = cart[k], row = document.createElement('div');
        row.className = 'citem';
        row.innerHTML = '<span>' + it.name + ' <small style="color:#a89c8e">× ' + it.qty + '</small></span>' +
          '<span class="qty"><button data-op="-" data-k="' + k + '">−</button>' +
          '<span>' + money(it.price * it.qty) + '</span>' +
          '<button data-op="+" data-k="' + k + '">+</button></span>';
        list.appendChild(row);
      });
    }
  }
  document.addEventListener('click', function (e) {
    var add = e.target.closest('.add');
    if (add) {
      e.preventDefault();
      var name = add.getAttribute('data-name'), price = Number(add.getAttribute('data-price'));
      if (!name || !price) return;
      if (!cart[name]) cart[name] = { name: name, price: price, qty: 0 };
      cart[name].qty++;
      save(); render(); toast('اتضاف: ' + name);
      return;
    }
    var q = e.target.closest('.qty button');
    if (q) {
      var k = q.getAttribute('data-k'), op = q.getAttribute('data-op');
      if (!cart[k]) return;
      cart[k].qty += (op === '+' ? 1 : -1);
      if (cart[k].qty <= 0) delete cart[k];
      save(); render();
    }
  });
  var open = document.getElementById('openCart'), sheet = document.getElementById('sheet');
  if (open && sheet) {
    open.addEventListener('click', function () { render(); sheet.classList.add('open'); });
    sheet.addEventListener('click', function (e) { if (e.target === sheet) sheet.classList.remove('open'); });
  }
  var send = document.getElementById('sendOrder');
  if (send) send.addEventListener('click', function () {
    var s = totals();
    if (!s.c) { toast('السلة فاضية'); return; }
    var name = (document.getElementById('fName') || {}).value || '';
    var phone = (document.getElementById('fPhone') || {}).value || '';
    var addr = (document.getElementById('fAddr') || {}).value || '';
    var lines = ['طلب من موقع مطعم عرابي:'];
    Object.keys(cart).forEach(function (k) {
      var it = cart[k];
      lines.push('• ' + it.name + ' × ' + it.qty + ' = ' + (it.price * it.qty) + ' ج.م');
    });
    lines.push('الإجمالي: ' + s.t + ' ج.م');
    if (name) lines.push('الاسم: ' + name);
    if (phone) lines.push('التليفون: ' + phone);
    if (addr) lines.push('العنوان/ملاحظة: ' + addr);
    window.open('https://wa.me/' + WA + '?text=' + encodeURIComponent(lines.join('\n')), '_blank');
  });
  var chips = document.querySelectorAll('.chip');
  chips.forEach(function (ch) {
    ch.addEventListener('click', function () {
      chips.forEach(function (c) { c.classList.remove('active'); });
      ch.classList.add('active');
      var el = document.getElementById(ch.getAttribute('data-cat'));
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  });
  var yr = document.getElementById('yr');
  if (yr) yr.textContent = new Date().getFullYear();
  render();
})();
