#!/usr/bin/env python3
"""Applies the item-4 patch (own referral code = 10% off his renewal, only with >=1 referral).
Idempotent: does nothing if the patch is already there."""
import sys

P = 'trainee-app/index.html'
s = open(P, encoding='utf-8').read()

if 'OWN_PCT' in s:
    print('already patched, nothing to do')
    sys.exit(0)

a = "  const CODES={CS30:30};let code='',off=0,usedCode='';"
b = ("  const CODES={CS30:30};let code='',off=0,usedCode='';\n"
     "  /* كود الإحالة الشخصي: خصم ١٠٪ على تجديده هو، وبس لما يكون عنده إحالة واحدة على الأقل */\n"
     "  const OWN='CS'+String(tid).slice(0,6).toUpperCase();\n"
     "  const REFN=(T&&Array.isArray(T.referrals))?T.referrals.length:0;\n"
     "  const OWN_OK=REFN>0;const OWN_PCT=10;")
c = '<button type="button" class="b4go" id="rnApply">تطبيق</button></div>${off?'
d = ('<button type="button" class="b4go" id="rnApply">تطبيق</button></div>'
     '${OWN_OK?`<div class="b4m" style="margin-top:6px">🎁 كودك الشخصي <b dir="ltr">${OWN}</b> بيدّيك خصم ${OWN_PCT}% على تجديدك — عندك ${REFN} إحالة.</div>`:""}'
     '${off?')
e = "  $('rnApply').onclick=async()=>{grabF();const k=code.trim().toUpperCase().replace(/[^A-Z0-9]/g,'');off=CODES[k]||0;if(!off&&k&&window.__codePct)off=await window.__codePct(k);usedCode=off?k:'';toast(off?'اتفعّل خصم '+off+'% ✓':'الكود مش صحيح');draw()};"
f = ("  $('rnApply').onclick=async()=>{grabF();const k=code.trim().toUpperCase().replace(/[^A-Z0-9]/g,'');off=CODES[k]||0;\n"
     "   /* كوده الشخصي: خصم واحد بس في المرة، ومش بيتجمع مع أي كود تاني */\n"
     "   if(!off&&k&&OWN_OK&&k===OWN)off=OWN_PCT;\n"
     "   if(!off&&k&&window.__codePct)off=await window.__codePct(k);\n"
     "   usedCode=off?k:'';\n"
     "   toast(off?(OWN_OK&&k===OWN?'كودك اتفعّل — خصم '+OWN_PCT+'% على التجديد ✓':'اتفعّل خصم '+off+'% ✓'):(k===OWN&&!OWN_OK?'كودك الشخصي بيشتغل بعد أول إحالة':'الكود مش صحيح'));\n"
     "   draw()};")

for name, old in (('anchor1', a), ('anchor2', c), ('anchor3', e)):
    if s.count(old) != 1:
        print('FAILED: %s found %d times' % (name, s.count(old)))
        sys.exit(1)

s = s.replace(a, b).replace(c, d).replace(e, f)
open(P, 'w', encoding='utf-8').write(s)
print('patched, new size', len(s))
