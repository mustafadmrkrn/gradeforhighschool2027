// Firebase bağlantısı: Google ile giriş ve Firestore kaydı.
// Her öğretmenin verisi kendi hesabının altındadır: ogretmenler/{uid}/classes ve /grades
import { initializeApp } from "https://www.gstatic.com/firebasejs/13.5.1/firebase-app.js";
import { getAuth, onAuthStateChanged, GoogleAuthProvider, signInWithPopup, signOut } from "https://www.gstatic.com/firebasejs/13.5.1/firebase-auth.js";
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

// Hata varsa kullanıcıya gösterilecek metni döndürür.
export async function signIn() {
  try {
    await signInWithPopup(auth, new GoogleAuthProvider());
  } catch (e) {
    return {
      "auth/popup-closed-by-user": "Giriş penceresi kapandı. Yeniden dene.",
      "auth/cancelled-popup-request": "Giriş penceresi kapandı. Yeniden dene.",
      "auth/popup-blocked": "Tarayıcı giriş penceresini engelledi. Açılır pencerelere izin ver.",
      "auth/unauthorized-domain": "Bu adres Firebase'de izinli değil. Authentication > Settings > Authorized domains bölümüne " + location.hostname + " ekle.",
      "auth/operation-not-allowed": "Google ile giriş kapalı. Firebase'de Authentication > Sign-in method bölümünden aç."
    }[e.code] || "Giriş yapılamadı (" + (e.code || "bilinmeyen hata") + ").";
  }
}

export const signOutNow = () => signOut(auth);
