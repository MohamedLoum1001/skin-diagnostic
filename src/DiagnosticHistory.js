import React, { useEffect, useState } from "react";
import { db } from "./firebaseConfig";
import { collection, query, orderBy, onSnapshot } from "firebase/firestore";

export default function DiagnosticHistory({ userId }) {
  const [diagnostics, setDiagnostics] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!userId) return;
    const q = query(
      collection(db, "userInfos", userId, "diagnostics"),
      orderBy("date", "desc")
    );
    const unsubscribe = onSnapshot(q, (snapshot) => {
      setDiagnostics(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
      setLoading(false);
    });
    return () => unsubscribe();
  }, [userId]);

  if (loading) return <div>Chargement de l'historique...</div>;
  if (diagnostics.length === 0) return <div>Aucun diagnostic trouvé.</div>;

  return (
    <div style={{ maxWidth: 700, margin: "40px auto" }}>
      <h3>Historique des diagnostics</h3>
      <table className="table table-bordered">
        <thead>
          <tr>
            <th>Date</th>
            <th>Photo</th>
            <th>Scores</th>
            <th>Pro ID</th>
            <th>Patient</th>
            <th>Code-barre</th>
          </tr>
        </thead>
        <tbody>
          {diagnostics.map(diag => (
            <tr key={diag.id}>
              <td>{diag.date?.toDate?.().toLocaleString?.() || "-"}</td>
              <td>{diag.diagnosticPhotoUrl && <img src={diag.diagnosticPhotoUrl} alt="photo" width={60} />}</td>
              <td>
                {diag.scores && Object.entries(diag.scores).map(([k, v]) => (
                  <div key={k}>{k}: {v}</div>
                ))}
              </td>
              <td>{diag.proUserId || "-"}</td>
              <td>{diag.patientInfo ? `${diag.patientInfo.nom} ${diag.patientInfo.prenom}` : "-"}</td>
              <td>{diag.recommendedProductBarcode || "-"}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
