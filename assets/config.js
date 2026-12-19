// إعدادات المنصة — بتتملا مرة واحدة بس بعد ما يتعمل مشروع Firebase المجاني.
// الأرقام دي مش سرية: Firebase مصممها إنها تبقى في الصفحة، والحماية في قواعد firestore.rules.
window.P100_CONFIG = {
  // انسخ هنا firebaseConfig من: Firebase Console ← Project settings ← Your apps ← Web app
  firebase: {
    apiKey: "AIzaSyDABrMyzVjSDVdbaxuZ8JbvPfTHgx9oBHQ",
    authDomain: "physics-81d1e.firebaseapp.com",
    projectId: "physics-81d1e",
    storageBucket: "physics-81d1e.firebasestorage.app",
    messagingSenderId: "471320596870",
    appId: "1:471320596870:web:988587faa202ee49701c07"
  },
  // بصمة SHA-256 لإيميل حساب المدرس (الإيميل نفسه مش مكتوب هنا عشان المستودع عام)
  // مفتاح الإشعارات العام (VAPID). المفتاح السري بتاعه متخزن في GitHub Secrets بس
  vapidPublicKey: "BHu3r5sRJXNmVA1Zu2wdGorByNGVitO5_XHIBOhgLn1ASpkR91FOruu_H1Dvq2oMkF9MHPrTY1HfPRXEAdeTtjo",
  teacherEmailHash: "06770f88dbb102c42ac5200970072ed16016827350e425ab1523fbfbee4c9f01"
};
