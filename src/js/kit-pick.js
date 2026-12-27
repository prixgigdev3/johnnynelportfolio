// Brand kit: a brand picks formats, extras and a season, and the picks go into
// the email it sends. Without this script the page still reads and the plain email link works.
(function () {
  var form = document.querySelector('[data-pick]');
  if (!form) return;
  var send = form.querySelector('[data-send]'), chips = form.querySelector('[data-chips]'), filled = form.querySelector('[data-filled]');
  var cals = form.querySelectorAll('[data-cal]'), panes = form.querySelectorAll('[data-pane]'), bar = form.querySelectorAll('.pick-s__bar i');
  function vals(name) { return [].map.call(form.querySelectorAll('input[name="' + name + '"]:checked'), function (i) { return i.value; }); }
  function draw() {
    var on = form.querySelector('input[name="length"]:checked'), n = +on.dataset.n;
    [].forEach.call(cals, function (c) { c.classList.toggle('is-on', +c.dataset.cal === n); });
    [].forEach.call(panes, function (p) { p.classList.toggle('is-on', +p.dataset.pane === n); });
    [].forEach.call(bar, function (b, i) { b.classList.toggle('is-on', i < n); b.style.transitionDelay = (i < n ? i * 30 : 0) + 'ms'; });
    var f = vals('format'), x = vals('extra'), any = f.length || x.length || n > 1;
    var all = f.concat(x, n > 1 ? [on.value] : []);
    chips.textContent = '';
    all.forEach(function (t) { var li = document.createElement('li'); li.textContent = t; chips.appendChild(li); });
    chips.hidden = !any; filled.hidden = !any;
    var body = any ? ['Format: ' + (f.join(', ') || 'not sure yet'), 'Extras: ' + (x.join(', ') || 'none for now'), 'Length: ' + on.value, '', 'What our product does:', '', 'Who it\'s for:', '', 'When we\'d like to publish:', ''].join('\r\n') : '';
    send.href = 'mailto:' + form.dataset.email + '?subject=' + encodeURIComponent('Request to work with us') + (body ? '&body=' + encodeURIComponent(body) : '');
  }
  form.addEventListener('change', draw);
  form.addEventListener('submit', function (e) { e.preventDefault(); });
  draw();
})();
