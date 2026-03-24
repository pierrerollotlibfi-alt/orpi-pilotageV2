import { useState } from "react";
import { useApp } from "../App";
import { OrpiLogo } from "./Shared";

export default function SetPassword({ token, onSuccess }) {
  const { activerCompte, invitations, users } = useApp();
  const [pwd,    setPwd]    = useState("");
  const [pwd2,   setPwd2]   = useState("");
  const [error,  setError]  = useState("");
  const [done,   setDone]   = useState(false);

  const inv  = invitations.find(i => i.token === token && !i.used);
  const user = inv ? users.find(u => u.id === inv.userId) : null;

  if (!inv) return (
    <div style={{ minHeight:"100vh", background:"var(--navy)", display:"flex", alignItems:"center", justifyContent:"center", fontFamily:"var(--font)", padding:16 }}>
      <div style={{ background:"#fff", borderRadius:18, padding:36, maxWidth:400, width:"100%", textAlign:"center" }}>
        <div style={{ fontSize:48, marginBottom:16 }}>⚠️</div>
        <h2 style={{ color:"var(--navy)", fontWeight:800, marginBottom:8 }}>Lien invalide</h2>
        <p style={{ color:"var(--gray-400)", fontSize:14 }}>Ce lien d'invitation est invalide ou a déjà été utilisé.</p>
        <button className="btn btn-primary" style={{ marginTop:20 }} onClick={() => window.history.replaceState({}, "", window.location.pathname)}>
          Retour à la connexion
        </button>
      </div>
    </div>
  );

  const submit = () => {
    if (pwd.length < 8) { setError("Le mot de passe doit contenir au moins 8 caractères"); return; }
    if (pwd !== pwd2)   { setError("Les mots de passe ne correspondent pas"); return; }
    const err = activerCompte(token, pwd);
    if (err) { setError(err); return; }
    setDone(true);
    setTimeout(onSuccess, 2500);
  };

  return (
    <div style={{ minHeight:"100vh", background:"linear-gradient(145deg, #1D3557, #E63946)", display:"flex", alignItems:"center", justifyContent:"center", padding:16, fontFamily:"var(--font)" }}>
      <div style={{ background:"#fff", borderRadius:22, padding:"40px 36px", width:"100%", maxWidth:420, boxShadow:"0 40px 100px rgba(0,0,0,0.25)" }}>
        <div style={{ display:"flex", justifyContent:"center", marginBottom:24 }}>
          <div style={{ background:"#E63946", borderRadius:16, padding:"14px 24px", display:"inline-flex", alignItems:"center", justifyContent:"center" }}>
            <img src="/logo-orpi-declic.png" alt="Orpi Déclic Immo" style={{ height:56, width:"auto", objectFit:"contain" }}/>
          </div>
        </div>

        {done ? (
          <div style={{ textAlign:"center" }}>
            <div style={{ fontSize:52, marginBottom:16 }}>🎉</div>
            <h2 style={{ color:"var(--navy)", fontWeight:800, fontSize:20, marginBottom:8 }}>Compte activé !</h2>
            <p style={{ color:"var(--gray-400)", fontSize:14 }}>Bienvenue {user?.nom} ! Redirection vers la connexion…</p>
          </div>
        ) : (
          <>
            <h1 style={{ fontSize:20, fontWeight:800, color:"var(--navy)", marginBottom:6, textAlign:"center" }}>Créer votre mot de passe</h1>
            <p style={{ color:"var(--gray-400)", fontSize:13, marginBottom:4, textAlign:"center" }}>
              Bonjour <strong>{user?.nom}</strong> !
            </p>
            <p style={{ color:"var(--gray-400)", fontSize:13, marginBottom:24, textAlign:"center" }}>
              Définissez votre mot de passe pour accéder à l'application.
            </p>

            {error && <div className="alert alert-error">⚠️ {error}</div>}

            <div className="form-group">
              <label className="form-label">Votre email</label>
              <input className="form-input" value={user?.email} disabled style={{ background:"var(--gray-50)", color:"var(--gray-400)" }}/>
            </div>
            <div className="form-group">
              <label className="form-label">Nouveau mot de passe (8 car. min.)</label>
              <input className="form-input" type="password" placeholder="••••••••" value={pwd}
                onChange={e=>{setPwd(e.target.value);setError("");}}/>
            </div>
            <div className="form-group">
              <label className="form-label">Confirmer le mot de passe</label>
              <input className="form-input" type="password" placeholder="••••••••" value={pwd2}
                onChange={e=>{setPwd2(e.target.value);setError("");}}
                onKeyDown={e=>e.key==="Enter"&&submit()}/>
            </div>

            <button className="btn btn-primary" style={{ width:"100%", justifyContent:"center", padding:13, fontSize:15, borderRadius:10, marginTop:8 }}
              onClick={submit}>
              Activer mon compte →
            </button>
          </>
        )}
      </div>
    </div>
  );
}
