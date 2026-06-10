import { initializeApp, getApps } from 'firebase/app';
import { 
  getAuth, signInAnonymously, signOut as firebaseSignOut, onAuthStateChanged,
  createUserWithEmailAndPassword, signInWithEmailAndPassword, updateProfile
} from 'firebase/auth';
import { getFirestore, doc, getDoc, setDoc } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID
};

const forceLocalFlag = localStorage.getItem('ecoquest_force_local') === 'true';

// Check if Config is complete and does not contain placeholders or force local flag
const isConfigValid = 
  !forceLocalFlag &&
  firebaseConfig.apiKey && 
  firebaseConfig.projectId && 
  firebaseConfig.apiKey !== 'undefined' &&
  firebaseConfig.projectId !== 'undefined' &&
  firebaseConfig.apiKey !== 'null' &&
  firebaseConfig.projectId !== 'null' &&
  !firebaseConfig.apiKey.includes('your_') &&
  !firebaseConfig.projectId.includes('your_') &&
  firebaseConfig.apiKey.trim() !== '' &&
  firebaseConfig.projectId.trim() !== '';

let app;
let auth;
let db;
let useFirebase = false;
let firebaseDisabledDueToError = false;
export let isFirebaseEnabled = false;

const markFirebaseError = (error) => {
  if (!firebaseDisabledDueToError) {
    console.warn("Firebase encountered an error or timeout. Disabling Cloud sync for this session:", error);
    firebaseDisabledDueToError = true;
    isFirebaseEnabled = false;
    // Notify unified auth listeners if we need to fall back
    const activeUid = localStorage.getItem('ecoquest_mock_active_uid');
    if (activeUid) {
      localAuth.onAuthStateChanged((localUser) => {
        triggerUnifiedAuthChange(localUser);
      });
    }
  }
};

if (isConfigValid) {
  try {
    if (!getApps().length) {
      app = initializeApp(firebaseConfig);
    } else {
      app = getApps()[0];
    }
    auth = getAuth(app);
    db = getFirestore(app);
    useFirebase = true;
    isFirebaseEnabled = true;
    console.log("Firebase initialized successfully.");
  } catch (error) {
    console.error("Firebase failed to initialize, falling back to local storage database:", error);
  }
} else {
  console.log("Firebase credentials not detected or contain placeholders. Falling back to local storage database.");
}

// === PROMISE TIMEOUT HELPER ===
function withTimeout(promise, ms = 1500) {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => {
      reject(new Error("Firebase request timed out."));
    }, ms);
    
    promise.then(
      (res) => {
        clearTimeout(timer);
        resolve(res);
      },
      (err) => {
        clearTimeout(timer);
        reject(err);
      }
    );
  });
}

// === LOCAL STORAGE DB IMPLEMENTATION (FALLBACK) ===
const localStorageDB = {
  getUser: (userId) => {
    const data = localStorage.getItem(`ecoquest_user_${userId}`);
    return data ? JSON.parse(data) : null;
  },
  saveUser: (userId, userData) => {
    localStorage.setItem(`ecoquest_user_${userId}`, JSON.stringify(userData));
    return userData;
  },
  getChat: (userId) => {
    const data = localStorage.getItem(`ecoquest_chat_${userId}`);
    return data ? JSON.parse(data) : [];
  },
  saveChat: (userId, messages) => {
    localStorage.setItem(`ecoquest_chat_${userId}`, JSON.stringify(messages));
    return messages;
  }
};

// === LOCAL STORAGE AUTH IMPLEMENTATION (FALLBACK) ===
const mockAuthCallbacks = new Set();
let mockUser = null;

const triggerMockAuthChange = (user) => {
  mockAuthCallbacks.forEach(cb => cb(user));
};

const getLocalUsersDb = () => {
  const users = localStorage.getItem('ecoquest_mock_users_db');
  return users ? JSON.parse(users) : [];
};

const saveLocalUsersDb = (users) => {
  localStorage.setItem('ecoquest_mock_users_db', JSON.stringify(users));
};

