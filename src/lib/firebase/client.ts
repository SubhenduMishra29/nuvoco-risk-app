// Import the functions you need from the SDKs you need
import { initializeApp, getApps, getApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getAuth } from "firebase/auth";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyB6fbbPcrekJc1y4SQq2JvKSV57-UltWIk",
  authDomain: "studio-7714507343-51ffb.firebaseapp.com",
  projectId: "studio-7714507343-51ffb",
  storageBucket: "studio-7714507343-51ffb.firebasestorage.app",
  messagingSenderId: "374260447780",
  appId: "1:374260447780:web:dd4c024c1bdc2a60d9f6b1"
};

// Initialize Firebase
const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();
const db = getFirestore(app);
const auth = getAuth(app);

export { db, auth };
