import { useEffect, useState } from "react";
import { auth } from "../Firebase/firebase-config"; // adjust path as needed
import {
  GoogleAuthProvider,
  onAuthStateChanged,
  signInWithPopup,
  signOut,
} from "firebase/auth";
import secureLocalStorage from "react-secure-storage";

export const useLoginWithGoogle = () => {
  const [user, setUser] = useState(null);
  const [error, setError] = useState(null);
  const [isPending, setIsPending] = useState(false);

  const provider = new GoogleAuthProvider();

  // Track authentication state
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setUser(user || null);
    });

    return () => unsubscribe(); // cleanup on unmount
  }, []);

  // Google login function
  const googleLogin = async () => {
    setError(null);
    setIsPending(true);
    try {
      const res = await signInWithPopup(auth, provider);
      if (!res) {
        throw new Error("Google login failed.");
      }
      setUser(res.user);
      console.log("User logged in with Google:", res.user);
      
      //implement with api
      console.log("Env log:", import.meta.env.VITE_BASE_URL);
      const registerWithApi = async () => {
    try {
      const res = await fetch(`${import.meta.env.VITE_BASE_URL}/register`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          username: user.displayName,
          email: user.email,
          password: `${import.meta.env.VITE_SECRET_KEY}`,
          confirmPassword: `${import.meta.env.VITE_SECRET_KEY}`,
         }),
      });
      console.log("email", user.email);
      console.log("password", user.password);
      if (!res.ok) {
        console.error("Registration failed:");
        throw new Error('Registration failed');
      }
      if (res.status === 200 || res.status === 400) {

        const login = async () => {
          try {
            const res = await fetch(`${import.meta.env.VITE_BASE_URL}/login`, {
              method: 'POST',
              body: JSON.stringify({
                email: user.email,
                password: `${user.displayName}${import.meta.env.VITE_SECRET_KEY}`,
              }),
            });
            if (!res.ok) {
              console.log("Login failed:", res.status);
              throw new Error('Login failed');
            }
            const data = await res.json();
            console.log("Login successful:", data);
            
            secureLocalStorage.setItem("googlesession_access_token", data.access_token);

           } catch (error) {
            console.log("After Login data:", error);
          }
        };
        await login();
      }
    } catch (error) {
      console.error("Error during registration:", error);
    }
  };
  registerWithApi();
    } catch (err) {
      console.error("Google login error:", err);
      setError(err.message || "Login failed.");
    } finally {
      setIsPending(false);
    }
  };



  // Logout function
  const logout = async () => {
    setError(null);
    setIsPending(true);
    try {
      await signOut(auth);
      setUser(null);
      console.log("User logged out.");
    } catch (err) {
      console.error("Logout error:", err);
      setError(err.message || "Logout failed.");
    } finally {
      setIsPending(false);
    }
  };

  return { googleLogin, logout, user, error, isPending };

  
}