const localAuth = {
  signUpWithEmail: (name, email, password) => {
    const users = getLocalUsersDb();
    if (users.find(u => u.email === email)) {
      return Promise.reject(new Error("Email already registered."));
    }
    
    const uid = `mock_uid_${Math.random().toString(36).substring(2, 11)}`;
    const newUser = { uid, name, email, password };
    users.push(newUser);
    saveLocalUsersDb(users);
    
    mockUser = {
      uid,
      email,
      displayName: name,
      isAnonymous: false
    };
    localStorage.setItem('ecoquest_mock_active_uid', uid);
    triggerMockAuthChange(mockUser);
    return Promise.resolve(mockUser);
  },
  
  signInWithEmail: (email, password) => {
    const users = getLocalUsersDb();
    const found = users.find(u => u.email === email && u.password === password);
    if (!found) {
      return Promise.reject(new Error("Invalid email or password."));
    }
    
    mockUser = {
      uid: found.uid,
      email: found.email,
      displayName: found.name,
      isAnonymous: false
    };
    localStorage.setItem('ecoquest_mock_active_uid', found.uid);
    triggerMockAuthChange(mockUser);
    return Promise.resolve(mockUser);
  },

  loginAnonymously: () => {
    const localId = localStorage.getItem('ecoquest_anonymous_uid') || `anon_${Math.random().toString(36).substring(2, 11)}`;
    localStorage.setItem('ecoquest_anonymous_uid', localId);
    localStorage.setItem('ecoquest_mock_active_uid', localId);
    
    mockUser = {
      uid: localId,
      isAnonymous: true,
      displayName: 'Eco Adventurer'
    };
    triggerMockAuthChange(mockUser);
    return Promise.resolve(mockUser);
  },
  
  logout: () => {
    mockUser = null;
    localStorage.removeItem('ecoquest_mock_active_uid');
    triggerMockAuthChange(null);
    return Promise.resolve();
  },
  
  onAuthStateChanged: (callback) => {
    mockAuthCallbacks.add(callback);
    const activeUid = localStorage.getItem('ecoquest_mock_active_uid');
    
    if (activeUid) {
      if (activeUid.startsWith('anon_')) {
        mockUser = {
          uid: activeUid,
          isAnonymous: true,
          displayName: 'Eco Adventurer'
        };
      } else {
        const users = getLocalUsersDb();
        const found = users.find(u => u.uid === activeUid);
        if (found) {
          mockUser = {
            uid: found.uid,
            email: found.email,
            displayName: found.name,
            isAnonymous: false
          };
        }
      }
      callback(mockUser);
    } else {
      callback(null);
    }
    return () => mockAuthCallbacks.delete(callback);
  }
};

// === UNIFIED AUTH MULTIPLEXER ===
const unifiedAuthCallbacks = new Set();
let activeAuthUser = null;

const triggerUnifiedAuthChange = (user) => {
  activeAuthUser = user;
  unifiedAuthCallbacks.forEach(cb => cb(user));
};

// Listen to Firebase auth changes
if (isConfigValid) {
  try {
    onAuthStateChanged(auth, (authUser) => {
      if (!firebaseDisabledDueToError) {
        triggerUnifiedAuthChange(authUser);
      }
    });
  } catch (error) {
    console.warn("Failed to subscribe to Firebase auth:", error);
  }
}

// Listen to local auth changes
localAuth.onAuthStateChanged((localUser) => {
  if (!useFirebase || firebaseDisabledDueToError) {
    triggerUnifiedAuthChange(localUser);
  }
});

// === EXPORTED API ===

