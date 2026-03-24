import { useState } from "react";
import { OrpiLogo } from "./Shared";

export default function Login({ onLogin }) {
  const [email, setEmail]   = useState("");
  const [pwd,   setPwd]     = useState("");
  const [error, setError]   = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async () => {
    if (!email || !pwd) { setError("Veuillez remplir tous les champs"); return; }
    setLoading(true);
    setTimeout(() => {
      const err = onLogin(email, pwd);
      if (err) { setError(err); setLoading(false); }
    }, 400);
  };

  return (
    <div style={{
      minHeight:"100vh",
      background:"linear-gradient(145deg, #1D3557 0%, #2a4a7a 50%, #E63946 100%)",
      display:"flex", alignItems:"center", justifyContent:"center",
      padding:16, fontFamily:"var(--font)"
    }}>
      {/* Décoration */}
      <div style={{ position:"absolute", inset:0, overflow:"hidden", pointerEvents:"none" }}>
        <div style={{ position:"absolute", top:-100, right:-100, width:400, height:400, borderRadius:"50%", background:"rgba(230,57,70,0.15)" }}/>
        <div style={{ position:"absolute", bottom:-80, left:-80, width:300, height:300, borderRadius:"50%", background:"rgba(255,255,255,0.05)" }}/>
      </div>

      <div style={{
        background:"#fff", borderRadius:22, padding:"40px 36px",
        width:"100%", maxWidth:420,
        boxShadow:"0 40px 100px rgba(0,0,0,0.25)",
        position:"relative", zIndex:1
      }}>
        {/* Logo */}
        <div style={{ display:"flex", justifyContent:"center", marginBottom:28 }}>
          <div style={{ background:"#E63946", borderRadius:16, padding:"16px 28px", display:"inline-flex", alignItems:"center", justifyContent:"center" }}>
            <img src="/logo-orpi-declic.png" alt="Orpi Déclic Immo" style={{ height:64, width:"auto", objectFit:"contain" }}/>
          </div>
        </div>

        <h1 style={{ textAlign:"center", fontSize:20, fontWeight:800, color:"var(--navy)", marginBottom:6 }}>
          Pilotage Commercial
        </h1>
        <p style={{ textAlign:"center", color:"var(--gray-400)", fontSize:13, marginBottom:28 }}>
          Connectez-vous à votre espace
        </p>

        {error && (
          <div className="alert alert-error">⚠️ {error}</div>
        )}

        <div className="form-group">
          <label className="form-label">Adresse email</label>
          <input
            className="form-input"
            type="email"
            placeholder="votre@email.fr"
            value={email}
            onChange={e => { setEmail(e.target.value); setError(""); }}
            onKeyDown={e => e.key==="Enter" && submit()}
            autoComplete="email"
          />
        </div>

        <div className="form-group">
          <label className="form-label">Mot de passe</label>
          <input
            className="form-input"
            type="password"
            placeholder="••••••••"
            value={pwd}
            onChange={e => { setPwd(e.target.value); setError(""); }}
            onKeyDown={e => e.key==="Enter" && submit()}
            autoComplete="current-password"
          />
        </div>

        <button
          className="btn btn-primary w-full"
          style={{ width:"100%", justifyContent:"center", padding:"13px", fontSize:15, marginTop:8, borderRadius:10, letterSpacing:.5 }}
          onClick={submit}
          disabled={loading}
        >
          {loading ? "Connexion…" : "Se connecter →"}
        </button>

        {/* Comptes démo */}
        <div style={{
          marginTop:24, padding:"14px 16px",
          background:"var(--gray-50)", borderRadius:10,
          fontSize:12, color:"var(--gray-500)", lineHeight:2,
          border:"1px solid var(--gray-200)"
        }}>
          <div style={{ fontWeight:800, color:"var(--gray-700)", marginBottom:4 }}>Accès de démonstration :</div>
          <div>🔴 <b>Super Admin :</b> p.rollot@orpi.com / 28012014lilouR</div>
          <div>🟠 <b>Manager :</b> p.rollot@orpi-amiens.fr / 28012014lilouR</div>
          <div>🔵 <b>Agent senior :</b> s.martin@orpi-amiens.fr / martin2024</div>
          <div>🟢 <b>Agent junior :</b> t.dupont@orpi-amiens.fr / dupont2024</div>
        </div>

        <div style={{ marginTop:16, display:"flex", alignItems:"center", justifyContent:"center", gap:6 }}>
          <span style={{ fontSize:13 }}>💾</span>
          <span style={{ fontSize:12, color:"var(--green)", fontWeight:700 }}>Données sauvegardées automatiquement</span>
        </div>
      </div>
    </div>
  );
}
