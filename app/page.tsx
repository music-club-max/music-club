"use client";

import { useEffect, useState } from "react";
import { AudioLines, Compass, Users, FolderKanban, Youtube, LogIn, LogOut, Plus, Search, Music2, Sparkles } from "lucide-react";
import { supabase, supabaseConfigured } from "@/lib/supabase";

type Profile = { id: string; full_name: string; username: string | null; role: string; bio: string | null };
type Project = { id: string; title: string; project_type: string; description: string; skills: string[]; budget: string; created_at: string };

const demoCreators = [
  { name: "Aarav Mehta", role: "Music Producer", city: "Mumbai", tag: "Producer", initials: "AM" },
  { name: "Riya Sen", role: "Lyric Video Editor", city: "Kolkata", tag: "Editor", initials: "RS" },
  { name: "Kunal Beats", role: "DJ & Artist", city: "Delhi", tag: "DJ", initials: "KB" },
  { name: "Mira Kapoor", role: "Independent Singer", city: "Pune", tag: "Artist", initials: "MK" },
];

export default function HomePage() {
  const [user, setUser] = useState<{id:string; email?:string} | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [projects, setProjects] = useState<Project[]>([]);
  const [tab, setTab] = useState("Home");
  const [authMode, setAuthMode] = useState<"login"|"signup"|null>(null);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [skills, setSkills] = useState("");
  const [notice, setNotice] = useState("");
  const [search, setSearch] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!supabase) return;
    supabase.auth.getSession().then(({data}) => {
      const u = data.session?.user;
      if (u) setUser({id:u.id,email:u.email});
    });
    const {data:{subscription}} = supabase.auth.onAuthStateChange((_event, session) => {
      const u = session?.user;
      setUser(u ? {id:u.id,email:u.email} : null);
    });
    return () => subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (!supabase || !user) { setProfile(null); return; }
    supabase.from("profiles").select("id,full_name,username,role,bio").eq("id",user.id).maybeSingle()
      .then(({data}) => setProfile(data as Profile | null));
  }, [user]);

  useEffect(() => {
    if (!supabase) return;
    supabase.from("projects").select("id,title,project_type,description,skills,budget,created_at")
      .order("created_at",{ascending:false}).limit(20)
      .then(({data}) => { if (data) setProjects(data as Project[]); });
  }, []);

  async function authenticate(e: React.FormEvent) {
    e.preventDefault();
    if (!supabase) { setNotice("Supabase environment is not configured yet."); return; }
    setBusy(true);
    const result = authMode === "signup"
      ? await supabase.auth.signUp({email,password,options:{data:{full_name:name}}})
      : await supabase.auth.signInWithPassword({email,password});
    setBusy(false);
    if (result.error) setNotice(result.error.message);
    else { setAuthMode(null); setNotice(authMode === "signup" ? "Account created. Check your email to confirm if required." : "Welcome back!"); }
  }

  async function signOut() {
    await supabase?.auth.signOut();
    setNotice("Signed out.");
  }

  async function publishProject(e: React.FormEvent) {
    e.preventDefault();
    if (!supabase || !user) { setNotice("Log in first to publish a project."); setAuthMode("login"); return; }
    const {data,error} = await supabase.from("projects").insert({
      owner_id:user.id,title,project_type:"Collaboration",description,
      skills:skills.split(",").map(s=>s.trim()).filter(Boolean),budget:"Open to discuss"
    }).select("id,title,project_type,description,skills,budget,created_at").single();
    if (error) { setNotice(error.message); return; }
    setProjects(prev => [data as Project,...prev]);
    setTitle(""); setDescription(""); setSkills(""); setNotice("Your project is live!");
  }

  const nav = [
    ["Home",Compass],["Creators",Users],["Projects",FolderKanban],["Channels",Youtube]
  ] as const;

  return <main className="site-shell">
    <header className="topbar">
      <a className="brand" href="#"><span className="brand-icon"><AudioLines/></span><span>MUSIC<span className="purple">CLUB</span><small>CREATOR NETWORK</small></span></a>
      <nav>{nav.map(([label,Icon])=><button key={label} className={tab===label?"nav-active":""} onClick={()=>setTab(label)}><Icon size={16}/>{label}</button>)}</nav>
      <div className="top-actions">{user ? <><span className="user-chip">{profile?.full_name || user.email}</span><button className="icon-btn" onClick={signOut} aria-label="Sign out"><LogOut size={17}/></button></> : <button className="button button-ghost" onClick={()=>setAuthMode("login")}><LogIn size={16}/> Log in</button>}<button className="button button-main" onClick={()=>setAuthMode("signup")}>Join free <Plus size={16}/></button></div>
    </header>

    <section className="hero">
      <div className="hero-copy"><div className="pill"><Sparkles size={14}/> YOUR CREATIVE COMMUNITY</div><h1>Make music.<br/><span>Find your people.</span></h1><p>A home for independent artists, producers, DJs, editors and creators to connect, collaborate and grow together.</p><div className="hero-actions"><button className="button button-main button-large" onClick={()=>setAuthMode("signup")}>Join Music Club <span>↗</span></button><button className="button button-ghost button-large" onClick={()=>setTab("Creators")}>Explore creators</button></div><div className="hero-note"><span className="live-dot"/> Built for creators at every stage</div></div>
      <div className="hero-art"><div className="orbit orbit-one"/><div className="orbit orbit-two"/><div className="music-disc"><AudioLines size={72}/></div><div className="float-card card-top"><Music2/> <span>CREATE<br/><b>TOGETHER</b></span></div><div className="float-card card-bottom"><Users/><span>Find your<br/><b>next collab</b></span></div></div>
    </section>

    <section className="content">
      <div className="section-head"><div><span className="eyebrow">THE NETWORK</span><h2>{tab==="Home"?"One place. Endless possibilities.":tab}</h2><p>Meet the people behind the music and the ideas worth making.</p></div><div className="searchbox"><Search size={17}/><input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search creators and projects"/></div></div>

      {(tab==="Home" || tab==="Creators") && <><div className="subhead"><h3>Creators to know</h3><button className="text-button" onClick={()=>setTab("Creators")}>Explore all ↗</button></div><div className="creator-grid">{demoCreators.filter(c=>(c.name+" "+c.role+" "+c.tag).toLowerCase().includes(search.toLowerCase())).map((c,i)=><article className="creator-card" key={c.name}><div className={"avatar avatar-"+i}>{c.initials}</div><span className="creator-tag">{c.tag}</span><h3>{c.name}</h3><p>{c.role}</p><small>{c.city}, India</small><button className="button button-outline" onClick={()=>user?setNotice("Creator messaging will be enabled in the next release."):setAuthMode("signup")}>Connect <span>↗</span></button></article>)}</div></>}

      {(tab==="Home" || tab==="Projects") && <><div className="subhead project-head"><div><span className="eyebrow">MAKE SOMETHING GREAT</span><h3>Collaboration board</h3></div><button className="button button-main" onClick={()=>user?document.getElementById("project-form")?.scrollIntoView({behavior:"smooth"}):setAuthMode("login")}><Plus size={16}/> Post a project</button></div><div className="project-grid">{projects.filter(p=>(p.title+" "+p.description).toLowerCase().includes(search.toLowerCase())).map(p=><article className="project-card" key={p.id}><span className="creator-tag">{p.project_type}</span><h3>{p.title}</h3><p>{p.description}</p><div className="skill-row">{(p.skills||[]).map(s=><span key={s}>{s}</span>)}</div><div className="project-foot"><small>{p.budget || "Open to discuss"}</small><button className="text-button" onClick={()=>user?setNotice("Collaboration requests are coming soon."):setAuthMode("login")}>I'm interested ↗</button></div></article>)}</div>
      <form id="project-form" className="project-form" onSubmit={publishProject}><div><span className="eyebrow">HAVE AN IDEA?</span><h3>Put your next project out there.</h3><p>Find a vocalist, producer, editor or creative partner.</p></div><div className="form-fields"><input required value={title} onChange={e=>setTitle(e.target.value)} placeholder="Project title"/><input required value={description} onChange={e=>setDescription(e.target.value)} placeholder="What are you making?"/><input value={skills} onChange={e=>setSkills(e.target.value)} placeholder="Skills needed (comma separated)"/><button className="button button-main" type="submit">Publish project <Plus size={16}/></button></div></form></>}

      {tab==="Channels" && <div className="empty-panel"><Youtube size={34}/><h3>Channel directory is coming soon.</h3><p>Discover music channels and share your own in the next release.</p></div>}
    </section>

    <footer><a className="brand" href="#"><span className="brand-icon"><AudioLines/></span><span>MUSIC<span className="purple">CLUB</span><small>CREATOR NETWORK</small></span></a><p>Grow Together, Create Together. © 2026 Music Club</p><span>Made for the independent creative community.</span></footer>

    {authMode && <div className="modal-backdrop" onClick={()=>setAuthMode(null)}><div className="modal" onClick={e=>e.stopPropagation()}><button className="close" onClick={()=>setAuthMode(null)}>×</button><span className="eyebrow">{authMode==="signup"?"JOIN THE NETWORK":"WELCOME BACK"}</span><h2>{authMode==="signup"?"Your people are here.":"Good to have you back."}</h2><p>Free to join. Powered by Supabase authentication.</p><form onSubmit={authenticate}>{authMode==="signup" && <input required value={name} onChange={e=>setName(e.target.value)} placeholder="Your creator name"/>}<input required type="email" value={email} onChange={e=>setEmail(e.target.value)} placeholder="Email address"/><input required minLength={6} type="password" value={password} onChange={e=>setPassword(e.target.value)} placeholder="Password (6+ characters)"/><button className="button button-main full" disabled={busy}>{busy?"Please wait…":authMode==="signup"?"Create free account":"Log in"}</button></form><p className="switcher">{authMode==="signup"?"Already a member?":"New here?"} <button onClick={()=>setAuthMode(authMode==="signup"?"login":"signup")}>{authMode==="signup"?"Log in":"Create account"}</button></p></div></div>}
    {notice && <button className="notice" onClick={()=>setNotice("")}>{notice}　×</button>}
  </main>;
}
