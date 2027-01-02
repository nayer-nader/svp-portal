<!-- Nayer Nader was coding here -->
# Uploading student results from the website / رفع النتائج من الموقع

## English
1. **One time only:** make a staff account with `admin-tools.bat` (option 1). Publish the new `firestore.rules`
   (Firebase Console > Firestore Database > Rules > paste the file > Publish).
2. Open the website, sign in with the staff e-mail, press **Upload results (Excel)**.
3. Drag the Excel files (Preparatory, Primary ... all together is fine). The page shows how many students it found per grade,
   the notes (for example user names that start with the wrong number) and any problems.
4. Press **Publish to the website**. Wait for the green "Done".
5. Next term / month: update the Excel files and upload them again. Students keep their own passwords; only the marks change.

Limits: Google allows roughly 100 NEW accounts per hour from one internet connection. If you have more, the page stops and tells you;
wait an hour and upload the same files again - students already done are not repeated.

## بالعربي
1. **مرة واحدة فقط:** أنشئ حساب إدارة من `admin-tools.bat` (الخيار 1)، وانشر ملف `firestore.rules` الجديد
   (Firebase Console ← Firestore Database ← Rules ← الصق الملف ← Publish).
2. افتح الموقع وادخل بإيميل الإدارة واضغط **رفع النتائج (Excel)**.
3. اسحب ملفات الإكسل (الإعدادي والابتدائي معاً لا مشكلة). ستظهر أعداد الطلاب لكل صف وأي ملاحظات أو مشاكل.
4. اضغط **نشر على الموقع** وانتظر حتى تظهر رسالة "تم".
5. في الشهر أو الترم التالي: حدّث ملفات الإكسل وارفعها مرة أخرى. الطلاب يحتفظون بكلمات مرورهم، وتتغير الدرجات فقط.

الحد: جوجل تسمح بحوالي 100 حساب **جديد** في الساعة من نفس الإنترنت. إذا زاد العدد تتوقف الصفحة وتخبرك؛ انتظر ساعة وارفع الملفات نفسها،
والطلاب الذين تم رفعهم لا يتكررون.
