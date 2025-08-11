// Import des modules Firebase
import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";

// 🔹 Config Firebase (remplace par tes infos)
const firebaseConfig = {
  apiKey: "AIzaSyCAkQFup9M-iiR6E4m8Ruuq2Iy3P8rMI1w",
  authDomain: "doctor-app-456cd.firebaseapp.com",
  projectId: "doctor-app-456cd",
  storageBucket: "doctor-app-456cd.firebasestorage.app",
  messagingSenderId: "800905655563",
  appId: "1:800905655563:web:20e8a30644088c3743de0e"
};

// Initialisation
const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);
export const storage = getStorage(app);
