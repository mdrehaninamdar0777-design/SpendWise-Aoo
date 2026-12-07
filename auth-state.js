/**
 * SpendWise — Shared Auth State Resolution
 * auth-state.js | ES module
 *
 * Provides a single, shared promise that resolves when Firebase
 * has definitively resolved the authentication state (either a user
 * or a confirmed null). Both login.html and index.html import this
 * to avoid duplicate observers and redirect races.
 */

import { observeAuth } from './firebase-auth.js';

let _authResolved = false;
let _authUser = null;
let _authPromise = null;
let _authResolve = null;
let _authReject = null;

/**
 * Returns a promise that resolves when Firebase has finished its
 * initial auth state restoration and we have a definitive answer
 * (user object or confirmed null).
 * Waits indefinitely — no timeout that would assume unauthenticated.
 */
export function waitForAuth() {
  if (_authResolved) {
    return Promise.resolve(_authUser);
  }
  if (_authPromise) {
    return _authPromise;
  }
  _authPromise = new Promise((resolve) => {
    _authResolve = resolve;
    // No timeout: wait indefinitely for Firebase to restore auth state.
    // The page stays in a "loading" state until Firebase gives a definitive answer.
  });
  return _authPromise;
}

/**
 * Internal: called by the shared observer when auth state changes.
 * Only resolves the promise once — on the first definitive result.
 */
function _resolveAuth(user) {
  if (_authResolved) return;
  _authResolved = true;
  _authUser = user;
  if (_authResolve) _authResolve(user);
}

/**
 * Internal: set up the single shared observer.
 * This runs once when this module is first imported.
 */
function _initSharedObserver() {
  observeAuth((user) => {
    // Firebase calls this initially with the restored user (or null)
    // and then again on any auth change. We only care about the first
    // definitive result for the page-load redirect decision.
    if (!_authResolved) {
      _resolveAuth(user);
    }
  });
}

_initSharedObserver();

/**
 * Get the current auth user (synchronous, may be null if not yet resolved).
 */
export function getAuthUser() {
  return _authUser;
}

/**
 * Check if auth has been resolved.
 */
export function isAuthResolved() {
  return _authResolved;
}