# تحديث القواعد المقترح (لا يُنشر قبل ما الكود المرافق يطلع)

## ١) تجربة واحدة لكل رقم/إيميل
المشكلة: القواعد بتسمح بإنشاء تجربة جديدة كل مرة، ومفيش شرط إن الرقم ما اتعملوش تجربة قبل كده.

الكود بقى يكتب `contactHash` (هاش الرقم/الإيميل) على وثيقة التجربة، وكمان بينشئ
`trialContacts/{contactHash}` في نفس الدفعة. القواعد لازم تتأكد إن الاتنين حصلوا مع بعض.

في `validTrialCreate(tid)` نضيف الحقل والشرطين:

```javascript
        && d.keys().hasOnly(['name','contact','contactHash','trial','trialDays','trialStartedAt','ownerUid','program','createdAt','updatedAt','source','from','ref'])
        && d.contactHash is string && d.contactHash.size() == 64
        && getAfter(/databases/$(database)/documents/trialContacts/$(d.contactHash)).data.tid == tid
```

`trialContacts` قاعدتها الحالية بتسمح بالإنشاء بس، وإنشاء وثيقة موجودة أصلاً بيفشل تلقائيًا —
فلو نفس الرقم عمل تجربة قبل كده، الدفعة كلها هتفشل ومفيش تجربة تانية. (اتأكد إن قاعدتها فيها
`request.resource.data.uid == request.auth.uid` زي ما هي.)

**الكود اترفع خلاص** (trial.html بيكتب contactHash، ولو القواعد القديمة رفضت بيعيد المحاولة
من غير الحقل عشان التجربة ما تقفش). يعني ينفع تنشر القواعد في أي وقت من غير ما تقطع التجارب.

## ٢) قفل الاشتراك اللي خلص (سماح ٣ أيام)
المشكلة: القواعد بتفحص التجربة والتجميد بس، مفيش فحص لتاريخ نهاية الاشتراك.

`trainees/{tid}.sub = {end: 'YYYY-MM-DD', status: 'نشط', ...}` — تاريخ نصي، والقواعد مش بتعرف
تحوّل نص لتاريخ. فالحل: الكلاينت يكتب كمان `subEndTs` (Timestamp) مع أي تحديث للاشتراك.

```javascript
    function subOpen(tid) {
      let t = tdoc(tid);
      return !t.get('sub', {}).keys().hasAny(['end'])
        || t.get('sub', {}).get('status', '') != 'نشط'
        || !t.get('subEndTs', null) == false && request.time < t.subEndTs + duration.value(3, 'd');
    }
```
(الشكل النهائي بعد ما `subEndTs` يبقى موجود: `request.time < t.subEndTs + duration.value(3,'d')`.)

وتتحط في `canAccess` و`canWrite` كده:

```javascript
    function canAccess(tid) { return isCoach() || ((isMember(tid) || hasApprovedLink(tid)) && subOpen(tid)); }
    function canWrite(tid)  { return isCoach() || ((isMember(tid) || hasApprovedLink(tid)) && trialOpen(tid) && subOpen(tid)); }
```

**الكود المطلوب قبل النشر:** أي مكان بيكتب `sub.end` يكتب معاه `subEndTs` كـTimestamp
(٣ أيام سماح محسوبة في القواعد، مش في الكلاينت).

## ٣) نشر ملفات السيرفر يبقى يدوي
مش موضوع قواعد — ده إعداد نشر: `csh-push.js` و`ai.js` المفروض ما ينشروش تلقائي مع أي push.
الحل: تشيلهم من النشر التلقائي (أو تحطهم في مسار بينشر بعد الاختبارات بس)، وتنشرهم بأمر يدوي.

---
**ملاحظة مهمة:** القواعد دي متعتمدة على تغييرات في الكود (contactKey و subEndTs). لو اتنشرت
قبل الكود، التجارب الجديدة هتترفض والاشتراكات هتتقفل غلط. الترتيب الصح: كود → اختبار → نشر قواعد.
