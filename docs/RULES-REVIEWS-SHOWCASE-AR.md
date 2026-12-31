# قواعد Firestore: التقييمات والمعرض (ناقصة — لازم تتنشر)

## المشكلة
مجموعتين `reviews` و`showcase` مالهمش قواعد في الملف المنشور، فالقاعدة العامة الأخيرة
(`match /{document=**} { allow read, write: if false; }`) بترفضهم. النتيجة:
- المتدرب مش يقدر يبعت تقييمه.
- الكابتن مش يقدر يقرا التقييمات ولا ينشرها.
- صفحة العرض مش تقدر تقرا المعرض المنشور.

اتأكدنا من ده على السيرفر: كل محاولة قراءة أو كتابة على المجموعتين رجّعت 403 PERMISSION_DENIED،
حتى القراءة بحساب الكابتن.

## النص اللي يتنشر
افتح Firebase Console ← Firestore Database ← Rules، وحط الكود ده قبل آخر سطر
(`match /{document=**} { allow read, write: if false; }`):

```
    // ===== معرض البرامج المنشورة =====
    match /showcase/main {
      allow get: if true;
      allow list, write: if isCoach();
    }

    // ===== تقييمات المتدربين =====
    match /reviews/{tid} {
      allow get: if isCoach() || resource.data.get('published', false) == true;
      allow list: if isCoach();
      allow create: if isTrainee()
        && (isMember(tid) || hasApprovedLink(tid))
        && request.resource.data.uid == request.auth.uid
        && request.resource.data.get('published', false) == false
        && request.resource.data.stars is int
        && request.resource.data.stars >= 1
        && request.resource.data.stars <= 5
        && request.resource.data.get('name', '') is string
        && request.resource.data.get('name', '').size() <= 40
        && request.resource.data.get('text', '') is string
        && request.resource.data.get('text', '').size() <= 300
        && request.resource.data.createdAt is number
        && request.resource.data.updatedAt is number;
      allow update: if isCoach()
        || (isTrainee()
          && resource.data.uid == request.auth.uid
          && request.resource.data.uid == resource.data.uid
          && request.resource.data.get('published', false) == false
          && request.resource.data.stars is int
          && request.resource.data.stars >= 1
          && request.resource.data.stars <= 5
          && request.resource.data.get('name', '') is string
          && request.resource.data.get('name', '').size() <= 40
          && request.resource.data.get('text', '') is string
          && request.resource.data.get('text', '').size() <= 300
          && request.resource.data.updatedAt is number);
      allow delete: if isCoach();
    }
```

## بعد النشر — اختبار سريع
1. من تطبيق الكابتن: «تقييمات المتدربين» في «المزيد» ← لازم تظهر التقييمات (مش رسالة خطأ).
2. من تطبيق المتدرب: بعد تمرين، الكارت يظهر ويتبعت من غير رسالة خطأ.
3. من صفحة العرض: البرامج المنشورة تظهر للزائر من غير تسجيل دخول.

## ملاحظات
- التقييم مربوط برقم المتدرب (`reviews/{tid}`)، والمتدرب يقدر يعدّل تقييمه هو بس، وميقدرش ينشره بنفسه.
- المعرض مستند واحد `showcase/main` — قراءته مفتوحة للزائر، وكتابته للكابتن بس.
