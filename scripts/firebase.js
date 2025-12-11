import { initializeApp } from "https://www.gstatic.com/firebasejs/12.6.0/firebase-app.js";
import {
  getAuth,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  GoogleAuthProvider,
  fetchSignInMethodsForEmail,
  signInWithPopup,
  onAuthStateChanged,
} from "https://www.gstatic.com/firebasejs/12.6.0/firebase-auth.js";
import {
  getFirestore,
  setDoc,
  getDoc,
  doc,
  updateDoc,
  collection,
  getDocs,
  deleteDoc,
  arrayUnion,
  query,
  where,
  serverTimestamp,
} from "https://www.gstatic.com/firebasejs/12.6.0/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyB3kKBG370R5FWpC7rT72X39urD08pfjqQ",
  authDomain: "classconnect-5904a.firebaseapp.com",
  projectId: "classconnect-5904a",
  storageBucket: "classconnect-5904a.firebasestorage.app",
  messagingSenderId: "131053717768",
  appId: "1:131053717768:web:be796ea2425e25667b84bd",
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);
const auth = getAuth(app);
const provider = new GoogleAuthProvider();

export {
  db,
  auth,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  setDoc,
  getDoc,
  doc,
  provider,
  signInWithPopup,
  fetchSignInMethodsForEmail,
  signOut,
  getAuth,
  onAuthStateChanged,
  updateDoc,
  collection,
  getDocs,
  deleteDoc,
  arrayUnion,
  query,
  where,
  serverTimestamp,
};
