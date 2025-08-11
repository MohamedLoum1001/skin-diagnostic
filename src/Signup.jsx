import React, { useState } from "react";
import { getAuth, createUserWithEmailAndPassword, updateProfile, signOut } from "firebase/auth";
import { db } from "./firebaseConfig";
import { doc, setDoc, serverTimestamp } from "firebase/firestore";
import { useNavigate, Link } from "react-router-dom";
import { FaEye, FaEyeSlash } from "react-icons/fa";

export default function Signup() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const navigate = useNavigate();
  const auth = getAuth();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      // Création utilisateur Auth
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      if (displayName) {
        await updateProfile(userCredential.user, { displayName });
      }
      // Ajout dans Firestore
      await setDoc(doc(db, "userInfos", userCredential.user.uid), {
        user_id: userCredential.user.uid,
        name: displayName,
        email,
        createdAt: serverTimestamp(),
      });
      alert("Inscription réussie ! Connectez-vous.");
      await signOut(auth); // Déconnexion après inscription
      setEmail("");
      setPassword("");
      setDisplayName("");
      navigate("/login");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container mt-5" style={{ maxWidth: 400 }}>
      <h2 className="mb-4 text-center">Inscription</h2>
      <form onSubmit={handleSubmit}>

        <div className="mb-3">
          <label htmlFor="displayName" className="form-label fw-semibold">Nom complet</label>
          <input
            type="text"
            id="displayName"
            className="form-control shadow-sm"
            value={displayName}
            onChange={(e) => setDisplayName(e.target.value)}
            required
            placeholder="Votre nom complet"
          />
        </div>

        <div className="mb-3">
          <label htmlFor="email" className="form-label fw-semibold">Adresse email</label>
          <input
            type="email"
            id="email"
            className="form-control shadow-sm"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            placeholder="email@example.com"
          />
        </div>

        <div className="mb-3 position-relative">
          <label htmlFor="password" className="form-label fw-semibold">Mot de passe</label>
          <input
            type={showPassword ? "text" : "password"}
            id="password"
            className="form-control shadow-sm"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            placeholder="••••••••"
          />
          <span
            onClick={() => setShowPassword(!showPassword)}
            style={{
              position: "absolute",
              top: "38px",
              right: "10px",
              cursor: "pointer",
              color: "#555",
              userSelect: "none"
            }}
            aria-label={showPassword ? "Masquer le mot de passe" : "Afficher le mot de passe"}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => { if(e.key === 'Enter' || e.key === ' ') setShowPassword(!showPassword); }}
          >
            {showPassword ? <FaEyeSlash size={20} /> : <FaEye size={20} />}
          </span>
        </div>

        {error && <div className="alert alert-danger">{error}</div>}

        <button type="submit" className="btn btn-primary w-100" disabled={loading}>
          {loading ? "Inscription..." : "S'inscrire"}
        </button>
      </form>

      <div className="mt-3 text-center">
        <p>
          Déjà un compte ?{" "}
          <Link to="/login" className="btn btn-link p-0">
            Connectez-vous
          </Link>
        </p>
      </div>
    </div>
  );
}
