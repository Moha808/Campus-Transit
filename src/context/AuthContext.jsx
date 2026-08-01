import React, { createContext, useContext, useState, useEffect } from 'react';
import { onAuthStateChanged } from 'firebase/auth';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { auth, db } from '../firebase';

const AuthContext = createContext();

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
  const [currentUser, setCurrentUser] = useState(null);
  const [userData, setUserData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setCurrentUser(user);
      
      if (user) {
        // Fetch custom user data (role, vehicle info) from Firestore
        try {
          const userDoc = await getDoc(doc(db, 'users', user.uid));
          if (userDoc.exists()) {
            setUserData(userDoc.data());
          } else {
            // Fallback: If user was created directly in Firebase Auth console, create a DB doc for them
            const fallbackData = {
              name: user.displayName || 'Unknown User',
              email: user.email,
              role: 'student', // Default role, can be changed in DB later
              createdAt: new Date()
            };
            await setDoc(doc(db, 'users', user.uid), fallbackData);
            setUserData(fallbackData);
          }
        } catch (error) {
          console.error("Error fetching user data:", error);
          alert("Login successful, but we couldn't load your profile from Firestore database. Please ensure you have created a Firestore Database in your Firebase console and set the rules to allow reads/writes. Error: " + error.message);
          setUserData(null);
        }
      } else {
        setUserData(null);
      }
      
      setLoading(false);
    });

    return unsubscribe;
  }, []);

  const value = {
    currentUser,
    userData,
    loading
  };

  return (
    <AuthContext.Provider value={value}>
      {!loading && children}
    </AuthContext.Provider>
  );
};
