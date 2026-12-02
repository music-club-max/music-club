"use client";
import {useEffect,useState} from "react";
import {supabase} from "@/lib/supabase";
import {AudioLines,ShieldCheck,Users,Youtube,Flag,FolderKanban,MessageCircle,LogOut,Check,X,RefreshCw} from "lucide-react";

type Row=Record<string,any>;
export default function AdminPage(){
 const [user,setUser]=useState<Row|null>(null);const [isAdmin,setIsAdmin]=useState(false);const [loading,setLoading]=useState(true);const [notice,setNotice]=useState("");
 const [channels,setChannels]=useState<Row[]>([]);const [reports,setReports]=useState<Row[]>([]);const [posts,setPosts]=useState<Row[]>([]);const [projects,setProjects]=useState<Row[]>([]);const [profiles,setProfiles]=useState<Row[]>([]);
 const [tab,setTab]=useState("Overview");
 async function load(uid?:string){
  if(!supabase){setLoading(false);return;}
  const {data:{session}}=await supabase.auth.getSession();const active=uid||session?.user?.id;
  if(!active){setUser(null);setIsAdmin(false);setLoading(false);return;}
  setUser(session?.user||{id:active});
  const {data:me}=await supabase.from("profiles").select("is_admin").eq("id",active).maybeSingle();
  const allowed=me?.is_admin===true;setIsAdmin(allowed);
  if(allowed){
   const [c,r,p,pr,u]=await Promise.all([
    supabase.from("channels").select("*,profiles!channels_owner_id_fkey(full_name)").order("created_at",{ascending:false}).limit(100),
    supabase.from("reports").select("*").order("created_at",{ascending:false}).limit(100),
    supabase.from("posts").select("*,profiles!posts_author_id_fkey(full_name)").order("created_at",{ascending:false}).limit(100),
    supabase.from("projects").select("*").order("created_at",{ascending:false}).limit(100),
    supabase.from("profiles").select("id,full_name,username,role,created_at").order("created_at",{ascending:false}).limit(100)
   ]);
   if(c.data)setChannels(c.data);if(r.data)setReports(r.data);if(p.data)setPosts(p.data);if(pr.data)setProjects(pr.data);if(u.data)setProfiles(u.data);
   const errors=[c.error,r.error,p.error,pr.error,u.error].filter(Boolean);if(errors.length)setNotice(errors[0]?.message||"Some moderation data could not be loaded.");
  }
  setLoading(false);
 }
 useEffect(()=>{if(!supabase){setLoading(false);return;}supabase.auth.getSession().then(({data})=>void load(data.session?.user?.id));const {data:{subscription}}=supabase.auth.onAuthStateChange((_e,s)=>void load(s?.user?.id));return()=>subscription.unsubscribe();},[]);
 async function updateChannel(id:string,status:string){if(!supabase)return;const {error}=await supabase.from("channels").update({status}).eq("id",id);if(error)setNotice(error.message);else{setChannels(v=>v.map(x=>x.id===id?{...x,status}:x));setNotice("Channel "+status+".");}}
 async function updateReport(id:string,status:string){if(!supabase)return;const {error}=await supabase.from("reports").update({status}).eq("id",id);if(error)setNotice(error.message);else{setReports(v=>v.map(x=>x.id===id?{...x,status}:x));setNotice("Report updated.");}}
 async function removePost(id:string){if(!supabase||!window.confirm("Delete this community post?"))return;const {error}=await supabase.from("posts").delete().eq("id",id);if(error)setNotice(error.message);else{setPosts(v=>v.filter(x=>x.id!==id));setNotice("Post removed.");}}
 async function removeProject(id:string){if(!supabase||!window.confirm("Close and remove this project?"))return;const {error}=await supabase.from("projects").delete().eq("id",id);if(error)setNotice(error.message);else{setProjects(v=>v.filter(x=>x.id!==id));setNotice("Project removed.");}}
 async function signOut(){await supabase?.auth.signOut();location.href="/";}
 const nav=["Overview","Channel submissions","Reports","Community posts","Projects","Members"];
 return <main className="site-shell admin-shell">
  <header className="topbar"><a className="brand" href="/"><span className="brand-icon"><AudioLines/></span><span>MUSIC<span className="purple">CLUB</span><small>ADMIN CONSOLE</small></span></a><div className="top-actions"><a className="button button-ghost" href="/">View website ↗</a>{user&&<button className="icon-btn" onClick={signOut} title="Sign out"><LogOut size={17}/></button>}</div></header>
  {loading?<div className="empty-panel"><RefreshCw/><h3>Checking admin access…</h3></div>:!user?<div className="empty-panel admin-denied"><ShieldCheck size={36}/><h2>Admin sign in required</h2><p>Sign in with the account that has been granted admin access.</p><a className="button button-main" href="/">Go to login ↗</a></div>:!isAdmin?<div className="empty-panel admin-denied"><ShieldCheck size={36}/><h2>Access restricted</h2><p>This account does not have admin privileges. Ask the site owner to grant admin access in Supabase.</p><a className="button button-ghost" href="/">Back to Music Club</a></div>:<>
   <section className="admin-hero"><div><span className="eyebrow">SITE MANAGEMENT</span><h1>Admin dashboard</h1><p>Review submissions, keep the community safe and manage creator content.</p></div><span className="admin-secure"><ShieldCheck size={16}/> Verified admin session</span></section>
   <div className="admin-nav">{nav.map(n=><button key={n} className={tab===n?"filter-active":""} onClick={()=>setTab(n)}>{n}</button>)}</div>
   {tab==="Overview"&&<><div className="stats-grid">{[[Users,"Members",profiles.length],[Youtube,"Pending channels",channels.filter(x=>x.status==="pending").length],[Flag,"Open reports",reports.filter(x=>x.status==="open"||x.status==="reviewing").length],[FolderKanban,"Open projects",projects.filter(x=>x.status==="open").length]].map(([I,l,n]:any)=><div className="stat-card" key={l}><I size={21}/><b>{n}</b><span>{l}</span></div>)}</div><div className="admin-two-col"><section className="admin-panel"><h3>Latest channel submissions</h3>{channels.slice(0,5).map(c=><div className="admin-row" key={c.id}><div><b>{c.channel_name}</b><small>{c.category} · {c.profiles?.full_name||"Creator"}</small></div><span className={"status "+c.status}>{c.status}</span></div>)}</section><section className="admin-panel"><h3>Latest reports</h3>{reports.slice(0,5).map(r=><div className="admin-row" key={r.id}><div><b>{r.target_type}</b><small>{r.reason}</small></div><span className={"status "+r.status}>{r.status}</span></div>)}</section></div></>}
   {tab==="Channel submissions"&&<section className="admin-panel"><h2>Channel submissions</h2><p>Approve channels before they appear in the public directory.</p>{channels.map(c=><div className="moderation-card" key={c.id}><div><span className={"status "+c.status}>{c.status}</span><h3>{c.channel_name}</h3><p>{c.category} · {c.profiles?.full_name||"Creator"}</p><p>{c.description}</p><a href={c.channel_url} target="_blank" rel="noreferrer">Open YouTube channel ↗</a></div><div className="moderation-actions"><button className="button button-main" onClick={()=>updateChannel(c.id,"approved")}><Check size={15}/> Approve</button><button className="button button-ghost" onClick={()=>updateChannel(c.id,"rejected")}><X size={15}/> Reject</button></div></div>)}</section>}
   {tab==="Reports"&&<section className="admin-panel"><h2>Community reports</h2><p>Review reports submitted by members.</p>{reports.map(r=><div className="moderation-card" key={r.id}><div><span className={"status "+r.status}>{r.status}</span><h3>{r.target_type} report</h3><p>{r.reason}</p><small>Target ID: {r.target_id} · {new Date(r.created_at).toLocaleString()}</small></div><div className="moderation-actions"><button className="button button-main" onClick={()=>updateReport(r.id,"resolved")}><Check size={15}/> Resolve</button><button className="button button-ghost" onClick={()=>updateReport(r.id,"dismissed")}>Dismiss</button></div></div>)}</section>}
   {tab==="Community posts"&&<section className="admin-panel"><h2>Community moderation</h2>{posts.map(p=><div className="moderation-card" key={p.id}><div><h3>{p.profiles?.full_name||"Creator"} <small>· {new Date(p.created_at).toLocaleDateString()}</small></h3><p>{p.body}</p><small>Post ID: {p.id}</small></div><button className="button button-danger" onClick={()=>removePost(p.id)}>Remove post</button></div>)}</section>}
   {tab==="Projects"&&<section className="admin-panel"><h2>Project moderation</h2>{projects.map(p=><div className="moderation-card" key={p.id}><div><h3>{p.title}</h3><p>{p.description}</p><small>{p.project_type} · {p.status} · {p.id}</small></div><button className="button button-danger" onClick={()=>removeProject(p.id)}>Remove project</button></div>)}</section>}
   {tab==="Members"&&<section className="admin-panel"><h2>Members</h2><p>Member directory (admin-only view). Admin promotion is intentionally controlled from the database.</p>{profiles.map(p=><div className="admin-row" key={p.id}><div><b>{p.full_name}</b><small>@{p.username||"no username"} · {p.role||"Creator"}</small></div><small>{new Date(p.created_at).toLocaleDateString()}</small></div>)}</section>}
  </>}
  <footer><a className="brand" href="/"><span className="brand-icon"><AudioLines/></span><span>MUSIC<span className="purple">CLUB</span><small>ADMIN CONSOLE</small></span></a><p>Secure moderation tools for Music Club.</p></footer>
  {notice&&<button className="notice" onClick={()=>setNotice("")}>{notice}　×</button>}
 </main>;
}
