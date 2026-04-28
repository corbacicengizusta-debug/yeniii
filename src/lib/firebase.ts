import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { getStorage } from 'firebase/storage';
import firebaseConfig from '../../firebase-applet-config.json';

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const storage = getStorage(app);
// Explicitly use the correct database ID from config
const dbId = firebaseConfig.firestoreDatabaseId || 'ai-studio-20da8220-296c-42f8-9640-69e806c4e4b0';
export const db = getFirestore(app, dbId);

export default app;
