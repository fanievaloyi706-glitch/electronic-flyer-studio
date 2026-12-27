import React, { useEffect, useMemo, useState } from "react";
import { createClient } from "@supabase/supabase-js";
import {
  LayoutDashboard, ImagePlus, Megaphone, ShoppingBag, LogOut,
  Plus, Upload, Trash2, RefreshCw, Menu, X, Sparkles
} from "lucide-react";

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY;
const supabase = supabaseUrl && supabaseKey ? createClient(supabaseUrl, supabaseKey) : null;

export default function App() {
  const [session, setSession] = useState(null);
  const [mode, setMode] = useState("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [section, setSection] = useState("dashboard");
  const [mobileMenu, setMobileMenu] = useState(false);
  const [flyers, setFlyers] = useState([]);
  const [campaigns, setCampaigns] = useState([]);
  const [orders, setOrders] = useState([]);
  const [title, setTitle] = useState("");
  const [file, setFile] = useState(null);
  const [campaignName, setCampaignName] = useState("");
  const [platform, setPlatform] = useState("Facebook");

  useEffect(() => {
    if (!supabase) return;
    supabase.auth.getSession().then(({ data }) => setSession(data.session));
    const { data: listener } = supabase.auth.onAuthStateChange((_event, current) => setSession(current));
    return () => listener.subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (session?.user) loadWorkspace();
  }, [session?.user?.id]);

  async function loadWorkspace() {
    if (!supabase || !session?.user) return;
    const uid = session.user.id;
    const [f, c, o] = await Promise.all([
      supabase.from("flyers").select("*").eq("user_id", uid).order("created_at", { ascending: false }),
      supabase.from("campaigns").select("*").eq("user_id", uid).order("created_at", { ascending: false }),
      supabase.from("orders").select("*").eq("user_id", uid).order("created_at", { ascending: false })
    ]);
    if (f.error) setMessage("Flyers: " + f.error.message);
    else setFlyers(f.data || []);
    if (c.error) setMessage("Campaigns: " + c.error.message);
    else setCampaigns(c.data || []);
    if (!o.error) setOrders(o.data || []);
  }

  async function authenticate(e) {
    e.preventDefault(); setBusy(true); setMessage("");
    if (!supabase) { setMessage("Add your Supabase URL and publishable key to the .env file first."); setBusy(false); return; }
    try {
      if (mode === "signup") {
        const { data, error } = await supabase.auth.signUp({
          email, password, options: { data: { full_name: fullName } }
        });
        if (error) throw error;
        if (data.session) setMessage("Account created. You are signed in.");
        else setMessage("Account created. Check your email and confirm your address, then sign in.");
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
      }
    } catch (err) { setMessage(err.message || "Could not sign in."); }
    finally { setBusy(false); }
  }

  async function signOut() {
    await supabase.auth.signOut();
    setSession(null); setFlyers([]); setCampaigns([]); setOrders([]);
  }

  async function saveFlyer(e) {
    e.preventDefault();
    if (!title.trim()) return setMessage("Enter a name for your flyer.");
    setBusy(true); setMessage("");
    try {
      let imageUrl = null;
      if (file) {
        const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "-");
        const path = `${session.user.id}/${Date.now()}-${safeName}`;
        const { error: uploadError } = await supabase.storage.from("flyer-designs").upload(path, file);
        if (uploadError) throw uploadError;
        const { data } = supabase.storage.from("flyer-designs").getPublicUrl(path);
        // The bucket is private; store its path and create signed URLs when displaying.
        imageUrl = path;
      }
      const { error } = await supabase.from("flyers").insert({
        user_id: session.user.id,
        title: title.trim(),
        design_data: { image_path: imageUrl, format: "social-post" },
        image_url: imageUrl
      });
      if (error) throw error;
      setTitle(""); setFile(null); setMessage("Flyer project saved.");
      await loadWorkspace(); setSection("flyers");
    } catch (err) { setMessage(err.message || "Could not save flyer."); }
    finally { setBusy(false); }
  }

  async function addCampaign(e) {
    e.preventDefault();
    if (!campaignName.trim()) return setMessage("Enter a campaign name.");
    setBusy(true); setMessage("");
    const { error } = await supabase.from("campaigns").insert({
      user_id: session.user.id, campaign_name: campaignName.trim(),
      platform, status: "Draft"
    });
    if (error) setMessage(error.message);
    else { setCampaignName(""); setMessage("Campaign saved."); await loadWorkspace(); }
    setBusy(false);
  }

  async function deleteFlyer(id) {
    if (!confirm("Delete this flyer project?")) return;
    const { error } = await supabase.from("flyers").delete().eq("id", id);
    if (error) setMessage(error.message);
    else { setMessage("Flyer deleted."); await loadWorkspace(); }
  }

  if (!supabase) return <SetupScreen />;
  if (!session) return (
    <div className="auth-shell">
      <div className="auth-card">
        <div className="brand-mark"><Sparkles size={25}/></div>
        <p className="eyebrow">YOUR CREATIVE BUSINESS STUDIO</p>
        <h1>Electronic Flyer <span>Studio</span></h1>
        <p className="muted">Create, organise and manage your marketing designs.</p>
        <div className="tabs">
          <button className={mode === "signin" ? "active" : ""} onClick={() => setMode("signin")}>Sign in</button>
          <button className={mode === "signup" ? "active" : ""} onClick={() => setMode("signup")}>Create account</button>
        </div>
        <form onSubmit={authenticate} className="form">
          {mode === "signup" && <label>Full name<input value={fullName} onChange={e=>setFullName(e.target.value)} placeholder="Your name" required /></label>}
          <label>Email address<input type="email" value={email} onChange={e=>setEmail(e.target.value)} placeholder="you@example.com" required /></label>
          <label>Password<input type="password" minLength="6" value={password} onChange={e=>setPassword(e.target.value)} placeholder="At least 6 characters" required /></label>
          <button className="primary wide" disabled={busy}>{busy ? "Please wait..." : mode === "signup" ? "Create my account" : "Sign in"}</button>
        </form>
        {message && <p className="notice">{message}</p>}
        <p className="tiny">Secure sign-in powered by Supabase.</p>
      </div>
    </div>
  );

  const nav = [
    ["dashboard", "Dashboard", LayoutDashboard],
    ["flyers", "My Flyers", ImagePlus],
    ["campaigns", "Campaigns", Megaphone],
    ["orders", "My Orders", ShoppingBag]
  ];
  return (
    <div className="app-shell">
      <aside className={`sidebar ${mobileMenu ? "show" : ""}`}>
        <div className="side-brand"><div className="brand-mark small"><Sparkles size={19}/></div><div><b>Electronic Flyer</b><small>STUDIO</small></div><button className="close-menu" onClick={()=>setMobileMenu(false)}><X/></button></div>
        <div className="nav-label">WORKSPACE</div>
        {nav.map(([key, label, Icon]) => <button key={key} className={`nav-item ${section===key?"selected":""}`} onClick={()=>{setSection(key);setMobileMenu(false)}}><Icon size={18}/>{label}</button>)}
        <div className="sidebar-bottom"><div className="user-chip"><div className="avatar">{(session.user.email||"U")[0].toUpperCase()}</div><div><b>{session.user.user_metadata?.full_name || "My account"}</b><small>{session.user.email}</small></div></div><button className="nav-item" onClick={signOut}><LogOut size={18}/> Sign out</button></div>
      </aside>
      {mobileMenu && <div className="scrim" onClick={()=>setMobileMenu(false)} />}
      <main className="main">
        <header className="topbar"><button className="menu-button" onClick={()=>setMobileMenu(true)}><Menu/></button><div><span className="eyebrow">ELECTRONIC FLYER STUDIO</span><h2>{nav.find(n=>n[0]===section)?.[1]}</h2></div><button className="icon-button" onClick={loadWorkspace} title="Refresh"><RefreshCw size={18}/></button></header>
        {message && <div className="notice global-notice">{message}<button onClick={()=>setMessage("")}>×</button></div>}
        {section==="dashboard" && <section>
          <div className="welcome"><div><p className="eyebrow light">WELCOME TO YOUR WORKSPACE</p><h1>Make your next idea<br/>impossible to ignore.</h1><p>Keep your designs and campaigns organised in one place.</p><button className="white-button" onClick={()=>setSection("flyers")}><Plus size={17}/> Create a flyer project</button></div><div className="welcome-art"><div className="poster poster-back">YOUR<br/>BRAND</div><div className="poster poster-front"><small>MAKE IT</small><strong>STAND<br/>OUT.</strong><span>DESIGN • PROMOTE • GROW</span></div></div></div>
          <div className="stats"><Stat label="Flyer projects" value={flyers.length}/><Stat label="Campaigns" value={campaigns.length}/><Stat label="Orders" value={orders.length}/></div>
          <div className="section-heading"><div><h3>Recent flyer projects</h3><p>Your latest saved designs.</p></div><button className="text-button" onClick={()=>setSection("flyers")}>View all</button></div>
          <FlyerList flyers={flyers.slice(0,3)} onDelete={deleteFlyer}/>
        </section>}
        {section==="flyers" && <section>
          <div className="section-heading"><div><h3>My flyer projects</h3><p>Save your design brief and upload artwork.</p></div></div>
          <div className="content-grid">
            <form className="panel form" onSubmit={saveFlyer}><h3><ImagePlus size={19}/> New flyer project</h3><label>Project name<input value={title} onChange={e=>setTitle(e.target.value)} placeholder="e.g. Weekend special promotion" required/></label><label className="upload-box"><Upload size={22}/><b>{file ? file.name : "Upload an image or logo"}</b><span>PNG, JPG or WebP</span><input type="file" accept="image/png,image/jpeg,image/webp" onChange={e=>setFile(e.target.files?.[0]||null)}/></label><button className="primary" disabled={busy}><Plus size={17}/> {busy?"Saving...":"Save flyer project"}</button></form>
            <div className="panel tips"><Sparkles size={22}/><h3>Design studio</h3><p>This first version saves your project name and uploaded artwork securely. Template editing and downloadable flyer designs will be added in the next build stage.</p></div>
          </div>
          <FlyerList flyers={flyers} onDelete={deleteFlyer}/>
        </section>}
        {section==="campaigns" && <section><div className="section-heading"><div><h3>Marketing campaigns</h3><p>Organise promotions for your customers.</p></div></div><form className="panel form narrow" onSubmit={addCampaign}><label>Campaign name<input value={campaignName} onChange={e=>setCampaignName(e.target.value)} placeholder="e.g. December promotion" required/></label><label>Platform<select value={platform} onChange={e=>setPlatform(e.target.value)}><option>Facebook</option><option>Instagram</option><option>TikTok</option><option>WhatsApp</option><option>Multiple platforms</option></select></label><button className="primary" disabled={busy}><Plus size={17}/> Save campaign</button></form><div className="panel list-panel">{campaigns.length ? campaigns.map(c=><div className="list-row" key={c.id}><div className="list-icon"><Megaphone/></div><div><b>{c.campaign_name}</b><small>{c.platform} · {c.status}</small></div></div>) : <Empty text="No campaigns yet. Create your first campaign above."/>}</div></section>}
        {section==="orders" && <section><div className="section-heading"><div><h3>My orders</h3><p>View service requests and their progress.</p></div></div><div className="panel list-panel">{orders.length ? orders.map(o=><div className="list-row" key={o.id}><div className="list-icon"><ShoppingBag/></div><div><b>{o.service_name}</b><small>{o.status} · {o.amount ?? "Amount pending"}</small></div></div>) : <Empty text="Your orders will appear here when they are added by the studio."/>}</div></section>}
        <footer>Electronic Flyer Studio <span>·</span> Your ideas, professionally promoted.</footer>
      </main>
    </div>
  );
}

function SetupScreen(){return <div className="auth-shell"><div className="auth-card"><div className="brand-mark"><Sparkles/></div><h1>Connect your <span>Supabase</span></h1><p className="muted">The app needs your project URL and publishable key.</p><p className="notice">Create a file named <b>.env</b> in the project folder. Copy the two lines from <b>.env.example</b> and replace the placeholders with your Supabase Project URL and Publishable key. Never use the service_role or secret key in this app.</p></div></div>}
function Stat({label,value}){return <div className="stat"><span>{label}</span><strong>{value}</strong></div>}
function Empty({text}){return <div className="empty">{text}</div>}
function FlyerList({flyers,onDelete}){return <div className="flyer-grid">{flyers.length ? flyers.map(f=><article className="flyer-card" key={f.id}><div className="flyer-preview"><ImagePlus size={27}/><span>FLYER PROJECT</span></div><div className="flyer-info"><div><b>{f.title}</b><small>{new Date(f.created_at).toLocaleDateString()}</small></div><button className="delete-button" onClick={()=>onDelete(f.id)} title="Delete"><Trash2 size={17}/></button></div></article>) : <div className="panel empty">No flyer projects saved yet. Start by creating your first project.</div>}</div>}
