import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  signOut,
  onAuthStateChanged,
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";

const firebaseConfig = {
  apiKey: "AIzaSyBuUXDWSO2nhflN-IO07wBH-QG6IJFu5Uk",
  authDomain: "sahbi-app-7bddb.firebaseapp.com",
  projectId: "sahbi-app-7bddb",
  storageBucket: "sahbi-app-7bddb.firebasestorage.app",
  messagingSenderId: "429210057974",
  appId: "1:429210057974:web:86906634f136393976c0d7",
  measurementId: "G-JPHE6RW8PV",
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const provider = new GoogleAuthProvider();

export async function loginWithGoogle() {
  try {
    const result = await signInWithPopup(auth, provider);
    return result.user;
  } catch (error) {
    alert(`تعذر تسجيل الدخول بحساب Google: ${error.message}`);
    throw error;
  }
}

export async function logoutUser() {
  try {
    await signOut(auth);
  } catch (error) {
    alert(`تعذر تسجيل الخروج: ${error.message}`);
    throw error;
  }
}

export function watchAuthState(callback) {
  return onAuthStateChanged(auth, callback);
}