import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider } from "firebase/auth";

const firebaseConfig = {
  apiKey: "AIzaSyCFIkDEwG1u6yq8RdkeADb6rhbEqm4Bxuo",
  authDomain: "nxuse-6b89b.firebaseapp.com",
  projectId: "nxuse-6b89b",
  storageBucket: "nxuse-6b89b.firebasestorage.app",
  messagingSenderId: "988109758500",
  appId: "1:988109758500:web:66a4d0a8be0a76fceef8b1",
  measurementId: "G-954VMKM8YW"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();
