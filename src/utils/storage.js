// Secure production storage adapter with Google Firebase Auth integration.
import { 
  createUserWithEmailAndPassword, 
  signInWithEmailAndPassword, 
  signOut, 
  sendPasswordResetEmail as fbSendPasswordResetEmail 
} from 'firebase/auth';
import { 
  collection, 
  doc, 
  setDoc, 
  getDocs, 
  query, 
  where, 
  deleteDoc, 
  updateDoc 
} from 'firebase/firestore';
import { auth, db, isFirebaseConfigured } from './firebase';

const USERS_KEY = 'grimoire_users';
const SESSION_KEY = 'grimoire_session';
const DREAMS_KEY = 'grimoire_dreams';
const REVIEWS_KEY = 'grimoire_reviews';

// Helper to hash string to SHA-256 hex representation (for Local Sandbox backup)
async function hashString(str) {
  if (!str) return '';
  const msgUint8 = new TextEncoder().encode(str.toLowerCase().trim());
  const hashBuffer = await crypto.subtle.digest('SHA-256', msgUint8);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
}

function getAllUsers() {
  const users = localStorage.getItem(USERS_KEY);
  return users ? JSON.parse(users) : {};
}

function saveAllUsers(users) {
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
}

// --- AUTHENTICATION ---

/**
 * Register user
 */
export async function registerUser(emailOrUsername, password) {
  const email = emailOrUsername.trim();
  
  if (isFirebaseConfigured) {
    // 1. Real Production Firebase Auth
    try {
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;
      const session = {
        username: user.email,
        key: user.email.toLowerCase(),
        loggedInAt: new Date().toISOString(),
        isFirebase: true
      };
      localStorage.setItem(SESSION_KEY, JSON.stringify(session));
      return session;
    } catch (error) {
      // Clean up Firebase error messages for the user
      let friendlyMessage = error.message;
      if (error.code === 'auth/email-already-in-use') {
        friendlyMessage = 'This email address is already registered.';
      } else if (error.code === 'auth/invalid-email') {
        friendlyMessage = 'Provide a valid email address.';
      } else if (error.code === 'auth/weak-password') {
        friendlyMessage = 'Password should be at least 6 characters.';
      }
      throw new Error(friendlyMessage);
    }
  } else {
    // 2. Local Sandbox Fallback
    const key = email.toLowerCase();
    if (!key || !password) {
      throw new Error('All fields must be filled to register.');
    }
    if (password.length < 6) {
      throw new Error('Password must be at least 6 characters.');
    }

    const users = getAllUsers();
    if (users[key]) {
      throw new Error('This identity is already bound locally.');
    }

    const hashedPassword = await hashString(password);
    users[key] = {
      username: email,
      passwordHash: hashedPassword,
      createdAt: new Date().toISOString()
    };
    saveAllUsers(users);

    const session = {
      username: email,
      key: key,
      loggedInAt: new Date().toISOString(),
      isFirebase: false
    };
    localStorage.setItem(SESSION_KEY, JSON.stringify(session));
    return session;
  }
}

/**
 * Log in user
 */
export async function loginUser(emailOrUsername, password) {
  const email = emailOrUsername.trim();

  if (isFirebaseConfigured) {
    // 1. Real Production Firebase Auth
    try {
      const userCredential = await signInWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;
      const session = {
        username: user.email,
        key: user.email.toLowerCase(),
        loggedInAt: new Date().toISOString(),
        isFirebase: true
      };
      localStorage.setItem(SESSION_KEY, JSON.stringify(session));
      return session;
    } catch (error) {
      let friendlyMessage = 'Invalid email or password.';
      if (error.code === 'auth/invalid-credential') {
        friendlyMessage = 'Incorrect email or password.';
      } else if (error.code === 'auth/invalid-email') {
        friendlyMessage = 'Provide a valid email address.';
      }
      throw new Error(friendlyMessage);
    }
  } else {
    // 2. Local Sandbox Fallback
    const key = email.toLowerCase();
    const users = getAllUsers();
    const user = users[key];

    if (!user) {
      throw new Error('This identity is unknown.');
    }

    const hashedPassword = await hashString(password);
    if (user.passwordHash !== hashedPassword) {
      throw new Error('Incorrect password.');
    }

    const session = {
      username: user.username,
      key: key,
      loggedInAt: new Date().toISOString(),
      isFirebase: false
    };
    localStorage.setItem(SESSION_KEY, JSON.stringify(session));
    return session;
  }
}

/**
 * Trigger secure Google password reset email to their real Gmail
 */
