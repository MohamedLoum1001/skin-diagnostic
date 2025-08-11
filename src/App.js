import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  Routes,
  Route,
  Navigate
} from "react-router-dom";

import { getAuth, onAuthStateChanged } from "firebase/auth";

import Signup from "./Signup";
import Login from "./Login";
import AddDiagnosticCloudinary from "./AddDiagnosticCloudinary";
import { doc, getDoc } from "firebase/firestore";
import { db } from "./firebaseConfig";
import DiagnosticHistory from "./DiagnosticHistory";

function PrivateRoute({ user, children }) {
  if (!user) {
    return <Navigate to="/login" replace />;
  }
  return children;
}

function PublicRoute({ user, children }) {
  if (user) {
    return <Navigate to="/dashboard" replace />;
  }
  return children;
}

export default function App() {
  const [user, setUser] = useState(null);
  const [userName, setUserName] = useState("");
  const auth = getAuth();
  const navigate = useNavigate();

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      setUser(currentUser);
      if (currentUser) {
        // Récupère le nom complet depuis Firestore
        try {
          const userDoc = await getDoc(doc(db, "userInfos", currentUser.uid));
          setUserName(userDoc.exists() ? userDoc.data().name : "");
        } catch {
          setUserName("");
        }
      } else {
        setUserName("");
      }
    });
    return () => unsubscribe();
  }, [auth]);

  const handleLogout = async () => {
    try {
      await auth.signOut();
      navigate("/login");
    } catch (err) {
      // Optionally handle error
    }
  };

    return (
      <>
        {user && (
          <>
            <div style={{ display: 'flex', justifyContent: 'flex-end', margin: 16 }}>
              <button onClick={handleLogout} className="btn btn-danger">Déconnexion</button>
            </div>
            <h2 style={{ textAlign: 'center', marginBottom: 24, color: '#007bff', fontWeight: 700 }}>
              Bienvenue{userName ? `, ${userName}` : user.displayName ? `, ${user.displayName}` : user.email}
            </h2>
          </>
        )}
        <Routes>
          <Route
            path="/signup"
            element={
              <PublicRoute user={user}>
                <Signup />
              </PublicRoute>
            }
          />
          <Route
            path="/login"
            element={
              <PublicRoute user={user}>
                <Login />
              </PublicRoute>
            }
          />
          <Route
            path="/dashboard"
            element={
              <PrivateRoute user={user}>
                {user && (
                  <>
                    <AddDiagnosticCloudinary userId={user.uid} />
                    <DiagnosticHistory userId={user.uid} />
                  </>
                )}
              </PrivateRoute>
            }
          />
          <Route path="*" element={<Navigate to={user ? "/dashboard" : "/login"} replace />} />
        </Routes>
      </>
    );
}
