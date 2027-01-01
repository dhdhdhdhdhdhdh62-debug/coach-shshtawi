/* ===== شارة اللوجو على الصور =====
   أي صورة الكابتن بيضيفها (تقييم متدرب أو «قبل وبعد») بتتصغّر وبتتاخد عليها شارة
   اللوجو قبل ما تتحفظ، فبتظهر على صفحة العرض وهي متعلمة من غير أي خطوة زيادة. */
(function () {
  'use strict';
  if (window.cshMarkPhoto) return;

  var LOGO = '../assets/logo/logo-mark.png';
  var MAXSIDE = 1280;   /* أقصى ضلع بعد التصغير */
  var MAXLEN = 150000;  /* أقصى طول لنص الصورة (مستند فايرستور 1 ميجا) */
  var logoP = null;

  function loadImage(src) {
    return new Promise(function (ok, no) {
      var im = new Image();
      im.onload = function () { ok(im) };
      im.onerror = function () { no(new Error('image')) };
      im.src = src;
    });
  }
  function loadLogo() {
    if (!logoP) logoP = loadImage(LOGO).catch(function () { return null });
    return logoP;
  }
  function roundPath(x, px, py, w, h, r) {
    x.beginPath();
    x.moveTo(px + r, py);
    x.lineTo(px + w - r, py);
    x.quadraticCurveTo(px + w, py, px + w, py + r);
    x.lineTo(px + w, py + h - r);
    x.quadraticCurveTo(px + w, py + h, px + w - r, py + h);
    x.lineTo(px + r, py + h);
    x.quadraticCurveTo(px, py + h, px, py + h - r);
    x.lineTo(px, py + r);
    x.quadraticCurveTo(px, py, px + r, py);
    x.closePath();
  }
  function badge(x, lg, w, h) {
    var s = Math.round(Math.min(w, h) * 0.23);
    s = Math.max(48, Math.min(168, s));
    var pad = Math.round(Math.min(w, h) * 0.03);
    var px = pad, py = h - s - pad;   /* تحت على الشمال */
    x.save();
    x.globalAlpha = 0.97;
    x.shadowColor = 'rgba(0,0,0,.45)';
    x.shadowBlur = Math.round(s * 0.16);
    roundPath(x, px, py, s, s, s * 0.22);
    x.clip();
    x.drawImage(lg, px, py, s, s);
    x.restore();
    x.save();
    x.strokeStyle = 'rgba(255,255,255,.9)';
    x.lineWidth = Math.max(2, Math.round(s * 0.04));
    roundPath(x, px + x.lineWidth / 2, py + x.lineWidth / 2, s - x.lineWidth, s - x.lineWidth, s * 0.22);
    x.stroke();
    x.restore();
  }

  window.cshMarkPhoto = function (src) {
    return loadImage(src).then(function (im) {
      return loadLogo().then(function (lg) {
        var sc = Math.min(1, MAXSIDE / Math.max(im.width, im.height));
        var w = Math.max(1, Math.round(im.width * sc)), h = Math.max(1, Math.round(im.height * sc));
        var c = document.createElement('canvas');
        c.width = w; c.height = h;
        var x = c.getContext('2d');
        x.fillStyle = '#fff'; x.fillRect(0, 0, w, h);
        x.drawImage(im, 0, 0, w, h);
        if (lg) { try { badge(x, lg, w, h) } catch (e) {} }
        var out = c.toDataURL('image/jpeg', 0.82);
        var q = 0.82;
        while (out.length > MAXLEN && q > 0.56) { q -= 0.08; out = c.toDataURL('image/jpeg', q) }
        var guard = 0;
        while (out.length > MAXLEN && w > 420 && guard++ < 5) {
          w = Math.round(w * 0.8); h = Math.round(h * 0.8);
          var c2 = document.createElement('canvas');
          c2.width = w; c2.height = h;
          var x2 = c2.getContext('2d');
          x2.fillStyle = '#fff'; x2.fillRect(0, 0, w, h);
          x2.drawImage(c, 0, 0, w, h);
          c = c2;
          out = c.toDataURL('image/jpeg', 0.66);
        }
        return out;
      });
    });
  };
})();
