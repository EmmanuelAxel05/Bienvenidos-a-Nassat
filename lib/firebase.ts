// lib/firebase.ts
import { initializeApp } from "firebase/app";
import { getDatabase } from "firebase/database";
import { getStorage } from "firebase/storage";

// --- Reemplaza estos valores con los de tu proyecto ---
const firebaseConfig = {
  apiKey: "AIzaSyBAyjWyV652haZ2oSJM45WKinwgjpeBOKQ",
  authDomain: "emma9points.firebaseapp.com",
  databaseURL: "https://emma9points-default-rtdb.firebaseio.com",
  projectId: "emma9points",
  storageBucket: "emma9points.appspot.com",
  messagingSenderId: "915417335821",
  appId: "1:915417335821:web:09afb0aa895c93a1f0ad44",
  measurementId: "G-DTDLL5H3X1"
};

const app = initializeApp(firebaseConfig);

// Exportamos tanto la base de datos como el storage:
export const database = getDatabase(app);
export const storage = getStorage(app);
