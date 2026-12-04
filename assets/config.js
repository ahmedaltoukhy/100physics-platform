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
  // إيميل حساب المدرس (نفس الإيميل المكتوب في firestore.rules)
  teacherEmail: ""
};
