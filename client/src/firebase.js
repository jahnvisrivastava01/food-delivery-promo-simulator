import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import firebaseConfig from './firebaseConfig';

export const auth = getAuth(initializeApp(firebaseConfig));
