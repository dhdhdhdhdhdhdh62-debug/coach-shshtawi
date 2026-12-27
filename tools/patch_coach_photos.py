#!/usr/bin/env python3
"""Photo-shrink deploy. index.html: three exact edits. app-main.js: one line replaced with
the coach's version plus a guard so a missing shrink module falls back to the old size.
Idempotent, and nothing is written unless the result matches the expected sha256."""
import hashlib, sys

IDX = 'coach-app/index.html'
IDX_SHA = '9ccb6333321aa35d6304411c8042e75f8824afdc64f392d00ee5c3741dc6d92e'
IDX_PAIRS = [
 [
  "      ps.forEach(d=>{const x=d.data();mx=Math.max(mx,Number(x.createdAt)||0);const id='fbp_'+d.id;if(arr.some(p=>p.id===id)||typeof x.data!=='string')return;\n        arr.unshift({id,clientId:cid,date:x.date,label:x.label||'صورة من المتدرب',data:x.data,source:'trainee'});np++});",
  "      for(const d of ps.docs){const x=d.data();mx=Math.max(mx,Number(x.createdAt)||0);const id='fbp_'+d.id;if(arr.some(p=>p.id===id)||typeof x.data!=='string')continue;\n        arr.unshift({id,clientId:cid,date:x.date,label:x.label||'صورة من المتدرب',data:await window.cshShrink(x.data),source:'trainee'});np++}"
 ],
 [
  "<script src=\"js/app-main.js?v=7\"></script>",
  "<script src=\"js/app-main.js?v=8\"></script>"
 ],
 [
  "<script id=\"data-safety-v7\" src=\"js/data-safety-v7.js?v=1\"></script>",
  "<script src=\"js/csh-photo-shrink.js?v=1\"></script><script id=\"data-safety-v7\" src=\"js/data-safety-v7.js?v=2\"></script>"
 ]
]

AM = 'coach-app/js/app-main.js'
AM_SHA = 'a27d91d301b9b996ec70749605ffe0ba64930ee99b03efcc26e7210bb15065bd'
AM_LIVE_LINE = "function saveProgressPhotos(){let cid=selectedDashClient(),files=[...($('progressPhoto').files||[])];if(!cid){toast('اختار المتدرب أولًا');return}if(!files.length){toast('اختار صورة واحدة على الأقل');return}let saved=0;files.forEach(file=>{if(!file.type.startsWith('image/'))return;let reader=new FileReader();reader.onload=()=>{let im=new Image();im.onload=()=>{let scale=Math.min(1,1000/Math.max(im.width,im.height)),canvas=document.createElement('canvas');canvas.width=Math.round(im.width*scale);canvas.height=Math.round(im.height*scale);canvas.getContext('2d').drawImage(im,0,0,canvas.width,canvas.height);let data=canvas.toDataURL('image/jpeg',.72),a=readAnalytics(ANALYTICS_STORE.photos);a.unshift({id:'ph_'+Date.now()+'_'+Math.random().toString(36).slice(2,6),clientId:cid,date:cairoToday(),label:$('photoLabel').value||'صورة تقدم',data});try{writeAnalytics(ANALYTICS_STORE.photos,a);saved++;if(saved===files.length){$('progressPhoto').value='';renderDashboard();toast('تم حفظ الصور على الجهاز')}}catch(e){toast('مساحة التخزين ممتلئة؛ قلل عدد الصور أو حجمها')}};im.src=reader.result};reader.readAsDataURL(file)})}"
AM_TARGET_LINE = "function saveProgressPhotos(){let cid=selectedDashClient(),files=[...($('progressPhoto').files||[])];if(!cid){toast('اختار المتدرب أولًا');return}if(!files.length){toast('اختار صورة واحدة على الأقل');return}let saved=0;files.forEach(file=>{if(!file.type.startsWith('image/'))return;let reader=new FileReader();reader.onload=()=>{let im=new Image();im.onload=async()=>{let scale=Math.min(1,1000/Math.max(im.width,im.height)),canvas=document.createElement('canvas');canvas.width=Math.round(im.width*scale);canvas.height=Math.round(im.height*scale);canvas.getContext('2d').drawImage(im,0,0,canvas.width,canvas.height);let data=window.cshShrink?await window.cshShrink(canvas.toDataURL('image/jpeg',.82)):canvas.toDataURL('image/jpeg',.72),a=readAnalytics(ANALYTICS_STORE.photos);a.unshift({id:'ph_'+Date.now()+'_'+Math.random().toString(36).slice(2,6),clientId:cid,date:cairoToday(),label:$('photoLabel').value||'صورة تقدم',data});try{writeAnalytics(ANALYTICS_STORE.photos,a);saved++;if(saved===files.length){$('progressPhoto').value='';renderDashboard();toast('تم حفظ الصور على الجهاز')}}catch(e){toast('مساحة التخزين ممتلئة؛ قلل عدد الصور أو حجمها')}};im.src=reader.result};reader.readAsDataURL(file)})}"

failed = False

s = open(IDX, encoding='utf-8').read()
if hashlib.sha256(s.encode()).hexdigest() != IDX_SHA:
    for old, new in IDX_PAIRS:
        n = s.count(old)
        if n != 1:
            print('FAILED index anchor found', n, 'times:', old[:60]); failed = True; break
        s = s.replace(old, new)
    if not failed:
        h = hashlib.sha256(s.encode()).hexdigest()
        if h != IDX_SHA:
            print('FAILED index result sha', h); failed = True
        else:
            open(IDX, 'w', encoding='utf-8').write(s); print('index.html written', len(s.encode()), 'bytes')
else:
    print('index.html already at target')

a = open(AM, encoding='utf-8').read()
if hashlib.sha256(a.encode()).hexdigest() != AM_SHA:
    lines = a.split('\n')
    hits = [i for i, l in enumerate(lines) if l == AM_LIVE_LINE]
    if len(hits) != 1:
        print('FAILED app-main: live line found', len(hits), 'times'); failed = True
    else:
        lines[hits[0]] = AM_TARGET_LINE
        a2 = '\n'.join(lines)
        h = hashlib.sha256(a2.encode()).hexdigest()
        if h != AM_SHA:
            print('FAILED app-main result sha', h); failed = True
        else:
            open(AM, 'w', encoding='utf-8').write(a2); print('app-main.js written', len(a2.encode()), 'bytes')
else:
    print('app-main.js already at target')

sys.exit(1 if failed else 0)
