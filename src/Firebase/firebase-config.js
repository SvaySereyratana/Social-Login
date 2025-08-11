// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyB-e9Y1c7DCLD9xYdgRa1Zwdx-TdNIsdNU",
  authDomain: "react-social-login-c63eb.firebaseapp.com",
  projectId: "react-social-login-c63eb",
  storageBucket: "react-social-login-c63eb.firebasestorage.app",
  messagingSenderId: "568076043258",
  appId: "1:568076043258:web:613b875a9df5c858495a43",
  measurementId: "G-4LGC6LH4HH"
};

// Initialize Firebase app
const app = initializeApp(firebaseConfig);

// Export Firebase services you need
export const auth = getAuth(app);