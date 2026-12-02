"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { AudioLines, Compass, Users, FolderKanban, Youtube, LogIn, LogOut, Plus, Search, Music2, Sparkles, Heart, MessageCircle, Bell, UserRound, ShieldCheck, Send, Radio, UserPlus, Check, X, ExternalLink, Flag, Menu } from "lucide-react";
import { supabase } from "@/lib/supabase";

type Row = Record<string, any>;
type Profile = { id:string; full_name:string; username:string|null; role:string|null; bio:string|null; avatar_url:string|null; is_admin?:boolean };
const roles = ["Singer / Vocalist","Music Producer","YouTuber","Lyric Video Editor","DJ","Independent Artist","Composer","Mixing Engineer","Songwriter","Other"];
const channelCategories = ["Music","Cover Songs","Beats & Instrumentals","DJ / Remix","Lyric Videos","Music Production","Music Education","Artist Channel","Other"];

export default function HomePage() {
  const [user,setUser] = useState<Row|null>(null);
  const [profile,setProfile] = useState<Profile|null>(null);
  const [tab,setTab] = useState("Home");
  const [authMode,setAuthMode] = useState<"login"|"signup"|null>(null);
  const [email,setEmail] = useState(""); const [password,setPassword] = useState(""); const [name,setName] = useState("");
  const [notice,setNotice] = useState(""); const [busy,setBusy] = useState(false); const [search,setSearch] = useState("");
  const [creators,setCreators] = useState<Profile[]>([]); const [projects,setProjects] = useState<Row[]>([]);
  const [channels,setChannels] = useState<Row[]>([]); const [posts,setPosts] = useState<Row[]>([]);
  const [notifications,setNotifications] = useState<Row[]>([]); const [collabRequests,setCollabRequests] = useState<Row[]>([]); const [follows,setFollows] = useState<string[]>([]);
  const [liked,setLiked] = useState<string[]>([]); const [comments,setComments] = useState<Row[]>([]);
  const [projectTitle,setProjectTitle] = useState(""); const [projectDesc,setProjectDesc] = useState(""); const [projectType,setProjectType] = useState("Collaboration"); const [projectSkills,setProjectSkills] = useState("");
  const [channelName,setChannelName] = useState(""); const [channelUrl,setChannelUrl] = useState(""); const [channelCategory,setChannelCategory] = useState(channelCategories[0]); const [channelDesc,setChannelDesc] = useState("");
  const [postBody,setPostBody] = useState(""); const [commentDrafts,setCommentDrafts] = useState<Record<string,string>>({});
  const [profileName,setProfileName] = useState(""); const [profileUsername,setProfileUsername] = useState(""); const [profileRole,setProfileRole] = useState(roles[0]); const [profileBio,setProfileBio] = useState("");
  const [channelFilter,setChannelFilter] = useState("All");

  const loadData = useCallback(async (uid?:string) => {
    if (!supabase) return;
    const [p,c,pr,po] = await Promise.all([
      supabase.from("profiles").select("id,full_name,username,role,bio,avatar_url,is_admin").order("created_at",{ascending:false}).limit(100),
      supabase.from("channels").select("*").order("created_at",{ascending:false}).limit(100),
      supabase.from("projects").select("*").order("created_at",{ascending:false}).limit(100),
      supabase.from("posts").select("*, profiles!posts_author_id_fkey(full_name,username,role)").order("created_at",{ascending:false}).limit(60)
    ]);
    if (p.data) setCreators(p.data as Profile[]);
    if (c.data) setChannels(c.data);
    if (pr.data) setProjects(pr.data);
    if (po.data) setPosts(po.data);
    if (uid) {
      const [f,l,n,cm,cr] = await Promise.all([
        supabase.from("follows").select("followed_id").eq("follower_id",uid),
        supabase.from("post_likes").select("post_id").eq("user_id",uid),
        supabase.from("notifications").select("*").eq("user_id",uid).order("created_at",{ascending:false}).limit(40),
        supabase.from("comments").select("*, profiles!comments_author_id_fkey(full_name)").order("created_at",{ascending:true}).limit(150),
        supabase.from("collaboration_requests").select("*, profiles!collaboration_requests_sender_id_fkey(full_name,role)").eq("recipient_id",uid).order("created_at",{ascending:false}).limit(40)
      ]);
      if (f.data) setFollows(f.data.map((x:Row)=>x.followed_id));
      if (l.data) setLiked(l.data.map((x:Row)=>x.post_id));
      if (n.data) setNotifications(n.data);
      if (cm.data) setComments(cm.data);
      if (cr.data) setCollabRequests(cr.data);
      const {data:me}=await supabase.from("profiles").select("id,full_name,username,role,bio,avatar_url,is_admin").eq("id",uid).maybeSingle();
      if (me) { setProfile(me as Profile); setProfileName(me.full_name||""); setProfileUsername(me.username||""); setProfileRole(me.role||roles[0]); setProfileBio(me.bio||""); }
    } else { setProfile(null); setFollows([]); setLiked([]); setNotifications([]); setCollabRequests([]); }
  },[]);

  useEffect(() => {
    if (!supabase) return;
    supabase.auth.getSession().then(({data}) => { const u=data.session?.user; setUser(u||null); if (u) void loadData(u.id); else void loadData(); });
    const {data:{subscription}}=supabase.auth.onAuthStateChange((_event,session)=>{ const u=session?.user||null; setUser(u); if (u) void loadData(u.id); else void loadData(); });
    return ()=>subscription.unsubscribe();
  },[loadData]);

  const myProfile = useMemo(()=>creators.find(c=>c.id===user?.id)||profile,[creators,profile,user]);
  const filteredCreators = creators.filter(c=>c.id!==user?.id && ((c.full_name||"")+" "+(c.username||"")+" "+(c.role||"")+" "+(c.bio||"")).toLowerCase().includes(search.toLowerCase()));
  const visibleChannels = channels.filter(c=>c.status==="approved" && (channelFilter==="All"||c.category===channelFilter) && (c.channel_name+" "+c.category+" "+(c.description||"")).toLowerCase().includes(search.toLowerCase()));
  const visibleProjects = projects.filter(p=>p.status!=="closed" && (p.title+" "+p.description+" "+(p.skills||[]).join(" ")).toLowerCase().includes(search.toLowerCase()));

  async function authenticate(e:React.FormEvent) {
    e.preventDefault(); if(!supabase){setNotice("Supabase configuration missing.");return;} setBusy(true);
    const result=authMode==="signup"
      ? await supabase.auth.signUp({email,password,options:{data:{full_name:name}}})
      : await supabase.auth.signInWithPassword({email,password});
    setBusy(false);
    if(result.error) setNotice(result.error.message);
    else { setAuthMode(null); setNotice(authMode==="signup"?"Account created. Verify your email if confirmation is enabled.":"Welcome back!"); if(result.data.user) await loadData(result.data.user!.id); }
  }
  async function signOut(){await supabase?.auth.signOut();setTab("Home");setNotice("You are signed out.");}
  function requireLogin(){if(!user){setAuthMode("login");setNotice("Please log in to use this feature.");return false;}return true;}
  async function notify(userId:string,kind:string,message:string,entityId?:string){
    if(!supabase||!user||userId===user!.id)return;
    await supabase.from("notifications").insert({user_id:userId,actor_id:user!.id,kind,message,entity_id:entityId||null});
  }
  async function follow(id:string){
    if(!requireLogin()||!supabase)return;
    if(follows.includes(id)){const {error}=await supabase.from("follows").delete().eq("follower_id",user!.id).eq("followed_id",id);if(error)setNotice(error.message);else setFollows(v=>v.filter(x=>x!==id));}
    else {const {error}=await supabase.from("follows").insert({follower_id:user!.id,followed_id:id});if(error)setNotice(error.message);else{setFollows(v=>[...v,id]);await notify(id,"follow","started following you");}}
  }
  async function publishProject(e:React.FormEvent){
    e.preventDefault();if(!requireLogin()||!supabase)return;
    const {data,error}=await supabase.from("projects").insert({owner_id:user!.id,title:projectTitle,project_type:projectType,description:projectDesc,skills:projectSkills.split(",").map(s=>s.trim()).filter(Boolean),budget:"Free collaboration",status:"open"}).select("*").single();
    if(error)setNotice(error.message);else{setProjects(v=>[data,...v]);setProjectTitle("");setProjectDesc("");setProjectSkills("");setNotice("Project published successfully.");}
  }
  async function requestCollab(project:Row){
    if(!requireLogin()||!supabase)return;
    if(project.owner_id===user!.id){setNotice("This is your own project.");return;}
    const {error}=await supabase.from("collaboration_requests").insert({sender_id:user!.id,recipient_id:project.owner_id,project_id:project.id,message:"Hi! I'd love to collaborate on your project.",status:"pending"});
    if(error)setNotice(error.code==="23505"?"A request may already exist.":error.message);else{await notify(project.owner_id,"collaboration","sent you a collaboration request",project.id);setNotice("Collaboration request sent!");}
  }
  async function respondCollab(id:string,status:"accepted"|"declined"){
    if(!requireLogin()||!supabase)return;
    const request=collabRequests.find(r=>r.id===id);
    const {error}=await supabase.from("collaboration_requests").update({status}).eq("id",id);
    if(error)setNotice(error.message);else{setCollabRequests(v=>v.map(r=>r.id===id?{...r,status}:r));if(request)await notify(request.sender_id,"collaboration",""+status+" your collaboration request",request.project_id);setNotice("Collaboration request "+status+".");}
  }
  async function submitChannel(e:React.FormEvent){
    e.preventDefault();if(!requireLogin()||!supabase)return;
    const {data,error}=await supabase.from("channels").insert({owner_id:user!.id,channel_name:channelName,channel_url:channelUrl,category:channelCategory,description:channelDesc,status:"pending"}).select("*").single();
    if(error)setNotice(error.message);else{setChannels(v=>[data,...v]);setChannelName("");setChannelUrl("");setChannelDesc("");setNotice("Channel submitted for admin review. It appears in the directory after approval.");}
  }
  async function publishPost(e:React.FormEvent){
    e.preventDefault();if(!requireLogin()||!supabase)return;
    const {data,error}=await supabase.from("posts").insert({author_id:user!.id,body:postBody}).select("*, profiles!posts_author_id_fkey(full_name,username,role)").single();
    if(error)setNotice(error.message);else{setPosts(v=>[data,...v]);setPostBody("");setNotice("Your community post is live.");}
  }
  async function toggleLike(post:Row){
    if(!requireLogin()||!supabase)return;
    if(liked.includes(post.id)){const {error}=await supabase.from("post_likes").delete().eq("post_id",post.id).eq("user_id",user!.id);if(!error)setLiked(v=>v.filter(x=>x!==post.id));else setNotice(error.message);}
    else{const {error}=await supabase.from("post_likes").insert({post_id:post.id,user_id:user!.id});if(!error)setLiked(v=>[...v,post.id]);else setNotice(error.message);}
  }
  async function addComment(post:Row){
    if(!requireLogin()||!supabase)return;const body=(commentDrafts[post.id]||"").trim();if(!body)return;
    const {data,error}=await supabase.from("comments").insert({post_id:post.id,author_id:user!.id,body}).select("*, profiles!comments_author_id_fkey(full_name)").single();
    if(error)setNotice(error.message);else{setComments(v=>[...v,data]);setCommentDrafts(v=>({...v,[post.id]:""}));if(post.author_id!==user!.id)await notify(post.author_id,"comment","commented on your post",post.id);}
  }
  async function reportItem(type:string,id:string){
    if(!requireLogin()||!supabase)return;const reason=window.prompt("Why are you reporting this content?");if(!reason)return;
    const {error}=await supabase.from("reports").insert({reporter_id:user!.id,target_type:type,target_id:id,reason,status:"open"});setNotice(error?error.message:"Report submitted to moderators.");
  }
  async function saveProfile(e:React.FormEvent){
    e.preventDefault();if(!requireLogin()||!supabase)return;
    const {error}=await supabase.from("profiles").update({full_name:profileName,username:profileUsername||null,role:profileRole,bio:profileBio}).eq("id",user!.id);
    if(error)setNotice(error.message);else{await loadData(user!.id);setNotice("Profile updated.");}
  }
  async function markRead(id:string){if(!supabase)return;await supabase.from("notifications").update({read_at:new Date().toISOString()}).eq("id",id);setNotifications(v=>v.map(n=>n.id===id?{...n,read_at:new Date().toISOString()}:n));}

  const nav=[["Home",Compass],["Explore Creators",Users],["Promote YouTube Channel",Youtube],["Channel Directory",Radio],["Project Collaboration",FolderKanban],["Find Collaborators",UserPlus],["Community",MessageCircle],["User Profile",UserRound],["Notifications",Bell]] as const;
  function go(t:string){setTab(t);setSearch("");}
  function heading(title:string,sub:string){return <div className="section-head"><div><span className="eyebrow">MUSIC CLUB NETWORK</span><h2>{title}</h2><p>{sub}</p></div><div className="searchbox"><Search size={17}/><input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search this section..."/></div></div>;}

  return <main className="site-shell">
    <header className="topbar">
      <a className="brand" href="#" onClick={()=>go("Home")}><span className="brand-icon"><AudioLines/></span><span>MUSIC<span className="purple">CLUB</span><small>GROW TOGETHER, CREATE TOGETHER</small></span></a>
      <nav className="desktop-nav">{nav.map(([label,Icon])=><button key={label} className={tab===label?"nav-active":""} onClick={()=>go(label)}><Icon size={15}/>{label}</button>)}</nav>
      <div className="top-actions">{user?<><button className="icon-btn" title="Notifications" onClick={()=>go("Notifications")}><Bell size={18}/>{notifications.filter(n=>!n.read_at).length>0&&<i className="notif-dot"/>}</button><span className="user-chip">{profile?.full_name||user.email}</span><button className="icon-btn" onClick={signOut} title="Sign out"><LogOut size={17}/></button></>:<button className="button button-ghost" onClick={()=>setAuthMode("login")}><LogIn size={16}/> Log in</button>}<button className="button button-main" onClick={()=>user?go("User Profile"):setAuthMode("signup")}>{user?"User Profile":"Join free"} <Plus size={15}/></button></div>
    </header>
    <div className="mobile-nav">{nav.map(([label,Icon])=><button key={label} className={tab===label?"nav-active":""} onClick={()=>go(label)}><Icon size={16}/><span>{label}</span></button>)}</div>

    {tab==="Home"&&<><section className="hero"><div className="hero-copy"><div className="pill"><Sparkles size={14}/> YOUR CREATIVE COMMUNITY</div><h1>Grow Together.<br/><span>Create Together.</span></h1><p>A free creator network for musicians, YouTubers, lyric video editors, producers, DJs and independent artists. Find your people, share your work and make your next big idea happen.</p><div className="hero-actions"><button className="button button-main button-large" onClick={()=>setAuthMode("signup")}>Join Music Club <span>↗</span></button><button className="button button-ghost button-large" onClick={()=>go("Explore Creators")}>Explore creators</button></div><div className="hero-note"><span className="live-dot"/> 100% free core creator features</div></div><div className="hero-art"><div className="orbit orbit-one"/><div className="orbit orbit-two"/><div className="music-disc"><AudioLines size={72}/></div><div className="float-card card-top"><Music2/><span>CREATE<br/><b>TOGETHER</b></span></div><div className="float-card card-bottom"><Users/><span>Find your<br/><b>next collab</b></span></div></div></section>
      <section className="content"><div className="section-head"><div><span className="eyebrow">THE CREATOR NETWORK</span><h2>Everything you need to make moves.</h2><p>Discover creators, promote your channel and find collaborators—all in one place.</p></div></div><div className="feature-grid">{[["Explore creators","Find artists, producers, DJs and editors.",Users,"Explore Creators"],["Promote your channel","Submit your YouTube channel for discovery.",Youtube,"Promote YouTube Channel"],["Collaborate","Post ideas and connect with creative partners.",FolderKanban,"Project Collaboration"],["Community","Share updates, celebrate wins and get feedback.",MessageCircle,"Community"]].map(([t,d,I,k]:any)=><button className="feature-card" key={t} onClick={()=>go(k)}><I size={25}/><h3>{t}</h3><p>{d}</p><span>Explore ↗</span></button>)}</div><div className="subhead"><h3>Fresh collaboration opportunities</h3><button className="text-button" onClick={()=>go("Project Collaboration")}>View all ↗</button></div><div className="project-grid">{visibleProjects.slice(0,3).map(p=><ProjectCard key={p.id} project={p} onRequest={()=>requestCollab(p)} userId={user?.id}/>)}</div></section></>}

    {tab==="Explore Creators"&&<section className="content">{heading("Explore creators","Find your next creative partner across every part of music.")}<div className="creator-grid">{filteredCreators.map(c=><CreatorCard key={c.id} creator={c} followed={follows.includes(c.id)} onFollow={()=>follow(c.id)} onReport={()=>reportItem("profile",c.id)}/>)}</div>{filteredCreators.length===0&&<Empty title="No creators found yet" text="Try another search or invite your creative circle to join."/>}</section>}
    {tab==="Find Collaborators"&&<section className="content">{heading("Find collaborators","Search by creator name, specialty or bio. Follow people and start building together.")}<div className="creator-grid">{filteredCreators.map(c=><CreatorCard key={c.id} creator={c} followed={follows.includes(c.id)} onFollow={()=>follow(c.id)} onReport={()=>reportItem("profile",c.id)}/>)}</div></section>}
    {tab==="Promote YouTube Channel"&&<section className="content">{heading("Promote your YouTube channel","Submit your channel for free. Approved channels appear in the public directory.")}<form className="form-panel" onSubmit={submitChannel}><div><span className="eyebrow">CHANNEL SUBMISSION</span><h3>Put your channel in the spotlight.</h3><p>Submissions are reviewed by the Music Club moderation team before being listed.</p></div><div className="form-fields"><input required value={channelName} onChange={e=>setChannelName(e.target.value)} placeholder="Channel name"/><input required type="url" value={channelUrl} onChange={e=>setChannelUrl(e.target.value)} placeholder="https://youtube.com/@yourchannel"/><select value={channelCategory} onChange={e=>setChannelCategory(e.target.value)}>{channelCategories.map(x=><option key={x}>{x}</option>)}</select><textarea value={channelDesc} onChange={e=>setChannelDesc(e.target.value)} placeholder="Tell creators what your channel is about"/><button className="button button-main" type="submit">Submit channel <Send size={16}/></button></div></form><div className="subhead"><h3>Your channel submissions</h3></div><div className="project-grid">{channels.filter(c=>c.owner_id===user?.id).map(c=><article className="project-card" key={c.id}><span className="creator-tag">{c.status}</span><h3>{c.channel_name}</h3><p>{c.category}</p><a href={c.channel_url} target="_blank" rel="noreferrer">Open channel ↗</a></article>)}</div></section>}
    {tab==="Channel Directory"&&<section className="content">{heading("Channel directory","Discover independent music channels submitted by the community.")}<div className="filter-row"><button className={channelFilter==="All"?"filter-active":""} onClick={()=>setChannelFilter("All")}>All categories</button>{channelCategories.map(c=><button key={c} className={channelFilter===c?"filter-active":""} onClick={()=>setChannelFilter(c)}>{c}</button>)}</div><div className="project-grid">{visibleChannels.map(c=><article className="project-card channel-card" key={c.id}><span className="creator-tag">{c.category}</span><h3><Youtube size={18}/> {c.channel_name}</h3><p>{c.description||"Music creator channel on YouTube."}</p><a className="button button-outline" href={c.channel_url} target="_blank" rel="noreferrer">Visit YouTube channel <ExternalLink size={14}/></a></article>)}</div>{visibleChannels.length===0&&<Empty title="No approved channels yet" text="Be the first to submit your channel for review."/>}</section>}
    {tab==="Project Collaboration"&&<section className="content">{heading("Project collaboration","Post a project, find a team and send collaboration requests.")}{user&&<><div className="subhead"><h3>Collaboration requests to you</h3><span className="muted">{collabRequests.filter(r=>r.status==="pending").length} pending</span></div><div className="request-list">{collabRequests.map(r=><article className="request-card" key={r.id}><div><b>{r.profiles?.full_name||"A creator"} wants to collaborate</b><p>{r.message||"Sent you a collaboration request."}</p><small>{new Date(r.created_at).toLocaleDateString()} · {r.status}</small></div>{r.status==="pending"&&<div><button className="button button-main" onClick={()=>respondCollab(r.id,"accepted")}><Check size={14}/> Accept</button><button className="button button-ghost" onClick={()=>respondCollab(r.id,"declined")}><X size={14}/> Decline</button></div>}</article>)}</div></>}<form className="form-panel" onSubmit={publishProject}><div><span className="eyebrow">OPEN CALL</span><h3>What are you creating?</h3><p>All core collaboration tools are free. Set expectations clearly in your project description.</p></div><div className="form-fields"><input required value={projectTitle} onChange={e=>setProjectTitle(e.target.value)} placeholder="Project title"/><select value={projectType} onChange={e=>setProjectType(e.target.value)}>{["Collaboration","Music Production","Lyric Video","Remix","Vocal Feature","YouTube Project","Other"].map(x=><option key={x}>{x}</option>)}</select><textarea required value={projectDesc} onChange={e=>setProjectDesc(e.target.value)} placeholder="Describe your idea and the collaborators you need"/><input value={projectSkills} onChange={e=>setProjectSkills(e.target.value)} placeholder="Skills needed, comma separated"/><button className="button button-main" type="submit">Publish project <Plus size={16}/></button></div></form><div className="subhead"><h3>Open projects</h3><span className="muted">{visibleProjects.length} opportunities</span></div><div className="project-grid">{visibleProjects.map(p=><ProjectCard key={p.id} project={p} onRequest={()=>requestCollab(p)} userId={user?.id}/>)}</div></section>}
    {tab==="Community"&&<section className="content">{heading("Creator community","Share progress, ask for feedback and support other creators.")}<form className="post-composer" onSubmit={publishPost}><textarea required value={postBody} onChange={e=>setPostBody(e.target.value)} placeholder="What are you working on? Share an update with the community..."/><div><span className="muted">Keep it creative. Keep it kind.</span><button className="button button-main" type="submit">Publish post <Send size={15}/></button></div></form><div className="feed">{posts.filter(p=>(p.body||"").toLowerCase().includes(search.toLowerCase())).map(p=><article className="feed-card" key={p.id}><div className="feed-author"><div className="avatar avatar-small">{(p.profiles?.full_name||"MC").slice(0,2).toUpperCase()}</div><div><b>{p.profiles?.full_name||"Music Club creator"}</b><small>{p.profiles?.role||"Creator"} · {new Date(p.created_at).toLocaleDateString()}</small></div><button className="icon-btn report-btn" title="Report post" onClick={()=>reportItem("post",p.id)}><Flag size={15}/></button></div><p className="feed-body">{p.body}</p><div className="feed-actions"><button onClick={()=>toggleLike(p)} className={liked.includes(p.id)?"liked":""}><Heart size={16}/>{liked.includes(p.id)?"Liked":"Like"}</button><span><MessageCircle size={16}/>{comments.filter(c=>c.post_id===p.id).length} comments</span></div><div className="comment-list">{comments.filter(c=>c.post_id===p.id).map(c=><p key={c.id}><b>{c.profiles?.full_name||"Creator"}:</b> {c.body}</p>)}</div><form className="comment-form" onSubmit={e=>{e.preventDefault();void addComment(p);}}><input value={commentDrafts[p.id]||""} onChange={e=>setCommentDrafts(v=>({...v,[p.id]:e.target.value}))} placeholder="Write a comment..."/><button type="submit" aria-label="Send comment"><Send size={16}/></button></form></article>)}</div></section>}
    {tab==="User Profile"&&<section className="content">{heading("Your creator profile","Show the community who you are and what you create.")}{user?<form className="form-panel profile-form" onSubmit={saveProfile}><div><span className="eyebrow">YOUR IDENTITY</span><h3>Make your profile yours.</h3><p>Your public profile helps other creators find the right collaborator.</p><div className="profile-stats"><span><b>{follows.length}</b> Following</span><span><b>{projects.filter(p=>p.owner_id===user!.id).length}</b> Projects</span></div></div><div className="form-fields"><input required value={profileName} onChange={e=>setProfileName(e.target.value)} placeholder="Display name"/><input value={profileUsername} onChange={e=>setProfileUsername(e.target.value)} placeholder="Username (unique)"/><select value={profileRole} onChange={e=>setProfileRole(e.target.value)}>{roles.map(r=><option key={r}>{r}</option>)}</select><textarea value={profileBio} onChange={e=>setProfileBio(e.target.value)} placeholder="Tell people about your music, skills and goals"/><button className="button button-main" type="submit">Save profile <Check size={16}/></button></div></form>:<Empty title="Sign in to build your profile" text="Create a free account to introduce yourself to the community." action={()=>setAuthMode("signup")}/>}</section>}
    {tab==="Notifications"&&<section className="content">{heading("Notifications","Stay up to date with follows, comments and collaboration requests.")}{user?<div className="notification-list">{notifications.map(n=><article className={n.read_at?"notification":"notification unread"} key={n.id}><div className="notification-icon"><Bell size={17}/></div><div><p>{n.message}</p><small>{new Date(n.created_at).toLocaleString()}</small></div>{!n.read_at&&<button className="text-button" onClick={()=>markRead(n.id)}>Mark read</button>}</article>)}</div>:<Empty title="Log in to see notifications" text="Your creator activity will show up here." action={()=>setAuthMode("login")}/>}</section>}

    <footer><a className="brand" href="#" onClick={()=>go("Home")}><span className="brand-icon"><AudioLines/></span><span>MUSIC<span className="purple">CLUB</span><small>GROW TOGETHER, CREATE TOGETHER</small></span></a><p>All core creator features are free. © 2026 Music Club</p><a href="/admin" className="footer-admin"><ShieldCheck size={13}/> Admin</a></footer>
    {authMode&&<div className="modal-backdrop" onClick={()=>setAuthMode(null)}><div className="modal" onClick={e=>e.stopPropagation()}><button className="close" onClick={()=>setAuthMode(null)}>×</button><span className="eyebrow">{authMode==="signup"?"JOIN THE NETWORK":"WELCOME BACK"}</span><h2>{authMode==="signup"?"Your people are here.":"Good to have you back."}</h2><p>Free to join. One account for your creator journey.</p><form onSubmit={authenticate}>{authMode==="signup"&&<input required value={name} onChange={e=>setName(e.target.value)} placeholder="Your creator name"/>}<input required type="email" value={email} onChange={e=>setEmail(e.target.value)} placeholder="Email address"/><input required minLength={6} type="password" value={password} onChange={e=>setPassword(e.target.value)} placeholder="Password (6+ characters)"/><button className="button button-main full" disabled={busy}>{busy?"Please wait…":authMode==="signup"?"Create free account":"Log in"}</button></form><p className="switcher">{authMode==="signup"?"Already a member?":"New here?"} <button onClick={()=>setAuthMode(authMode==="signup"?"login":"signup")}>{authMode==="signup"?"Log in":"Create account"}</button></p></div></div>}
    {notice&&<button className="notice" onClick={()=>setNotice("")}>{notice}　×</button>}
  </main>;
}

function CreatorCard({creator,followed,onFollow,onReport}:{creator:Profile;followed:boolean;onFollow:()=>void;onReport:()=>void}){
  return <article className="creator-card"><div className="creator-card-top"><div className="avatar">{(creator.full_name||"MC").slice(0,2).toUpperCase()}</div><button className="icon-btn" title="Report profile" onClick={onReport}><Flag size={14}/></button></div><span className="creator-tag">{creator.role||"Music creator"}</span><h3>{creator.full_name}</h3><p>{creator.bio||"Independent creator. Open to new ideas and collaborations."}</p><small>@{creator.username||creator.id.slice(0,8)}</small><button className="button button-outline" onClick={onFollow}>{followed?"Following ✓":"Follow +"}</button></article>;
}
function ProjectCard({project,onRequest,userId}:{project:Row;onRequest:()=>void;userId?:string}){
  return <article className="project-card"><span className="creator-tag">{project.project_type}</span><h3>{project.title}</h3><p>{project.description}</p><div className="skill-row">{(project.skills||[]).map((s:string)=><span key={s}>{s}</span>)}</div><div className="project-foot"><small>Free collaboration · {new Date(project.created_at).toLocaleDateString()}</small><button className="text-button" onClick={onRequest}>{project.owner_id===userId?"Your project":"Request to join ↗"}</button></div></article>;
}
function Empty({title,text,action}:{title:string;text:string;action?:()=>void}){
  return <div className="empty-panel"><Music2 size={32}/><h3>{title}</h3><p>{text}</p>{action&&<button className="button button-main" onClick={action}>Get started</button>}</div>;
}
