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

## ٢) قفل الاشتراك اللي خلص (سماح 3 أيام)
المشكلة: القواعد بتفحص التجربة والتجميد بس، مفيش فحص لتاريخ نهاية الاشتراك.

`sub.end` تاريخ نصي والقواعد مش بتعرف تحوّله، فالكود بقى يكتب معاه `subEndTs` (Timestamp)
مع كل تجديد. القواعد تفحصه بسماح 3 أيام:

```javascript
    function subOpen(tid) {
      let t = tdoc(tid);
      return !t.get('subEndTs', null).hasAny()
        || request.time < t.subEndTs + duration.value(3, 'd');
    }
```
(لو `subEndTs` مش موجود — يعني متدرب قديم أو اشتراك مفتوح — الوصول مفتوح زي الأول.)

وتتحط في الدخول والكتابة:

```javascript
    function canAccess(tid) { return isCoach() || ((isMember(tid) || hasApprovedLink(tid)) && subOpen(tid)); }
    function canWrite(tid)  { return isCoach() || ((isMember(tid) || hasApprovedLink(tid)) && trialOpen(tid) && subOpen(tid)); }
```

**الكود اترفع خلاص:** join.js بيكتب `subEndTs` مع أي تجديد، ولو القواعد القديمة رفضت الحقل
بيعيد الكتابة من غيره. يعني ينفع تنشر القواعد في أي وقت.

## ٣) نشر ملفات السيرفر يبقى يدوي
مش موضوع قواعد — ده إعداد نشر: `csh-push.js` و`ai.js` المفروض ما ينشروش تلقائي مع أي push.
الحل: تشيلهم من النشر التلقائي (أو تحطهم في مسار بينشر بعد الاختبارات بس)، وتنشرهم بأمر يدوي.

---
**ملاحظة مهمة:** القواعد دي متعتمدة على تغييرات في الكود (contactKey و subEndTs). لو اتنشرت
قبل الكود، التجارب الجديدة هتترفض والاشتراكات هتتقفل غلط. الترتيب الصح: كود → اختبار → نشر قواعد.
