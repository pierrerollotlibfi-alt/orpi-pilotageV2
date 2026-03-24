import { useState } from "react";
import { useApp } from "../App";
import { AppShell, KpiCard, BadgeNiveau, Modal, avatarColor, fmtDate } from "./Shared";

export default function AdminApp() {
  const { users, agences, mandats, setUsers, setAgences, inviterAgent } = useApp();
  const [tab, setTab]           = useState("dashboard");
  const [showAddManager, setShowAddManager] = useState(false);
  const [showAddAgence,  setShowAddAgence]  = useState(false);
  const [editUser, setEditUser] = useState(null);
  const [inviteResult, setInviteResult] = useState(null);

  const managers = users.filter(u => u.role === "manager");
  const agents   = users.filter(u => u.role === "agent");

  const totalMandats  = mandats.filter(m => m.statut === "mandat").length;
  const totalCompromis= mandats.filter(m => m.statut === "compromis").length;
  const totalVendus   = mandats.filter(m => m.statut === "vendu").length;
  const caTotal       = mandats.filter(m => m.statut === "vendu").reduce((s,m) => s + m.commission, 0);

  const navItems = [
    { id:"dashboard", icon:"📊", label:"Vue globale",   active:tab==="dashboard",  onClick:()=>setTab("dashboard")  },
    { id:"agences",   icon:"🏢", label:"Agences",       active:tab==="agences",    onClick:()=>setTab("agences"),    badge: agences.length },
    { id:"managers",  icon:"👔", label:"Managers",      active:tab==="managers",   onClick:()=>setTab("managers"),   badge: managers.length },
    { id:"agents",    icon:"👥", label:"Agents co",     active:tab==="agents",     onClick:()=>setTab("agents"),     badge: agents.length },
    { id:"invitations",icon:"📧",label:"Invitations",   active:tab==="invitations",onClick:()=>setTab("invitations") },
  ];

  return (
    <AppShell
      navItems={navItems}
      title={tab === "dashboard" ? "Vue globale" : tab === "agences" ? "Agences" : tab === "managers" ? "Managers" : tab === "agents" ? "Agents" : "Invitations"}
      actions={
        tab === "managers" ? <button className="btn btn-primary btn-sm" onClick={()=>setShowAddManager(true)}>+ Manager</button> :
        tab === "agences"  ? <button className="btn btn-primary btn-sm" onClick={()=>setShowAddAgence(true)}>+ Agence</button> :
        null
      }
    >
      {/* ── DASHBOARD ── */}
      {tab === "dashboard" && <>
        <div className="kpi-grid">
          <KpiCard label="Agences" value={agences.length} color="var(--navy)" icon="🏢"/>
          <KpiCard label="Managers" value={managers.length} color="var(--blue)" icon="👔"/>
          <KpiCard label="Agents actifs" value={agents.filter(a=>a.actif&&a.invitationAcceptee).length} color="var(--green)" icon="👥"/>
          <KpiCard label="CA total réseau" value={caTotal.toLocaleString("fr-FR",{style:"currency",currency:"EUR",maximumFractionDigits:0})} color="var(--red)" icon="💰"/>
        </div>
        <div className="kpi-grid-3">
          <KpiCard label="Mandats actifs" value={totalMandats} color="var(--blue)" icon="📋"/>
          <KpiCard label="Sous compromis"  value={totalCompromis} color="var(--amber)" icon="🤝"/>
          <KpiCard label="Ventes réalisées" value={totalVendus} color="var(--green)" icon="🏆"/>
        </div>

        {/* Tableau par agence */}
        <div className="card">
          <div className="card-header"><span className="card-title">Performance par agence</span></div>
          <div className="table-wrap">
            <table>
              <thead><tr>
                <th>Agence</th><th>Ville</th><th>Manager</th><th>Agents</th>
                <th>Mandats</th><th>Compromis</th><th>Vendus</th><th>CA Réalisé</th>
              </tr></thead>
              <tbody>
                {agences.map(ag => {
                  const mgr = users.find(u => u.id === ag.managerId);
                  const agts = agents.filter(a => a.agenceId === ag.id);
                  const agMs = mandats.filter(m => m.agenceId === ag.id);
                  return (
                    <tr key={ag.id}>
                      <td><span style={{fontWeight:800,color:"var(--navy)"}}>{ag.nom}</span></td>
                      <td>{ag.ville}</td>
                      <td>{mgr?.nom || "—"}</td>
                      <td><span style={{fontWeight:700,color:"var(--blue)"}}>{agts.length}</span></td>
                      <td>{agMs.filter(m=>m.statut==="mandat").length}</td>
                      <td>{agMs.filter(m=>m.statut==="compromis").length}</td>
                      <td><span style={{fontWeight:700,color:"var(--green)"}}>{agMs.filter(m=>m.statut==="vendu").length}</span></td>
                      <td style={{fontWeight:800}}>{agMs.filter(m=>m.statut==="vendu").reduce((s,m)=>s+m.commission,0).toLocaleString("fr-FR",{style:"currency",currency:"EUR",maximumFractionDigits:0})}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </>}

      {/* ── AGENCES ── */}
      {tab === "agences" && (
        <div className="card">
          <div className="table-wrap">
            <table>
              <thead><tr><th>Nom</th><th>Ville</th><th>Adresse</th><th>Manager</th><th>Statut</th><th>Actions</th></tr></thead>
              <tbody>
                {agences.map(ag => {
                  const mgr = users.find(u => u.id === ag.managerId);
                  return (
                    <tr key={ag.id}>
                      <td><span style={{fontWeight:800,color:"var(--navy)"}}>{ag.nom}</span></td>
                      <td>{ag.ville}</td>
                      <td className="hide-mobile" style={{fontSize:12}}>{ag.adresse}</td>
                      <td>{mgr?.nom||"—"}</td>
                      <td><span className="badge" style={{background:"#F0FDF4",color:"#059669"}}>✅ Active</span></td>
                      <td><button className="btn btn-secondary btn-sm">Modifier</button></td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ── MANAGERS ── */}
      {tab === "managers" && (
        <div className="card">
          <div className="table-wrap">
            <table>
              <thead><tr><th>Manager</th><th>Email</th><th>Agence</th><th>Agents</th><th>Statut</th><th>Actions</th></tr></thead>
              <tbody>
                {managers.map(m => {
                  const agence = agences.find(a => a.id === m.agenceId);
                  const nbAgents = agents.filter(a => a.agenceId === m.agenceId).length;
                  return (
                    <tr key={m.id}>
                      <td>
                        <div className="flex-center gap-8">
                          <div className="avatar" style={{background:avatarColor(m.nom),width:32,height:32,fontSize:12}}>{m.avatar||m.nom[0]}</div>
                          <span style={{fontWeight:700}}>{m.nom}</span>
                        </div>
                      </td>
                      <td style={{fontSize:12}}>{m.email}</td>
                      <td>{agence?.nom||"—"}</td>
                      <td><span style={{fontWeight:700,color:"var(--blue)"}}>{nbAgents}</span></td>
                      <td>
                        <span className="badge" style={{background:m.actif?"#F0FDF4":"#FEF2F2",color:m.actif?"#059669":"#DC2626"}}>
                          {m.actif?"✅ Actif":"⛔ Désactivé"}
                        </span>
                      </td>
                      <td>
                        <div style={{display:"flex",gap:6}}>
                          <button className="btn btn-secondary btn-sm" onClick={()=>setEditUser(m)}>✏️</button>
                          <button className="btn btn-danger btn-sm" onClick={()=>setUsers(prev=>prev.map(u=>u.id===m.id?{...u,actif:!u.actif}:u))}>
                            {m.actif?"Désactiver":"Activer"}
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ── AGENTS ── */}
      {tab === "agents" && (
        <div className="card">
          <div className="table-wrap">
            <table>
              <thead><tr><th>Agent</th><th>Email</th><th>Niveau</th><th>Agence</th><th>Invitation</th><th>Statut</th><th>Actions</th></tr></thead>
              <tbody>
                {agents.map(a => {
                  const agence = agences.find(ag => ag.id === a.agenceId);
                  return (
                    <tr key={a.id}>
                      <td>
                        <div className="flex-center gap-8">
                          <div className="avatar" style={{background:avatarColor(a.nom),width:32,height:32,fontSize:12}}>{a.avatar||a.nom[0]}</div>
                          <span style={{fontWeight:700}}>{a.nom}</span>
                        </div>
                      </td>
                      <td style={{fontSize:12}}>{a.email}</td>
                      <td><BadgeNiveau niveau={a.niveau}/></td>
                      <td style={{fontSize:12}}>{agence?.nom||"—"}</td>
                      <td>
                        <span className="badge" style={{background:a.invitationAcceptee?"#F0FDF4":"#FFFBEB",color:a.invitationAcceptee?"#059669":"#B45309"}}>
                          {a.invitationAcceptee?"✅ Activé":"⏳ En attente"}
                        </span>
                      </td>
                      <td>
                        <span className="badge" style={{background:a.actif?"#F0FDF4":"#FEF2F2",color:a.actif?"#059669":"#DC2626"}}>
                          {a.actif?"Actif":"Désactivé"}
                        </span>
                      </td>
                      <td>
                        <button className="btn btn-danger btn-sm" onClick={()=>setUsers(prev=>prev.map(u=>u.id===a.id?{...u,actif:!u.actif}:u))}>
                          {a.actif?"Désactiver":"Activer"}
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ── INVITATIONS ── */}
      {tab === "invitations" && <InvitationsTab />}

      {/* Modals */}
      {showAddManager && <AddManagerModal onClose={()=>setShowAddManager(false)} agences={agences} setUsers={setUsers}/>}
      {showAddAgence  && <AddAgenceModal  onClose={()=>setShowAddAgence(false)}  managers={managers} setAgences={setAgences}/>}
    </AppShell>
  );
}

function InvitationsTab() {
  const { invitations, users } = useApp();
  if (invitations.length === 0) return (
    <div className="card card-body" style={{textAlign:"center",color:"var(--gray-400)",padding:40}}>
      <div style={{fontSize:40,marginBottom:12}}>📭</div>
      <div style={{fontWeight:700}}>Aucune invitation envoyée</div>
    </div>
  );
  return (
    <div className="card">
      <div className="table-wrap">
        <table>
          <thead><tr><th>Email</th><th>Destinataire</th><th>Date envoi</th><th>Statut</th><th>Lien (démo)</th></tr></thead>
          <tbody>
            {invitations.map(inv => {
              const u = users.find(x => x.id === inv.userId);
              const link = `${window.location.origin}${window.location.pathname}?invite=${inv.token}`;
              return (
                <tr key={inv.token}>
                  <td style={{fontSize:12}}>{inv.email}</td>
                  <td>{u?.nom||"—"}</td>
                  <td style={{fontSize:12}}>{fmtDate(inv.createdAt)}</td>
                  <td>
                    <span className="badge" style={{background:inv.used?"#F0FDF4":"#FFFBEB",color:inv.used?"#059669":"#B45309"}}>
                      {inv.used?"✅ Utilisé":"⏳ En attente"}
                    </span>
                  </td>
                  <td>
                    {!inv.used && (
                      <button className="btn btn-secondary btn-sm" onClick={()=>{navigator.clipboard.writeText(link);alert("Lien copié !")}}>
                        📋 Copier lien
                      </button>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function AddManagerModal({ onClose, agences, setUsers }) {
  const [f, setF] = useState({ nom:"", email:"", password:"", agenceId:"" });
  const save = () => {
    if (!f.nom||!f.email||!f.password) return;
    setUsers(prev => [...prev, {
      id:"manager-"+Date.now(), nom:f.nom, email:f.email, password:f.password,
      role:"manager", agenceId:f.agenceId||null, actif:true,
      createdAt:new Date().toISOString().slice(0,10),
      avatar:f.nom.split(" ").map(n=>n[0]).join("").slice(0,2).toUpperCase()
    }]);
    onClose();
  };
  return (
    <Modal title="➕ Nouveau manager" onClose={onClose}
      footer={<><button className="btn btn-secondary" onClick={onClose}>Annuler</button><button className="btn btn-primary" onClick={save}>Créer</button></>}>
      <div className="form-grid-2">
        <div className="form-group" style={{gridColumn:"1/-1"}}>
          <label className="form-label">Nom complet</label>
          <input className="form-input" value={f.nom} onChange={e=>setF(p=>({...p,nom:e.target.value}))} placeholder="Prénom Nom"/>
        </div>
        <div className="form-group">
          <label className="form-label">Email</label>
          <input className="form-input" type="email" value={f.email} onChange={e=>setF(p=>({...p,email:e.target.value}))}/>
        </div>
        <div className="form-group">
          <label className="form-label">Mot de passe provisoire</label>
          <input className="form-input" value={f.password} onChange={e=>setF(p=>({...p,password:e.target.value}))}/>
        </div>
        <div className="form-group" style={{gridColumn:"1/-1"}}>
          <label className="form-label">Agence</label>
          <select className="form-select" value={f.agenceId} onChange={e=>setF(p=>({...p,agenceId:e.target.value}))}>
            <option value="">— Choisir une agence —</option>
            {agences.map(a=><option key={a.id} value={a.id}>{a.nom}</option>)}
          </select>
        </div>
      </div>
    </Modal>
  );
}

function AddAgenceModal({ onClose, managers, setAgences }) {
  const [f, setF] = useState({ nom:"", ville:"", adresse:"", telephone:"", email:"", managerId:"" });
  const save = () => {
    if (!f.nom||!f.ville) return;
    setAgences(prev => [...prev, { id:"agence-"+Date.now(), ...f, actif:true, createdAt:new Date().toISOString().slice(0,10) }]);
    onClose();
  };
  return (
    <Modal title="🏢 Nouvelle agence" onClose={onClose}
      footer={<><button className="btn btn-secondary" onClick={onClose}>Annuler</button><button className="btn btn-primary" onClick={save}>Créer</button></>}>
      <div className="form-grid-2">
        <div className="form-group" style={{gridColumn:"1/-1"}}>
          <label className="form-label">Nom de l'agence</label>
          <input className="form-input" value={f.nom} onChange={e=>setF(p=>({...p,nom:e.target.value}))}/>
        </div>
        <div className="form-group"><label className="form-label">Ville</label><input className="form-input" value={f.ville} onChange={e=>setF(p=>({...p,ville:e.target.value}))}/></div>
        <div className="form-group"><label className="form-label">Téléphone</label><input className="form-input" value={f.telephone} onChange={e=>setF(p=>({...p,telephone:e.target.value}))}/></div>
        <div className="form-group" style={{gridColumn:"1/-1"}}><label className="form-label">Adresse</label><input className="form-input" value={f.adresse} onChange={e=>setF(p=>({...p,adresse:e.target.value}))}/></div>
        <div className="form-group" style={{gridColumn:"1/-1"}}>
          <label className="form-label">Manager responsable</label>
          <select className="form-select" value={f.managerId} onChange={e=>setF(p=>({...p,managerId:e.target.value}))}>
            <option value="">— Choisir —</option>
            {managers.map(m=><option key={m.id} value={m.id}>{m.nom}</option>)}
          </select>
        </div>
      </div>
    </Modal>
  );
}
