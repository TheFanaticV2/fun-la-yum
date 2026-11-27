import {initializeApp} from 'https://www.gstatic.com/firebasejs/11.10.0/firebase-app.js';
import {getFirestore,doc} from 'https://www.gstatic.com/firebasejs/11.10.0/firebase-firestore.js';
import {getAuth} from 'https://www.gstatic.com/firebasejs/11.10.0/firebase-auth.js';
import {firebaseConfig} from './config.js';
export const app=initializeApp(firebaseConfig, document.documentElement.hasAttribute('data-public-registration') ? 'registration' : 'administration'), db=getFirestore(app),auth=getAuth(app), counter=doc(db,'event','fun-la-yum');
export const normalize=s=>s.normalize('NFKC').trim().replace(/\s+/g,' ').toLowerCase();
export function message(s,error=false){const el=document.getElementById('message');el.textContent=s;el.classList.toggle('error',error)}
