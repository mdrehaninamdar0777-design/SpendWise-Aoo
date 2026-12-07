/**
 * SpendWise — Firebase Authentication (centralized)
 * firebase-auth.js | ES module
 *
 * Firebase Auth is the ONLY trusted authentication mechanism.
 * No localStorage credentials, no btoa, no sw_session fallback.
 */

import { initializeApp } from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js';
import {
  getAuth,
  setPersistence,
  browserLocalPersistence,
  browserSessionPersistence,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signInWithPopup,
  GoogleAuthProvider,
  sendPasswordResetEmail,
  onAuthStateChanged,
  signOut,
  updateProfile,
} from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js';
import { firebaseConfig } from './firebase-config.js';

const app  = initializeApp(firebaseConfig);
const auth = getAuth(app);

/* ── Error mapping ── */
const AUTH_ERRORS = {
  'auth/invalid-email':                          'Please enter a valid email address.',
  'auth/user-disabled':                          'This account has been disabled. Contact support.',
  'auth/user-not-found':                         'Invalid email or password.',
  'auth/wrong-password':                         'Invalid email or password.',
  'auth/invalid-credential':                     'Invalid email or password.',
  'auth/email-already-in-use':                   'An account with this email already exists.',
  'auth/weak-password':                          'Password must be at least 8 characters.',
  'auth/password-does-not-meet-requirements':    'Password does not meet security requirements.',
  'auth/too-many-requests':                      'Too many attempts. Please try again later.',
  'auth/network-request-failed':                 'Network error. Check your connection and try again.',
  'auth/popup-closed-by-user':                   'Sign-in cancelled.',
  'auth/popup-blocked':                          'Popup blocked. Allow popups and try again.',
  'auth/cancelled-popup-request':                'Sign-in cancelled.',
  'auth/account-exists-with-different-credential':'An account already exists with different credentials. Sign in with email/password.',
  'auth/requires-recent-login':                  'Please sign in again to continue.',
  'auth/operation-not-allowed':                  'This sign-in method is not enabled. Enable it in Firebase Console.',
};

export function friendlyAuthError(err) {
  const code = err?.code || '';
  return AUTH_ERRORS[code] || 'Something went wrong. Please try again.';
}

/* ── Persistence ── */
export async function setAuthPersistence(remember) {
  await setPersistence(auth, remember ? browserLocalPersistence : browserSessionPersistence);
}

/* ── Auth actions ── */
export async function registerWithEmail(name, email, password) {
  const cred = await createUserWithEmailAndPassword(auth, email, password);
  await updateProfile(cred.user, { displayName: name });
  return cred.user;
}

export async function loginWithEmail(email, password) {
  const cred = await signInWithEmailAndPassword(auth, email, password);
  return cred.user;
}

const googleProvider = new GoogleAuthProvider();
export async function loginWithGoogle() {
  const cred = await signInWithPopup(auth, googleProvider);
  return cred.user;
}

export async function resetPassword(email) {
  await sendPasswordResetEmail(auth, email);
}

export async function logout() {
  await signOut(auth);
}

export async function changeDisplayName(name) {
  if (!auth.currentUser) throw new Error('Not authenticated');
  await updateProfile(auth.currentUser, { displayName: name });
}

export function getCurrentUser() {
  return auth.currentUser;
}

export function observeAuth(callback, error) {
  return onAuthStateChanged(auth, callback, error);
}

/* Bridge for classic (non-module) scripts — see index.html. */
window.SpendWiseAuth = {
  observeAuth,
  logout,
  changeDisplayName,
  getCurrentUser,
};