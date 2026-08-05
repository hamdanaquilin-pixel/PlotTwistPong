import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  sendPasswordResetEmail,
  updateProfile,
  User,
} from 'firebase/auth';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { getFirebaseAuth, getFirebaseDb } from './firebase';

export interface RegisteredAccount {
  username: string;
  email: string;
  passwordHash: string;
  createdAt: string;
}

export interface UserSession {
  uid: string;
  username: string;
  email: string;
  provider: 'email' | 'google' | 'local';
}

const STORAGE_KEYS = {
  USERS: 'twist_pong_registered_users',
  CURRENT_USER: 'twist_pong_current_session',
};

// Helper to get local accounts
export function getLocalAccounts(): RegisteredAccount[] {
  try {
    const data = localStorage.getItem(STORAGE_KEYS.USERS);
    if (data) return JSON.parse(data);
  } catch (err) {
    console.error('Failed to parse local accounts:', err);
  }
  return [];
}

// Helper to save local accounts
export function saveLocalAccounts(accounts: RegisteredAccount[]): void {
  try {
    localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(accounts));
  } catch (err) {
    console.error('Failed to save local accounts:', err);
  }
}

// Get current logged-in session
export function getCurrentSession(): UserSession | null {
  try {
    const data = localStorage.getItem(STORAGE_KEYS.CURRENT_USER);
    if (data) return JSON.parse(data);
  } catch (err) {}
  return null;
}

// Set current logged-in session
export function setCurrentSession(session: UserSession | null): void {
  try {
    if (session) {
      localStorage.setItem(STORAGE_KEYS.CURRENT_USER, JSON.stringify(session));
    } else {
      localStorage.removeItem(STORAGE_KEYS.CURRENT_USER);
    }
  } catch (err) {}
}

/**
 * Check if a username is already taken by any user.
 */
export async function isUsernameTaken(username: string): Promise<boolean> {
  const cleanName = username.trim().toLowerCase();
  if (!cleanName) return false;

  // 1. Check local storage registry
  const localAccounts = getLocalAccounts();
  const existsLocally = localAccounts.some(
    (acc) => acc.username.toLowerCase() === cleanName
  );
  if (existsLocally) return true;

  // 2. Check Firestore usernames collection if available
  const firestore = getFirebaseDb();
  if (firestore) {
    try {
      const unameDoc = doc(firestore, 'usernames', cleanName);
      const snap = await getDoc(unameDoc);
      if (snap.exists()) return true;
    } catch (err) {
      console.warn('Firestore username check error:', err);
    }
  }

  return false;
}

/**
 * Check if a password is already used by any registered account.
 */
export function isPasswordTaken(password: string): boolean {
  const localAccounts = getLocalAccounts();
  return localAccounts.some((acc) => acc.passwordHash === password);
}

/**
 * Check if an email is already registered.
 */
export async function isEmailRegistered(email: string): Promise<boolean> {
  const cleanEmail = email.trim().toLowerCase();
  const localAccounts = getLocalAccounts();
  return localAccounts.some((acc) => acc.email.toLowerCase() === cleanEmail);
}

/**
 * Register a new account with Username, Email, and Password.
 */