export async function sendPasswordResetEmail(emailOrUsername) {
  const email = emailOrUsername.trim();

  if (isFirebaseConfigured) {
    try {
      await fbSendPasswordResetEmail(auth, email);
      return true;
    } catch (error) {
      let friendlyMessage = 'Failed to send reset email.';
      if (error.code === 'auth/invalid-email') {
        friendlyMessage = 'Provide a valid email address.';
      } else if (error.code === 'auth/user-not-found') {
        friendlyMessage = 'No registered user found with this email.';
      }
      throw new Error(friendlyMessage);
    }
  } else {
    // Local Sandbox: simulate code
    const key = email.toLowerCase();
    const users = getAllUsers();
    if (!users[key]) {
      throw new Error('No registered account found with this email.');
    }
    const code = Math.floor(100000 + Math.random() * 900000).toString();
    users[key].resetCode = code;
    users[key].resetCodeExpires = Date.now() + 5 * 60 * 1000;
    saveAllUsers(users);
    return code; // Returns code to UI toast
  }
}

/**
 * Reset password via code (Sandbox Mode Only)
 */
export async function verifySandboxResetAndChange(emailOrUsername, code, newPassword) {
  if (isFirebaseConfigured) {
    throw new Error('Operation not permitted in Firebase Mode.');
  }

  const key = emailOrUsername.toLowerCase().trim();
  const users = getAllUsers();
  const user = users[key];
  if (!user) throw new Error('Unknown identity.');

  if (!user.resetCode || user.resetCode !== code.trim()) {
    throw new Error('Invalid verification code.');
  }

  if (Date.now() > user.resetCodeExpires) {
    throw new Error('Verification code has expired.');
  }

  user.passwordHash = await hashString(newPassword);
  user.resetCode = null;
  user.resetCodeExpires = null;
  users[key] = user;
  saveAllUsers(users);
  return true;
}

/**
 * Get active session
 */
export function getCurrentUser() {
  const session = localStorage.getItem(SESSION_KEY);
  return session ? JSON.parse(session) : null;
}

/**
 * Log out user
 */
export async function logoutUser() {
  if (isFirebaseConfigured) {
    try {
      await signOut(auth);
    } catch (e) {
      console.error(e);
    }
  }
  localStorage.removeItem(SESSION_KEY);
}

// --- DREAMS ---

export async function getDreams(userKey) {
  if (isFirebaseConfigured && db) {
    try {
      const q = query(
        collection(db, 'dreams'),
        where('userKey', '==', userKey)
      );
      const querySnapshot = await getDocs(q);
      const dreams = [];
      for (const docSnap of querySnapshot.docs) {
        dreams.push({ 
          id: docSnap.id, 
          ...docSnap.data()
        });
      }
      return dreams.sort((a, b) => new Date(b.date) - new Date(a.date));
    } catch (error) {
      console.error("Firestore getDreams error:", error);
      throw error;
    }
  }

  // Fallback
  const dreamsStr = localStorage.getItem(DREAMS_KEY);
  const allDreams = dreamsStr ? JSON.parse(dreamsStr) : [];
  const filtered = allDreams.filter(d => d.userKey === userKey);
  return filtered.sort((a, b) => new Date(b.date) - new Date(a.date));
}

export async function saveDream(userKey, dream) {
  const now = new Date().toISOString();

  if (isFirebaseConfigured && db) {
    try {
      if (dream.id) {
        const dreamRef = doc(db, 'dreams', dream.id);
        const updateData = {
          title: dream.title || 'Untitled Vision',
          content: dream.content || '',
          lucidity: Number(dream.lucidity) || 5,
          mood: Number(dream.mood) || 5,
          type: dream.type,
          updatedAt: now
        };
        if (dream.interpretation !== undefined) {
          updateData.interpretation = dream.interpretation;
        }
        await updateDoc(dreamRef, updateData);
      } else {
        const dreamId = 'dream_' + Math.random().toString(36).substr(2, 9);
        const newDream = {
          userKey,
          title: dream.title || 'Untitled Vision',
          content: dream.content || '',
          lucidity: Number(dream.lucidity) || 5,
          mood: Number(dream.mood) || 5,
          type: dream.type || 'mundane',
          date: dream.date || now.split('T')[0],
          createdAt: now,
          updatedAt: now,
          interpretation: null
        };
        await setDoc(doc(db, 'dreams', dreamId), newDream);
      }
      return getDreams(userKey);
    } catch (error) {
      console.error("Firestore saveDream error:", error);
      throw error;
    }
  }

  // Fallback
  const dreamsStr = localStorage.getItem(DREAMS_KEY);
  const allDreams = dreamsStr ? JSON.parse(dreamsStr) : [];
  if (dream.id) {
    const idx = allDreams.findIndex(d => d.id === dream.id && d.userKey === userKey);
    if (idx !== -1) {
      let interpretation = allDreams[idx].interpretation;
      if (dream.interpretation !== undefined) {
        interpretation = dream.interpretation || null;
      }
      allDreams[idx] = {
        ...allDreams[idx],
        title: dream.title || 'Untitled Vision',
        content: dream.content || '',
        lucidity: Number(dream.lucidity) || 5,
        mood: Number(dream.mood) || 5,
        type: dream.type,
        updatedAt: now,
        interpretation
      };
    }
  } else {
    const newDream = {
      id: 'dream_' + Math.random().toString(36).substr(2, 9),
      userKey,
      title: dream.title || 'Untitled Vision',
      content: dream.content || '',
      lucidity: Number(dream.lucidity) || 5,
      mood: Number(dream.mood) || 5,
      type: dream.type || 'mundane',
      date: dream.date || now.split('T')[0],
      createdAt: now,
      updatedAt: now,
      interpretation: null
    };
    allDreams.push(newDream);
  }

  localStorage.setItem(DREAMS_KEY, JSON.stringify(allDreams));
  return getDreams(userKey);
}

