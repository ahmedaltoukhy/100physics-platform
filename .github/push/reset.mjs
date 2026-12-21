// باسورد جديد لطالب نسي الباسورد: بيقرا طلبات المدرس من pwreset/{uid}، يغيّر الباسورد، ويمسح الطلب
// بيشتغل بحساب الخدمة (FIREBASE_SA) لأن تغيير باسورد حد تاني محتاج صلاحية Admin
import { initializeApp, cert } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import { getFirestore } from 'firebase-admin/firestore';

initializeApp({ credential: cert(JSON.parse(process.env.FIREBASE_SA)) });
const auth = getAuth();
const db = getFirestore();

const snap = await db.collection('pwreset').get();
console.log('pending resets:', snap.size);
for (const d of snap.docs) {
  const pw = d.get('pw');
  try {
    if (typeof pw !== 'string' || pw.length < 6) throw new Error('bad password');
    const u = await auth.getUser(d.id);
    if (!u.email || !u.email.endsWith('@students.100physics.app')) throw new Error('not a student account');
    await auth.updateUser(d.id, { password: pw });
    console.log('reset ok:', d.id);
  } catch (e) {
    console.log('reset failed:', d.id, e.code || e.message);
  }
  await d.ref.delete();
}
