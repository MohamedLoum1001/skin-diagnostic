import React, { useState } from "react";
import { db, storage } from "./firebaseConfig";
import { ref, uploadBytes, getDownloadURL } from "firebase/storage";
import { collection, addDoc, serverTimestamp } from "firebase/firestore";

export default function AddDiagnosticWithPreview({ userId }) {
  const [photoFile, setPhotoFile] = useState(null);
  const [photoPreview, setPhotoPreview] = useState(null);
  const [scores, setScores] = useState({
    hydration: "",
    elasticity: "",
    pigmentation: "",
    imperfections: "",
    uniformity: ""
  });
  const [proUserId, setProUserId] = useState("");
  const [patientInfo, setPatientInfo] = useState({ nom: "", prenom: "", telephone: "" });
  const [productBarcode, setProductBarcode] = useState("");
  const [error, setError] = useState("");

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

    try {
      const photoRef = ref(storage, `diagnostics/${Date.now()}_${photoFile.name}`);
      await uploadBytes(photoRef, photoFile);
      const photoURL = await getDownloadURL(photoRef);

      await addDoc(collection(db, "userInfos", userId, "diagnostics"), {
        diagnosticPhotoUrl: photoURL,
        scores: Object.fromEntries(
          Object.entries(scores).map(([k, v]) => [k, Number(v)])
        ),
        proUserId: proUserId || null,
        patientInfo: proUserId ? patientInfo : null,
        recommendedProductBarcode: productBarcode,
        date: serverTimestamp()
      });

      alert("Diagnostic ajouté avec succès !");
      setPhotoFile(null);
      setPhotoPreview(null);
      setScores({
        hydration: "",
        elasticity: "",
        pigmentation: "",
        imperfections: "",
        uniformity: ""
      });
      setProUserId("");
      setPatientInfo({ nom: "", prenom: "", telephone: "" });
      setProductBarcode("");
    } catch (err) {
      setError("Erreur ajout diagnostic: " + err.message);
    }
  };

  return (
    <form onSubmit={handleSubmit} style={{ maxWidth: 500, margin: "auto" }}>
      <h2>Ajouter un diagnostic avec photo</h2>

      <label>Photo de diagnostic (image uniquement)</label><br />
      <input type="file" accept="image/*" onChange={handlePhotoChange} /><br />
      {photoPreview && (
        <img
          src={photoPreview}
          alt="Aperçu"
          width={200}
          style={{ margin: "10px 0" }}
        />
      )}

      <label>User professionnel ID (optionnel)</label><br />
      <input
        value={proUserId}
        onChange={(e) => setProUserId(e.target.value)}
      /><br />

      {proUserId && (
        <>
          <label>Nom patient</label><br />
          <input
            value={patientInfo.nom}
            onChange={(e) =>
              setPatientInfo((prev) => ({ ...prev, nom: e.target.value }))
            }
          /><br />

          <label>Prénom patient</label><br />
          <input
            value={patientInfo.prenom}
            onChange={(e) =>
              setPatientInfo((prev) => ({ ...prev, prenom: e.target.value }))
            }
          /><br />

          <label>Téléphone patient</label><br />
          <input
            value={patientInfo.telephone}
            onChange={(e) =>
              setPatientInfo((prev) => ({ ...prev, telephone: e.target.value }))
            }
          /><br />
        </>
      )}

      <h3>Scores (1 à 100)</h3>
      {[
        "hydration",
        "elasticity",
        "pigmentation",
        "imperfections",
        "uniformity"
      ].map((key) => (
        <div key={key}>
          <label>
            {key.charAt(0).toUpperCase() + key.slice(1)}
          </label><br />
          <input
            name={key}
            type="number"
            value={scores[key]}
            onChange={handleScoreChange}
            min={1}
            max={100}
            required
          />
        </div>
      ))}

      <label>Code-barre produit recommandé</label><br />
      <input
        value={productBarcode}
        onChange={(e) => setProductBarcode(e.target.value)}
      /><br />

      {error && <p style={{ color: "red" }}>{error}</p>}

      <button type="submit" style={{ marginTop: 10 }}>
        Ajouter diagnostic
      </button>
    </form>
  );
}
