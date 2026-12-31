# تحديث القواعد المقترح (لا يُنشر قبل ما الكود المرافق يطلع)

## ١) تجربة واحدة لكل رقم/إيميل
المشكلة: القواعد بتسمح بإنشاء تجربة جديدة كل مرة، ومفيش شرط إن الرقم ما اتعملوش تجربة قبل كده.

الحل: مجموعة جديدة `trialByContact/{key}` مفتاحها الرقم/الإيميل بعد التنضيف (حروف صغيرة وأرقام).
الإنشاء مسموح مرة واحدة بس (`!exists`)، وإنشاء التجربة نفسه مش مقبول غير لو نفس الدفعة
بتنشئ المفتاح ده وبيشاور على نفس الـtid.

```javascript
    match /trialByContact/{key} {
      allow create: if isTrainee()
        && key.size() >= 6 && key.size() <= 120
        && request.resource.data.keys().hasOnly(['tid', 'uid', 'at'])
        && request.resource.data.uid == request.auth.uid
        && request.resource.data.tid is string
        && request.resource.data.at is number
        && !exists(/databases/$(database)/documents/trialByContact/$(key));
      allow read, update, delete: if isCoach();
    }
```

وفي `validTrialCreate(tid)` نضيف الحقل `contactKey` والشرط:

```javascript
        && d.keys().hasOnly(['name','contact','contactKey','trial','trialDays','trialStartedAt','ownerUid','program','createdAt','updatedAt','source','from','ref'])
        && d.contactKey is string && d.contactKey.size() >= 6 && d.contactKey.size() <= 120
        && getAfter(/databases/$(database)/documents/trialByContact/$(d.contactKey)).data.tid == tid
```

**الكود المطلوب قبل النشر:** فورم التسجيل يكتب `contactKey` على وثيقة التجربة + ينشئ
`trialByContact/{contactKey}` في نفس الـbatch. من غير ده كل تجربة جديدة هتترفض.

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
