/* Ganti semua nilai "ISI_..." dengan konfigurasi dari Firebase Console:
   Project settings > General > Your apps > Web app > SDK setup and configuration > Config.
   Nilai ini boleh publik. Data dilindungi oleh firestore.rules dan daftar Authorized domains. */
const FIREBASE_CONFIG = {
  apiKey: "ISI_API_KEY",
  authDomain: "ISI_PROJECT_ID.firebaseapp.com",
  projectId: "ISI_PROJECT_ID",
  storageBucket: "ISI_PROJECT_ID.firebasestorage.app",
  messagingSenderId: "ISI_SENDER_ID",
  appId: "ISI_APP_ID"
};
