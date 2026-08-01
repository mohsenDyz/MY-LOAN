import { initializeApp } from "firebase/app";
import { 
  getAuth, 
  createUserWithEmailAndPassword, 
  signInWithEmailAndPassword, 
  signOut, 
  onAuthStateChanged 
} from "firebase/auth";
import { getFirestore } from "firebase/firestore";

// تنظیمات جدید و اختصاصی شما
const firebaseConfig = {
  apiKey: "AIzaSyBAfiVefkeMlXlltXeEIwoOHp2IIO_mJw0",
  authDomain: "my-loan-app-866d4.firebaseapp.com",
  projectId: "my-loan-app-866d4",
  storageBucket: "my-loan-app-866d4.firebasestorage.app",
  messagingSenderId: "434559103748",
  appId: "1:434559103748:web:ffb43327f7e9103a5cd651",
  measurementId: "G-VNDFK2JG71"
};

// راه اندازی فایربیس
const app = initializeApp(firebaseConfig);

// خروجی گرفتن برای استفاده در پروژه
export const auth = getAuth(app);
export const db = getFirestore(app);

export { 
  createUserWithEmailAndPassword, 
  signInWithEmailAndPassword, 
  signOut, 
  onAuthStateChanged 
};