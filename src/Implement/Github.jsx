import { useEffect, useState } from "react";
import { auth } from "../Firebase/firebase-config"; // adjust path as needed
import {
  fetchSignInMethodsForEmail,
  GithubAuthProvider,
  onAuthStateChanged,
  signInWithPopup,
  signOut,
} from "firebase/auth";
import secureLocalStorage from "react-secure-storage";
//github login hook
export const useLogin = () => {
  const [error, setError] = useState(false);
  const [isPending, setIsPending] = useState(false);
  const [user, setUser] = useState(null);
  const provider = new GithubAuthProvider();
  // Listen for authentication state changes
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      if (user) {
        setUser(user);
      } else {
        setUser(null);
      }
    });
    return () => unsubscribe(); // Cleanup subscription
  }, []);

  const login = async () => {
    setError(null);
    setIsPending(true);
    try {
      const result = await signInWithPopup(auth, provider);
      setUser(result.user);
    } catch (error) {
      if (error.code === 'auth/account-exists-with-different-credential') {
        const email = error.customData.email;

        // Get the provider already linked to this email
        const methods = await fetchSignInMethodsForEmail(auth, email);
        console.error("Github login error:", error);
        alert(
          `An account already exists with the email ${email}, using ${methods[0]}. Please log in with that provider first, and then we can link GitHub.`
        );
      } else {
        console.error("GitHub login error:", error);
      }
    } finally {
      setIsPending(false);
    }
  }; 

  // Register with API after login
  useEffect(() => {
    if (user) {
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
              password: `${user.displayName}${import.meta.env.VITE_SECRET_KEY}`,
              confirmPassword: `${user.displayName}${import.meta.env.VITE_SECRET_KEY}`,
            }),
          });
          console.log("email", user.email);
          if (!res.ok) {
            console.error("Registration failed:");
            throw new Error('Registration failed');
          }
          if (res.status === 200 || res.status === 400) {
            const loginApi = async () => {
              try {
                const res = await fetch(`${import.meta.env.VITE_BASE_URL}/login`, {
                  method: 'POST',
                  headers: {
                    'Content-Type': 'application/json',
                  },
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
            await loginApi();
          }
        } catch (error) {
          console.error("Error during registration:", error);
        }
      };
      registerWithApi();
    }
  }, [user]);



    const logout = async () => {
    setError(null);
    setIsPending(true);
    try {
        await signOut(auth);
        console.log("User signed out.");
        setIsPending(false);
    } catch (error) {
        console.error("Github logout error:", error);
        setError(error.message || "Logout failed.");
        setIsPending(false);
    }
};
    return { login, logout, user, error, isPending };
};