export async function deleteDream(userKey, dreamId) {
  if (isFirebaseConfigured && db) {
    try {
      await deleteDoc(doc(db, 'dreams', dreamId));
      return getDreams(userKey);
    } catch (error) {
      console.error("Firestore deleteDream error:", error);
      throw error;
    }
  }

  // Fallback
  const dreamsStr = localStorage.getItem(DREAMS_KEY);
  if (!dreamsStr) return [];
  let allDreams = JSON.parse(dreamsStr);
  allDreams = allDreams.filter(d => !(d.id === dreamId && d.userKey === userKey));
  localStorage.setItem(DREAMS_KEY, JSON.stringify(allDreams));
  return getDreams(userKey);
}

export async function saveDreamInterpretation(userKey, dreamId, interpretation) {
  if (isFirebaseConfigured && db) {
    try {
      const dreamRef = doc(db, 'dreams', dreamId);
      await updateDoc(dreamRef, { interpretation });
      const updatedDreams = await getDreams(userKey);
      return updatedDreams.find(d => d.id === dreamId) || null;
    } catch (error) {
      console.error("Firestore saveDreamInterpretation error:", error);
      throw error;
    }
  }

  // Fallback
  const dreamsStr = localStorage.getItem(DREAMS_KEY);
  if (!dreamsStr) return null;
  const allDreams = JSON.parse(dreamsStr);
  const idx = allDreams.findIndex(d => d.id === dreamId && d.userKey === userKey);
  if (idx !== -1) {
    allDreams[idx].interpretation = interpretation;
    localStorage.setItem(DREAMS_KEY, JSON.stringify(allDreams));
    const decryptedDream = { ...allDreams[idx], interpretation };
    return decryptedDream;
  }
  return null;
}

// --- PERSISTENT REVIEWS (STARTS EMPTY FOR PRODUCTION LAUNCH) ---

export async function getReviews() {
  if (isFirebaseConfigured && db) {
    try {
      const q = query(collection(db, 'reviews'));
      const querySnapshot = await getDocs(q);
      const reviews = [];
      querySnapshot.forEach((doc) => {
        reviews.push({ id: doc.id, ...doc.data() });
      });
      return reviews.sort((a, b) => new Date(b.date) - new Date(a.date));
    } catch (error) {
      console.error("Firestore getReviews error:", error);
    }
  }

  // Fallback
  const reviewsStr = localStorage.getItem(REVIEWS_KEY);
  return reviewsStr ? JSON.parse(reviewsStr) : [];
}

export async function addReview(name, rating, comment) {
  const newReview = {
    name: name.trim() || 'Anonymous Traveler',
    rating: Number(rating) || 5,
    comment: comment.trim(),
    date: new Date().toISOString().split('T')[0]
  };

  if (isFirebaseConfigured && db) {
    try {
      const revId = 'rev_' + Math.random().toString(36).substr(2, 9);
      await setDoc(doc(db, 'reviews', revId), newReview);
      return getReviews();
    } catch (error) {
      console.error("Firestore addReview error:", error);
    }
  }

  // Fallback
  const reviews = await getReviews();
  const localReview = {
    id: 'rev_' + Math.random().toString(36).substr(2, 9),
    ...newReview
  };
  reviews.unshift(localReview);
  localStorage.setItem(REVIEWS_KEY, JSON.stringify(reviews));
  return reviews;
}
