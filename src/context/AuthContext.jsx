import React, { createContext, useContext, useState, useEffect } from 'react';
import { auth, db } from '../firebase';
import { createUserWithEmailAndPassword, signInWithEmailAndPassword, signOut, onAuthStateChanged } from 'firebase/auth';
import { doc, setDoc, getDoc } from 'firebase/firestore';

const AuthContext = createContext();

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);
    const [votesHistory, setVotesHistory] = useState(null);

    useEffect(() => {
        const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
            if (firebaseUser) {
                // Fetch additional civic data from Firestore
                const docRef = doc(db, 'users', firebaseUser.uid);
                const docSnap = await getDoc(docRef);
                if (docSnap.exists()) {
                    setUser({ uid: firebaseUser.uid, email: firebaseUser.email, ...docSnap.data() });
                } else {
                    setUser(firebaseUser);
                }
            } else {
                setUser(null);
            }
            setLoading(false);
        });

        return unsubscribe;
    }, []);

    const loginUser = async (email, password) => {
        const userCredential = await signInWithEmailAndPassword(auth, email, password);
        return userCredential.user;
    };

    const logoutUser = async () => {
        setVotesHistory(null);
        await signOut(auth);
    };

    const registerUser = async (userData) => {
        // Create user in Firebase Auth
        const userCredential = await createUserWithEmailAndPassword(auth, userData.email, userData.password);
        const user = userCredential.user;

        // Save additional civic data to Firestore
        const userDocRef = doc(db, 'users', user.uid);
        const additionalData = {
            name: userData.name,
            aadhaar: userData.aadhaar,
            mobile: userData.mobile,
            state: userData.state,
            constituency: userData.constituency,
            createdAt: new Date().toISOString()
        };

        await setDoc(userDocRef, additionalData);
        // Explicitly set state here to fill in any race conditions
        setUser({ uid: user.uid, email: user.email, ...additionalData });

        return user;
    };

    return (
        <AuthContext.Provider value={{ user, loginUser, logoutUser, registerUser, loading, votesHistory, setVotesHistory }}>
            {!loading && children}
        </AuthContext.Provider>
    );
};
