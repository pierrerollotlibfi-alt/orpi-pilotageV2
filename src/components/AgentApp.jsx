import { useState } from "react";
import { useApp } from "../App";
import { AppShell, KpiCard, BadgeStatut, BadgeType, MandatForm, fmt, fmtDate, diffDays, todayStr, avatarColor } from "./Shared";

export default function AgentApp() {
  const { currentUser, users, agences, mandats, setMandats, locations, setLocations, gestion } = useApp();
  const [tab,       setTab]     = useState("mandats");
  const [showForm,  setShowForm]= useState(false);
  const [editing,   setEditing] = useState(null);

  const agenceId  = currentUser.agenceId;
  const agents    = users.filter(u=>u.role==="agent"&&u.agenceId===agenceId);
  const myMandats = mandats.filter(m=>m.agentId===currentUser.id);
  const myLocs    = locations.filter(l=>l.agentId===currentUser.id);
  const myGestion = gestion.filter(g=>g.agentId===currentUser.id&&g.actif);

  const active    = myMandats.filter(m=>m.statut==="mandat");
  const compromis = myMandats.filter(m=>m.statut==="compromis");
  const vendus    = myMandats.filter(m=>m.statut==="vendu");
  const caStock   = active.reduce((s,m)=>s+m.commission,0);
  const caSigne   = compromis.reduce((s,m)=>s+m.commission,0);
  const caEnc     = compromis.filter(m=>m.clausesSuspensivesLevees).reduce((s,m)=>s+m.commission,0);
  const caReal    = vendus.reduce((s,m)=>s+m.commission,0);
  const caLoc     = myLocs.filter(l=>l.locataireTrouve).reduce((s,l)=>s+l.commission,0);
  const caGestMens= myGestion.reduce((s,g)=>s+g.commissionMensuelle,0);

  const saveMandat = (form) => {
    const data={...form,agentId:currentUser.id,agenceId,id:editing?.id||"m-"+Date.now()};
    setMandats(prev=>{const ex=prev.find(m=>m.id===data.id);return ex?prev.map(m=>m.id===data.id?data:m):[...prev,data];});
    setShowForm(false); setEditing(null);
  };

  const navItems = [
    { id:"mandats",   icon:"📋", label:"Mes mandats",    active:tab==="mandats",   onClick:()=>setTab("mandats"),   badge:active.length },
    { id:"compromis", icon:"🤝", label:"Mes compromis",  active:tab==="compromis", onClick:()=>setTab("compromis"), badge:compromis.length },
    { id:"location",  icon:"🏠", label:"Mes locations",  active:tab==="location",  onClick:()=>setTab("location"),  badge:myLocs.length },
    { id:"gestion",   icon:"🔑", label:"Ma gestion",     active:tab==="gestion",   onClick:()=>setTab("gestion"),   badge:myGestion.length },
    { id:"stats",     icon:"📊", label:"Mes stats",      active:tab==="stats",     onClick:()=>setTab("stats") },
  ];

  return (
    <AppShell navItems={navItems} title="Mon espace agent"
      actions={<button className="btn btn-primary btn-sm" onClick={()=>{setEditing(null);setShowForm(true);}}>+ Mandat</button>}>

      {/* KPIs */}
      <div className="kpi-grid" style={{marginBottom:20}}>
        <KpiCard label="CA Stock"         value={fmt(caStock)} color="var(--purple)" icon="📦" sub={`${active.length} mandats`}/>
        <KpiCard label="CA Signé"         value={fmt(caSigne)} color="var(--amber)"  icon="✍️" sub={`${compromis.length} compromis`}/>
        <KpiCard label="CA Encaissable"   value={fmt(caEnc)}   color="var(--green)"  icon="💰" sub="Clauses levées"/>
        <KpiCard label="CA Réalisé"       value={fmt(caReal)}  color="var(--red)"    icon="🏆" sub={`${vendus.length} ventes`}/>
      </div>
      {(myLocs.length>0||myGestion.length>0) && (
        <div className="kpi-grid-2" style={{marginBottom:20}}>
          <KpiCard label="CA Locations"          value={fmt(caLoc)}      color="var(--blue)"   icon="🏠" sub={`${myLocs.filter(l=>l.locataireTrouve).length} locataires trouvés`}/>
          <KpiCard label="Comm. gestion mensuelle" value={fmt(caGestMens)} color="var(--navy)"   icon="🔑" sub={`${myGestion.length} biens gérés`}/>
        </div>
      )}

      {tab==="mandats" && (
        <div className="card">
          <div className="card-header"><span className="card-title">📋 Mes mandats ({myMandats.length})</span></div>
          <div className="table-wrap">
            <table>
              <thead><tr><th>Réf</th><th>Type</th><th className="hide-mobile">Adresse</th><th>Prix</th><th>Comm.</th><th>Statut</th><th className="hide-mobile">Mandat</th><th className="hide-mobile">Expiration</th><th className="hide-mobile">Compromis</th><th className="hide-mobile">Signature</th><th>CS</th><th></th></tr></thead>
              <tbody>
                {myMandats.map(m=>{
                  const exp=m.dateExpiration&&diffDays(todayStr,m.dateExpiration)<=14&&m.statut==="mandat";
                  return (<tr key={m.id}>
                    <td><b style={{color:"var(--navy)",fontSize:12}}>{m.ref}</b></td>
                    <td><BadgeType typeMandat={m.typeMandat}/></td>
                    <td className="hide-mobile" style={{fontSize:11,maxWidth:140}}>{m.adresse}</td>
                    <td style={{fontSize:12,fontWeight:600}}>{fmt(m.prix)}</td>
                    <td style={{fontWeight:800,color:"var(--green)"}}>{fmt(m.commission)}</td>
                    <td><BadgeStatut statut={m.statut}/></td>
                    <td className="hide-mobile" style={{fontSize:11}}>{fmtDate(m.dateMandat)}</td>
                    <td className="hide-mobile"><span style={{fontSize:11,color:exp?"#EF4444":"inherit",fontWeight:exp?800:"normal"}}>{exp&&"⚠️ "}{fmtDate(m.dateExpiration)}</span></td>
                    <td className="hide-mobile" style={{fontSize:11}}>{fmtDate(m.dateCompromis)}</td>
                    <td className="hide-mobile" style={{fontSize:11}}>{fmtDate(m.dateSignature)}</td>
                    <td>{m.clausesSuspensivesLevees?<span>✅</span>:<span style={{color:"var(--g300)"}}>—</span>}</td>
                    <td><button className="btn btn-secondary btn-sm" onClick={()=>{setEditing(m);setShowForm(true);}}>✏️</button></td>
                  </tr>);
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab==="compromis" && (
        <div className="card">
          <div className="card-header"><span className="card-title">🤝 Mes compromis ({compromis.length})</span></div>
          <div className="table-wrap">
            <table>
              <thead><tr><th>Réf</th><th>Type</th><th className="hide-mobile">Adresse</th><th>Commission</th><th className="hide-mobile">Compromis</th><th className="hide-mobile">Signature</th><th>Délai</th><th>CS</th><th>Statut comm.</th></tr></thead>
              <tbody>
                {compromis.map(m=>{
                  const j=m.dateSignature?diffDays(todayStr,m.dateSignature):null;
                  return (<tr key={m.id}>
                    <td><b style={{color:"var(--navy)"}}>{m.ref}</b></td>
                    <td><BadgeType typeMandat={m.typeMandat}/></td>
                    <td className="hide-mobile" style={{fontSize:11,maxWidth:150}}>{m.adresse}</td>
                    <td style={{fontWeight:800,color:"var(--green)"}}>{fmt(m.commission)}</td>
                    <td className="hide-mobile" style={{fontSize:11}}>{fmtDate(m.dateCompromis)}</td>
                    <td className="hide-mobile" style={{fontSize:11}}>{fmtDate(m.dateSignature)}</td>
                    <td>{j!==null&&<span style={{background:j<=30?"#FEF3C7":j<=60?"#EFF6FF":"#F0FDF4",color:j<=30?"#D97706":j<=60?"#2563EB":"#059669",padding:"2px 8px",borderRadius:20,fontSize:11,fontWeight:800}}>J-{j}</span>}</td>
                    <td>{m.clausesSuspensivesLevees?<span className="badge" style={{background:"#F0FDF4",color:"#059669"}}>✅ Levées</span>:<span className="badge" style={{background:"#FFFBEB",color:"#B45309"}}>⏳ Attente</span>}</td>
                    <td>{m.clausesSuspensivesLevees?<span className="badge" style={{background:"#F0FDF4",color:"#059669"}}>💰 Encaissable</span>:<span className="badge" style={{background:"var(--g100)",color:"var(--g400)"}}>🔒 Bloqué</span>}</td>
                  </tr>);
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab==="location" && (
        <div className="card">
          <div className="card-header"><span className="card-title">🏠 Mes locations ({myLocs.length})</span></div>
          <div className="table-wrap">
            <table>
              <thead><tr><th>Réf</th><th className="hide-mobile">Adresse</th><th>Loyer</th><th>Commission</th><th>Locataire</th><th className="hide-mobile">Téléphone</th><th className="hide-mobile">Email</th><th>Date sign.</th><th>Statut</th></tr></thead>
              <tbody>
                {myLocs.map(l=>(
                  <tr key={l.id}>
                    <td><b style={{color:"var(--navy)",fontSize:12}}>{l.ref}</b></td>
                    <td className="hide-mobile" style={{fontSize:11,maxWidth:130}}>{l.adresse}</td>
                    <td style={{fontWeight:700}}>{fmt(l.loyer)}/m</td>
                    <td style={{fontWeight:800,color:"var(--green)"}}>{fmt(l.commission)}</td>
                    <td style={{fontSize:12}}>{l.locataireTrouve?`${l.locatairePrenom} ${l.locataireNom}`:"—"}</td>
                    <td className="hide-mobile" style={{fontSize:11}}>{l.locataireTel||"—"}</td>
                    <td className="hide-mobile" style={{fontSize:11}}>{l.locataireMail||"—"}</td>
                    <td style={{fontSize:11}}>{fmtDate(l.dateSignature)}</td>
                    <td>{l.locataireTrouve?<span className="badge" style={{background:"#F0FDF4",color:"#059669"}}>✅ Trouvé</span>:<span className="badge" style={{background:"#FEF3C7",color:"#D97706"}}>🔍 En cours</span>}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab==="gestion" && (
        <div className="card">
          <div className="card-header">
            <span className="card-title">🔑 Mes biens en gestion ({myGestion.length})</span>
            <span style={{fontSize:13,fontWeight:700,color:"var(--green)"}}>Total : {fmt(caGestMens)}/mois</span>
          </div>
          <div className="table-wrap">
            <table>
              <thead><tr><th>Réf</th><th className="hide-mobile">Adresse</th><th>Propriétaire</th><th>Loyer</th><th>Taux</th><th>Comm./mois</th><th className="hide-mobile">Début</th></tr></thead>
              <tbody>
                {myGestion.map(g=>(
                  <tr key={g.id}>
                    <td><b style={{color:"var(--navy)",fontSize:12}}>{g.ref}</b></td>
                    <td className="hide-mobile" style={{fontSize:11,maxWidth:140}}>{g.adresse}</td>
                    <td style={{fontSize:12,fontWeight:600}}>{g.proprietairePrenom} {g.proprietaireNom}</td>
                    <td style={{fontWeight:700}}>{fmt(g.loyer)}</td>
                    <td style={{fontWeight:700,color:"var(--blue)"}}>{g.commissionPct}%</td>
                    <td style={{fontWeight:900,color:"var(--green)",fontSize:14}}>{fmt(g.commissionMensuelle)}</td>
                    <td className="hide-mobile" style={{fontSize:11}}>{fmtDate(g.dateDebutGestion)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab==="stats" && (
        <div className="card card-body">
          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:20}}>
            <div>
              <div style={{fontWeight:700,color:"var(--navy)",marginBottom:12,fontSize:13}}>Pipeline commissions transaction</div>
              {[{label:"CA Stock",value:caStock,color:"var(--purple)"},{label:"CA Signé",value:caSigne,color:"var(--amber)"},{label:"CA Encaissable",value:caEnc,color:"var(--green)"},{label:"CA Réalisé",value:caReal,color:"var(--red)"}].map(r=>(
                <div key={r.label} style={{display:"flex",justifyContent:"space-between",alignItems:"center",padding:"8px 0",borderBottom:"1px solid var(--g100)"}}>
                  <span style={{fontSize:12,color:"var(--g700)",fontWeight:600}}>{r.label}</span>
                  <span style={{fontSize:14,fontWeight:800,color:r.color}}>{fmt(r.value)}</span>
                </div>
              ))}
            </div>
            <div>
              <div style={{fontWeight:700,color:"var(--navy)",marginBottom:12,fontSize:13}}>Location & Gestion</div>
              {[{label:"CA Locations",value:caLoc,color:"var(--blue)"},{label:"Comm. gestion/mois",value:caGestMens,color:"var(--navy)"},{label:"Comm. gestion/an",value:caGestMens*12,color:"var(--purple)"}].map(r=>(
                <div key={r.label} style={{display:"flex",justifyContent:"space-between",alignItems:"center",padding:"8px 0",borderBottom:"1px solid var(--g100)"}}>
                  <span style={{fontSize:12,color:"var(--g700)",fontWeight:600}}>{r.label}</span>
                  <span style={{fontSize:14,fontWeight:800,color:r.color}}>{fmt(r.value)}</span>
                </div>
              ))}
              <div style={{marginTop:16}}>
                <div style={{fontWeight:700,color:"var(--navy)",marginBottom:10,fontSize:13}}>Répartition mandats</div>
                {[{label:"Exclusifs",count:myMandats.filter(m=>m.typeMandat==="exclusif").length,color:"var(--red)"},{label:"Simples",count:myMandats.filter(m=>m.typeMandat==="simple").length,color:"var(--g400)"}].map(r=>(
                  <div key={r.label} style={{marginBottom:8}}>
                    <div style={{display:"flex",justifyContent:"space-between",marginBottom:3}}>
                      <span style={{fontSize:12,fontWeight:600}}>{r.label}</span>
                      <span style={{fontWeight:800,color:r.color}}>{r.count}</span>
                    </div>
                    <div className="progress-wrap"><div className="progress-bar" style={{width:`${myMandats.length>0?r.count/myMandats.length*100:0}%`,background:r.color}}/></div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {showForm && <MandatForm initial={editing||{}} agents={agents} onSave={saveMandat} onClose={()=>{setShowForm(false);setEditing(null);}}/>}
    </AppShell>
  );
}