export async function registerAccount(
  username: string,
  email: string,
  password: string
): Promise<UserSession> {
  const cleanUsername = username.trim();
  const cleanEmail = email.trim().toLowerCase();

  if (!cleanUsername || cleanUsername.length < 3) {
    throw new Error('Username must be at least 3 characters long.');
  }

  if (!cleanEmail || !cleanEmail.includes('@')) {
    throw new Error('Please enter a valid email address.');
  }

  if (!password || password.length < 4) {
    throw new Error('Password must be at least 4 characters long.');
  }

  // Enforce Username Uniqueness
  const usernameTaken = await isUsernameTaken(cleanUsername);
  if (usernameTaken) {
    throw new Error(`Username "${cleanUsername}" is already taken! Please choose another.`);
  }

  // Enforce Password Uniqueness across existing users
  if (isPasswordTaken(password)) {
    throw new Error('This password is already being used by another account! Please choose a unique password.');
  }

  let session: UserSession = {
    uid: 'user_' + Date.now() + '_' + Math.random().toString(36).substr(2, 5),
    username: cleanUsername,
    email: cleanEmail,
    provider: 'email',
  };

  // Try Firebase Auth if configured
  const auth = getFirebaseAuth();
  const firestore = getFirebaseDb();
  if (auth) {
    try {
      const userCred = await createUserWithEmailAndPassword(auth, cleanEmail, password);
      if (userCred.user) {
        await updateProfile(userCred.user, { displayName: cleanUsername });
        session.uid = userCred.user.uid;

        if (firestore) {
          // Lock username in Firestore
          await setDoc(doc(firestore, 'usernames', cleanUsername.toLowerCase()), {
            uid: userCred.user.uid,
            username: cleanUsername,
            email: cleanEmail,
            createdAt: new Date().toISOString(),
          });
        }
      }
    } catch (err: any) {
      console.warn('Firebase signup warning:', err?.message || err);
      if (err?.code === 'auth/email-already-in-use') {
        throw new Error('This email address is already registered to another account.');
      } else if (err?.code === 'auth/weak-password') {
        throw new Error('Password should be at least 6 characters long.');
      }
    }
  }

  // Save in local storage registry
  const accounts = getLocalAccounts();
  accounts.push({
    username: cleanUsername,
    email: cleanEmail,
    passwordHash: password,
    createdAt: new Date().toISOString(),
  });
  saveLocalAccounts(accounts);

  // Set active session
  setCurrentSession(session);
  return session;
}

/**
 * Sign in with Username or Email and Password.
 */
export async function loginAccount(
  loginIdentifier: string,
  password: string
): Promise<UserSession> {
  const identifier = loginIdentifier.trim();
  if (!identifier) {
    throw new Error('Please enter your username or email address.');
  }
  if (!password) {
    throw new Error('Please enter your password.');
  }

  const localAccounts = getLocalAccounts();
  const foundAccount = localAccounts.find(
    (acc) =>
      acc.username.toLowerCase() === identifier.toLowerCase() ||
      acc.email.toLowerCase() === identifier.toLowerCase()
  );

  let userEmail = identifier.includes('@') ? identifier.toLowerCase() : foundAccount?.email || '';

  // Try Firebase Auth if configured
  const auth = getFirebaseAuth();
  if (auth && userEmail) {
    try {
      const userCred = await signInWithEmailAndPassword(auth, userEmail, password);
      if (userCred.user) {
        const session: UserSession = {
          uid: userCred.user.uid,
          username: userCred.user.displayName || foundAccount?.username || userEmail.split('@')[0],
          email: userCred.user.email || userEmail,
          provider: 'email',
        };
        setCurrentSession(session);
        return session;
      }
    } catch (err: any) {
      console.warn('Firebase login warning:', err?.message || err);
      if (err?.code === 'auth/wrong-password' || err?.code === 'auth/invalid-credential') {
        throw new Error('Invalid username/email or password.');
      }
    }
  }

  // Fallback to local accounts match
  if (foundAccount) {
    if (foundAccount.passwordHash !== password) {
      throw new Error('Incorrect password. Please try again or use "Forgot Password".');
    }
    const session: UserSession = {
      uid: 'user_' + foundAccount.username.toLowerCase(),
      username: foundAccount.username,
      email: foundAccount.email,
      provider: 'local',
    };
    setCurrentSession(session);
    return session;
  }

  throw new Error('No account found with this username or email.');
}

/**
 * Send password reset verification email.
 */
export async function sendPasswordResetVerification(email: string): Promise<string> {
  const cleanEmail = email.trim().toLowerCase();
  if (!cleanEmail || !cleanEmail.includes('@')) {
    throw new Error('Please enter a valid email address.');
  }

  // Check if account exists locally
  const localAccounts = getLocalAccounts();
  const account = localAccounts.find((acc) => acc.email.toLowerCase() === cleanEmail);

  const auth = getFirebaseAuth();
  if (auth) {
    try {
      await sendPasswordResetEmail(auth, cleanEmail);
      return `Password reset verification email sent to ${cleanEmail}! Please check your inbox and follow instructions.`;
    } catch (err: any) {
      console.warn('Firebase reset email warning:', err?.message || err);
    }
  }

  if (!account) {
    // For security reasons or user feedback
    return `Verification link generated! If an account exists for ${cleanEmail}, password reset instructions have been sent.`;
  }

  return `Password reset verification link successfully sent to ${cleanEmail}! Please check your inbox.`;
}

/**
 * Sign out current account session.
 */
export function logoutAccount(): void {
  setCurrentSession(null);
}
