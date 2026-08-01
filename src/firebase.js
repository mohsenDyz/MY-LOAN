import { initializeApp } from "firebase/app";
import { 
  getAuth, 
  createUserWithEmailAndPassword, 
  signInWithEmailAndPassword, 
  signOut, 
  onAuthStateChanged,
  GoogleAuthProvider,
  signInWithPopup
} from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyBAfiVefkeMlXlltXeEIwoOHp2IIO_mJw0",
  authDomain: "my-loan-app-866d4.firebaseapp.com",
  projectId: "my-loan-app-866d4",
  storageBucket: "my-loan-app-866d4.firebasestorage.app",
  messagingSenderId: "434559103748",
  appId: "1:434559103748:web:ffb43327f7e9103a5cd651",
  measurementId: "G-VNDFK2JG71"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
export const googleProvider = new GoogleAuthProvider();

export { 
  createUserWithEmailAndPassword, 
  signInWithEmailAndPassword, 
  signOut, 
  onAuthStateChanged,
  signInWithPopup
};