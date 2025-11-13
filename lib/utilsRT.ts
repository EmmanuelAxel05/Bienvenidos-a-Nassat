// lib/utilsRT.ts
import {
  ref,
  onValue,
  get,
  push,
  set,
  update,
  remove,
  type DataSnapshot,
} from "firebase/database";
import { database } from "./firebase";
import { getStorage, ref as sRef, uploadBytes, getDownloadURL } from "firebase/storage";
import { initializeApp } from "firebase/app";

// ... tu inicialización de Firebase ...

export async function uploadImageToStorage(
  carpeta: string,
  file: File
): Promise<string> {
  const storage = getStorage(); // asumiendo ya lo inicializaste
  const nombreArchivo = `${carpeta}/${Date.now()}_${file.name}`;
  const referencia = sRef(storage, nombreArchivo);
  await uploadBytes(referencia, file);
  return await getDownloadURL(referencia);
}
/** 
 * onValueRT: se suscribe en tiempo real a la ruta que indiques.
 */
export function onValueRT(
  ruta: string,
  callback: (snapshot: DataSnapshot) => void
): () => void {
  const referencia = ref(database, ruta);
  const unsubscribe = onValue(referencia, callback);
  return () => unsubscribe();
}

/** 
 * getOnceRT: lee una sola vez el contenido de la ruta indicada.
 */
export async function getOnceRT(ruta: string): Promise<any> {
  const referencia = ref(database, ruta);
  const snap = await get(referencia);
  return snap.exists() ? snap.val() : null;
}

/** 
 * createNodeRT: crea un nuevo hijo en la ruta indicada.
 */
export async function createNodeRT(
  ruta: string,
  data: any
): Promise<void> {
  const referencia = ref(database, ruta);
  const nuevoRef = push(referencia);
  await set(nuevoRef, data);
}

/** 
 * getAllNodesRT: obtiene todos los elementos (como array) de la ruta indicada.
 */
export async function getAllNodesRT(ruta: string): Promise<any[]> {
  const obj = await getOnceRT(ruta);
  if (!obj) return [];
  return Object.entries(obj).map(([key, val]) => ({
    id: key,
    ...(val as any),
  }));
}

/** 
 * updateRT: actualiza (merge) los campos del nodo en la ruta indicada.
 * Ejemplo de uso: await updateRT(`servicios/${id}`, data);
 */
export async function updateRT(ruta: string, data: any): Promise<void> {
  const referencia = ref(database, ruta);
  await update(referencia, data);
}

/** 
 * setRT: escribe (reemplaza) completamente el nodo en la ruta indicada.
 */
export async function setRT(ruta: string, data: any): Promise<void> {
  const referencia = ref(database, ruta);
  await set(referencia, data);
}

/** 
 * deleteNodeRT: elimina el nodo con ID en la ruta indicada.
 * Ej: await deleteNodeRT("servicios", id);
 */
export async function deleteNodeRT(ruta: string, id: string): Promise<void> {
  const referencia = ref(database, `${ruta}/${id}`);
  await remove(referencia);
}

