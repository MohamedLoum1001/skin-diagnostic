import React, { useState } from "react";
import { getAuth, signOut } from "firebase/auth";
import { db } from "./firebaseConfig";
import { collection, addDoc, serverTimestamp } from "firebase/firestore";

export default function AddDiagnosticCloudinary({ userId }) {
  const [photoFile, setPhotoFile] = useState(null);
  const [photoPreview, setPhotoPreview] = useState(null);
  const [scores, setScores] = useState({
    hydration: "",
    elasticity: "",
    pigmentation: "",
    imperfections: "",
    uniformity: "",
  });

  function generateProUserId() {
    return "PRO-" + Math.random().toString(36).substring(2, 10).toUpperCase();
  }

  function generateBarcode() {
    return Array.from({ length: 13 }, () =>
      Math.floor(Math.random() * 10)
    ).join("");
  }

  const [proUserId, setProUserId] = useState(generateProUserId());
  const [patientInfo, setPatientInfo] = useState({
    nom: "",
    prenom: "",
    telephone: "",
  });
  const [productBarcode, setProductBarcode] = useState(generateBarcode());
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handlePhotoChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setError("Le fichier doit être une image");
      setPhotoFile(null);
      setPhotoPreview(null);
      return;
    }
    setError("");
    setPhotoFile(file);
    setPhotoPreview(URL.createObjectURL(file));
  };

  const handleScoreChange = (e) => {
    const { name, value } = e.target;
    if (value === "" || (Number(value) >= 1 && Number(value) <= 100)) {
      setScores((prev) => ({ ...prev, [name]: value }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!photoFile) return setError("Photo obligatoire");
    for (const key in scores) {
      if (!scores[key]) return setError(`Score ${key} requis`);
    }
    if (proUserId && (!patientInfo.nom || !patientInfo.prenom)) {
      return setError("Nom et prénom du patient obligatoires pour proUser");
    }
    setError("");
    setLoading(true);

    let finalProUserId = proUserId || generateProUserId();
    let finalBarcode = productBarcode || generateBarcode();

    try {
      // Upload Cloudinary
      const formData = new FormData();
      formData.append("file", photoFile);
      formData.append("upload_preset", "ml_default");

      const cloudName = "dhcawngea";
      const url = `https://api.cloudinary.com/v1_1/${cloudName}/image/upload`;
      const response = await fetch(url, {
        method: "POST",
        body: formData,
      });
      const data = await response.json();
      if (!data.secure_url) throw new Error("Échec de l'upload Cloudinary");
      const photoURL = data.secure_url;

      // Add diagnostic Firestore
      await addDoc(collection(db, "userInfos", userId, "diagnostics"), {
        diagnosticPhotoUrl: photoURL,
        scores: Object.fromEntries(
          Object.entries(scores).map(([k, v]) => [k, Number(v)])
        ),
        proUserId: finalProUserId,
        patientInfo: finalProUserId ? patientInfo : null,
        recommendedProductBarcode: finalBarcode,
        date: serverTimestamp(),
      });

      alert("Diagnostic ajouté avec succès !");
      setPhotoFile(null);
      setPhotoPreview(null);
      setScores({
        hydration: "",
        elasticity: "",
        pigmentation: "",
        imperfections: "",
        uniformity: "",
      });
      setProUserId(generateProUserId());
      setPatientInfo({ nom: "", prenom: "", telephone: "" });
      setProductBarcode(generateBarcode());
    } catch (err) {
      setError("Erreur ajout diagnostic: " + err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    const auth = getAuth();
    try {
      await signOut(auth);
      alert("Déconnexion réussie");
      // Ajoute ici une redirection vers login si tu veux
    } catch (err) {
      alert("Erreur lors de la déconnexion : " + err.message);
    }
  };

  return (
    <div className="container my-5" style={{ maxWidth: 700 }}>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h2>Ajouter un diagnostic avec photo</h2>
      </div>

      <form onSubmit={handleSubmit} className="shadow p-4 rounded bg-light">
        <div className="mb-4">
          <label className="form-label fw-semibold">
            Photo de diagnostic (image uniquement)
          </label>
          <input
            type="file"
            accept="image/*"
            onChange={handlePhotoChange}
            className="form-control"
          />
          {photoPreview && (
            <img
              src={photoPreview}
              alt="Aperçu"
              className="img-thumbnail mt-3"
              style={{ maxWidth: 300 }}
            />
          )}
        </div>

        <div className="mb-4">
          <label className="form-label fw-semibold">User professionnel ID (optionnel)</label>
          <input
            type="text"
            value={proUserId}
            onChange={(e) => setProUserId(e.target.value)}
            className="form-control"
          />
        </div>

        {proUserId && (
          <>
            <div className="mb-3">
              <label className="form-label fw-semibold">Nom patient</label>
              <input
                type="text"
                value={patientInfo.nom}
                onChange={(e) =>
                  setPatientInfo((prev) => ({ ...prev, nom: e.target.value }))
                }
                className="form-control"
              />
            </div>

            <div className="mb-3">
              <label className="form-label fw-semibold">Prénom patient</label>
              <input
                type="text"
                value={patientInfo.prenom}
                onChange={(e) =>
                  setPatientInfo((prev) => ({ ...prev, prenom: e.target.value }))
                }
                className="form-control"
              />
            </div>

            <div className="mb-3">
              <label className="form-label fw-semibold">Téléphone patient</label>
              <input
                type="tel"
                value={patientInfo.telephone}
                onChange={(e) =>
                  setPatientInfo((prev) => ({
                    ...prev,
                    telephone: e.target.value,
                  }))
                }
                className="form-control"
              />
            </div>
          </>
        )}

        <h5 className="mb-3 mt-4">Scores (1 à 100)</h5>
        <div className="row g-3">
          {[
            "hydration",
            "elasticity",
            "pigmentation",
            "imperfections",
            "uniformity",
          ].map((key) => (
            <div className="col-6 col-md-4" key={key}>
              <label className="form-label text-capitalize fw-semibold">{key}</label>
              <input
                name={key}
                type="number"
                value={scores[key]}
                onChange={handleScoreChange}
                min={1}
                max={100}
                required
                className="form-control"
              />
            </div>
          ))}
        </div>

        <div className="mb-4 mt-4">
          <label className="form-label fw-semibold">Code-barre produit recommandé</label>
          <input
            type="text"
            value={productBarcode}
            onChange={(e) => setProductBarcode(e.target.value)}
            className="form-control"
          />
        </div>

        {error && <div className="alert alert-danger">{error}</div>}

        <button
          type="submit"
          className="btn btn-primary w-100"
          disabled={loading}
        >
          {loading ? "Envoi en cours..." : "Ajouter diagnostic"}
        </button>
      </form>
    </div>
  );
}
