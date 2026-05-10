import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getAuth, GoogleAuthProvider } from "firebase/auth";

// Paste your actual config object from Firebase below:
const firebaseConfig = {
  apiKey: "AIzaSyB8kMUBuU2Mm_vQR20chI0iwKDdfcfjVJ4",
  authDomain: "newspapervendor.firebaseapp.com",
  projectId: "newspapervendor",
  storageBucket: "newspapervendor.firebasestorage.app",
  messagingSenderId: "766396473717",
  appId: "1:766396473717:web:3bb35dec49d7df3254333c"
};

const app = initializeApp(firebaseConfig);

// This 'db' variable is what we use to talk to your customers collection
export const db = getFirestore(app);
export const auth = getAuth(app);
export const provider = new GoogleAuthProvider();