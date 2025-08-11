import React, { useEffect, useState } from "react";
import { db } from "./firebaseConfig";
import { collection, query, orderBy, onSnapshot } from "firebase/firestore";

export default function DiagnosticHistory({ userId }) {
  const [diagnostics, setDiagnostics] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!userId) return;

    const diagnosticsRef = collection(db, "userInfos", userId, "diagnostics");
    const q = query(diagnosticsRef, orderBy("date", "desc"));

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const list = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setDiagnostics(list);
      setLoading(false);
    });

    return () => unsubscribe();
  }, [userId]);

  if (loading) return <div className="text-center my-4">Chargement...</div>;
  if (diagnostics.length === 0)
    return <div className="alert alert-info my-4">Aucun diagnostic trouvé.</div>;

  return (
    <div className="container my-4" style={{ maxWidth: 700 }}>
      <h3 className="mb-4">Historique des diagnostics</h3>

      <div className="list-group">
        {diagnostics.map(({ id, diagnosticPhotoUrl, scores, recommendedProductBarcode, date }) => (
          <div key={id} className="list-group-item mb-3 shadow-sm rounded">
            <div className="d-flex flex-column flex-md-row align-items-center">
              <img
                src={diagnosticPhotoUrl}
                alt="Diagnostic"
                className="img-thumbnail me-md-4 mb-3 mb-md-0"
                style={{ maxWidth: 150, maxHeight: 150, objectFit: "cover" }}
              />
              <div className="flex-grow-1">
                <h5>Scores</h5>
                <ul className="list-unstyled mb-2">
                  {scores && Object.entries(scores).map(([key, value]) => (
                    <li key={key}>
                      <strong>{key.charAt(0).toUpperCase() + key.slice(1)}:</strong> {value}
                    </li>
                  ))}
                </ul>
                {recommendedProductBarcode && (
                  <p>
                    <strong>Produit recommandé (code-barre):</strong> {recommendedProductBarcode}
                  </p>
                )}
                {date && (
                  <small className="text-muted">
                    Date: {date.toDate ? date.toDate().toLocaleString() : ""}
                  </small>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
