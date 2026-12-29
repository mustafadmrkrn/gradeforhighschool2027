// Firebase bağlantısı: kullanıcı adı ve şifreyle giriş ve Firestore kaydı.
// Her öğretmenin verisi kendi hesabının altındadır: ogretmenler/{uid}/classes ve /grades
import { initializeApp } from "https://www.gstatic.com/firebasejs/13.5.1/firebase-app.js";
import { getAuth, onAuthStateChanged, browserSessionPersistence, setPersistence, signInWithEmailAndPassword, signOut } from "https://www.gstatic.com/firebasejs/13.5.1/firebase-auth.js";
import { getFirestore, collection, doc, onSnapshot, setDoc } from "https://www.gstatic.com/firebasejs/13.5.1/firebase-firestore.js";
import { firebaseConfig } from "./firebase-config.js";

let auth = null;

// Yerel önbellek bilerek açılmadı: ortak okul bilgisayarında not kalmasın.
function makeStore(fs, uid) {
  const root = ["ogretmenler", uid];
  return {
    listen: (name, next, error) =>
      onSnapshot(collection(fs, ...root, name), { includeMetadataChanges: true }, next, error),
    doc: path => {
      const ref = doc(fs, ...root, ...path.split("/"));
      return {
        set: data => setDoc(ref, data),
        merge: data => setDoc(ref, data, { merge: true })
      };
    }
  };
}

export function connect(ui) {
  if (!firebaseConfig.apiKey || !firebaseConfig.projectId) return ui.noConfig();
  const app = initializeApp(firebaseConfig);
  auth = getAuth(app);
  auth.languageCode = "tr";
  const fs = getFirestore(app);
  let current = null;
  onAuthStateChanged(auth, user => {
    if (user && !current) { current = user.uid; ui.in(user, makeStore(fs, user.uid)); }
    else if (current && user?.uid !== current) location.reload(); // oturum değişti
    else if (!user) ui.out();
  });
}

// Firebase e-posta ister; kullanıcı adı bu ekle e-postaya çevrilir.
// Hesap, Firebase Console > Authentication > Users bölümünden açılır. Şifre koda yazılmaz.
const DOMAIN = "@notpaneli.example.com";
export const userName = user => (user.email || "").replace(DOMAIN, "");

// Hata varsa kullanıcıya gösterilecek metni döndürür.
export async function signIn(name, password) {
  name = name.trim();
  try {
    await setPersistence(auth, browserSessionPersistence); // sekme kapanınca oturum biter
    await signInWithEmailAndPassword(auth, name.includes("@") ? name : name.toLowerCase() + DOMAIN, password);
  } catch (e) {
    const wrong = "Kullanıcı adı veya şifre yanlış.";
    return {
      "auth/invalid-credential": wrong,
      "auth/wrong-password": wrong,
      "auth/user-not-found": wrong,
      "auth/invalid-email": wrong,
      "auth/too-many-requests": "Çok fazla deneme yapıldı. Biraz bekleyip yeniden dene.",
      "auth/network-request-failed": "İnternet bağlantısı yok.",
      "auth/operation-not-allowed": "Şifreyle giriş kapalı. Firebase'de Authentication > Sign-in method bölümünden Email/Password'ü aç."
    }[e.code] || "Giriş yapılamadı (" + (e.code || "bilinmeyen hata") + ").";
  }
}

export const signOutNow = () => signOut(auth);