export const authOperations = {
  signUpWithEmail: async (name, email, password) => {
    if (useFirebase && !firebaseDisabledDueToError) {
      try {
        const cred = await withTimeout(createUserWithEmailAndPassword(auth, email, password), 2500);
        await updateProfile(cred.user, { displayName: name });
        return cred.user;
      } catch (error) {
        console.warn("Firebase signUpWithEmail failed or timed out:", error);
        if (error.message && (error.message.includes("timed out") || error.code?.includes("network-request-failed") || error.code?.includes("unavailable"))) {
          markFirebaseError(error);
        }
        throw error;
      }
    } else {
      return localAuth.signUpWithEmail(name, email, password);
    }
  },
  signInWithEmail: async (email, password) => {
    if (useFirebase && !firebaseDisabledDueToError) {
      try {
        const cred = await withTimeout(signInWithEmailAndPassword(auth, email, password), 2500);
        return cred;
      } catch (error) {
        console.warn("Firebase signInWithEmail failed or timed out:", error);
        if (error.message && (error.message.includes("timed out") || error.code?.includes("network-request-failed") || error.code?.includes("unavailable"))) {
          markFirebaseError(error);
        }
        throw error;
      }
    } else {
      return localAuth.signInWithEmail(email, password);
    }
  },
  loginAnonymously: async () => {
    if (useFirebase && !firebaseDisabledDueToError) {
      try {
        const cred = await withTimeout(signInAnonymously(auth), 2000);
        return cred.user;
      } catch (error) {
        console.warn("Firebase loginAnonymously failed or timed out. Falling back to local storage auth:", error);
        markFirebaseError(error);
        return localAuth.loginAnonymously();
      }
    } else {
      return localAuth.loginAnonymously();
    }
  },
  logout: async () => {
    if (useFirebase && !firebaseDisabledDueToError) {
      try {
        await firebaseSignOut(auth);
      } catch (error) {
        console.warn("Firebase logout failed:", error);
      }
    } else {
      await localAuth.logout();
    }
  },
  onAuthStateChanged: (callback) => {
    unifiedAuthCallbacks.add(callback);
    callback(activeAuthUser);
    return () => {
      unifiedAuthCallbacks.delete(callback);
    };
  }
};

export const dbOperations = {
  getUserData: async (userId) => {
    if (useFirebase && !firebaseDisabledDueToError) {
      try {
        const docRef = doc(db, 'users', userId);
        const snap = await withTimeout(getDoc(docRef), 1500);
        return snap.exists() ? snap.data() : null;
      } catch (error) {
        console.warn("Firestore getUserData timed out or failed. Falling back to local storage:", error);
        markFirebaseError(error);
        return localStorageDB.getUser(userId);
      }
    } else {
      return localStorageDB.getUser(userId);
    }
  },
  saveUserData: async (userId, data) => {
    if (useFirebase && !firebaseDisabledDueToError) {
      try {
        const docRef = doc(db, 'users', userId);
        await withTimeout(setDoc(docRef, data, { merge: true }), 1500);
        return data;
      } catch (error) {
        console.warn("Firestore saveUserData timed out or failed. Saving to local storage:", error);
        markFirebaseError(error);
        const current = localStorageDB.getUser(userId) || {};
        const updated = { ...current, ...data };
        return localStorageDB.saveUser(userId, updated);
      }
    } else {
      const current = localStorageDB.getUser(userId) || {};
      const updated = { ...current, ...data };
      return localStorageDB.saveUser(userId, updated);
    }
  },
  getChatHistory: async (userId) => {
    if (useFirebase && !firebaseDisabledDueToError) {
      try {
        const docRef = doc(db, 'chats', userId);
        const snap = await withTimeout(getDoc(docRef), 1500);
        return snap.exists() ? snap.data().messages || [] : [];
      } catch (error) {
        console.warn("Firestore getChatHistory timed out or failed. Falling back to local storage:", error);
        markFirebaseError(error);
        return localStorageDB.getChat(userId);
      }
    } else {
      return localStorageDB.getChat(userId);
    }
  },
  saveChatHistory: async (userId, messages) => {
    if (useFirebase && !firebaseDisabledDueToError) {
      try {
        const docRef = doc(db, 'chats', userId);
        await withTimeout(setDoc(docRef, { messages }, { merge: true }), 1500);
        return messages;
      } catch (error) {
        console.warn("Firestore saveChatHistory timed out or failed. Saving to local storage:", error);
        markFirebaseError(error);
        return localStorageDB.saveChat(userId, messages);
      }
    } else {
      return localStorageDB.saveChat(userId, messages);
    }
  }
};
