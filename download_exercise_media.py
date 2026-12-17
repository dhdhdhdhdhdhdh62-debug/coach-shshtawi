#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
تحميل الصور المتحركة للتمارين وحفظها جوه التطبيق (تشتغل أوفلاين).

الاستخدام (على الكمبيوتر، جوه فولدر المشروع coach-shshtawi-main):
    python3 download_exercise_media.py

اللي بيعمله:
 1) يقرا trainee-app/gifd.js ويحمّل كل صورة متحركة لسه أونلاين إلى trainee-app/assets/<رقم>.webp
 2) يعدّل gifd.js عشان يشاور على الملف المحلي
 3) يجرّب يلاقي صور للتمارين الناقصة (76 و 99) من نفس المصدر
بعدها ارفع فولدر trainee-app/assets وملف gifd.js على GitHub.
"""
import os, re, sys, shutil, urllib.request, urllib.error

ROOT = os.path.dirname(os.path.abspath(__file__))
APP = os.path.join(ROOT, 'trainee-app')
GIFD = os.path.join(APP, 'gifd.js')
ASSETS = os.path.join(APP, 'assets')
BASE = 'https://laurentwu.github.io/open-exercises-dataset/media/'
GUESS = {76: ['farmers-walk', 'farmer-walk', 'dumbbell-farmers-walk'],
         99: ['push-press', 'barbell-push-press', 'dumbbell-push-press']}

def get(url):
    req = urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0'})
    with urllib.request.urlopen(req, timeout=60) as r:
        if r.status != 200:
            raise IOError(r.status)
        return r.read()

def main():
    if not os.path.exists(GIFD):
        sys.exit('مش لاقي trainee-app/gifd.js — شغّل السكريبت من فولدر المشروع')
    os.makedirs(ASSETS, exist_ok=True)
    src = open(GIFD, encoding='utf8').read()
    pat = re.compile(r'"(\d+)":\s*"(https://[^"]+\.webp)"')
    cache, done, bad = {}, [], []
    for m in list(pat.finditer(src)):
        i, url = m.group(1), m.group(2)
        out = os.path.join(ASSETS, i + '.webp')
        try:
            if os.path.exists(out) and os.path.getsize(out) > 1000:
                ok = True
            else:
                if url not in cache:
                    cache[url] = get(url)
                open(out, 'wb').write(cache[url])
                ok = True
            if ok:
                done.append(i)
                src = src.replace(m.group(0), '"%s":CSH_GIF_BASE+"assets/%s.webp"' % (i, i))
                print('✓', i)
        except Exception as e:
            bad.append((i, url, str(e)))
            print('✗', i, url, e)
    # التمارين الناقصة
    for i, slugs in GUESS.items():
        if re.search(r'"%d":' % i, src):
            continue
        for s in slugs:
            try:
                data = get(BASE + s + '.webp')
                open(os.path.join(ASSETS, '%d.webp' % i), 'wb').write(data)
                src = src.replace('window.CSH_GIFD={', 'window.CSH_GIFD={"%d":CSH_GIF_BASE+"assets/%d.webp",' % (i, i), 1)
                print('✓ (تخمين) %d من %s' % (i, s))
                break
            except Exception:
                pass
        else:
            print('✗ مفيش صورة لتمرين', i, '— هتحتاج تجيبها يدوي')
    shutil.copy(GIFD, GIFD + '.bak')
    open(GIFD, 'w', encoding='utf8').write(src)
    print('\nخلص: اتحمّل %d، فشل %d' % (len(done), len(bad)))
    if bad:
        print('الفاشلين (جرّب تاني بنت أحسن):')
        for b in bad:
            print(' ', b[0], b[1])

if __name__ == '__main__':
    main()
