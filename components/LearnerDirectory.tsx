"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useAuth } from "./AuthProvider";
import { getSupabase } from "@/lib/supabase";

type Learner={id:string;full_name:string;role:string};
export default function LearnerDirectory(){
 const {user,profile}=useAuth();const [learners,setLearners]=useState<Learner[]>([]);const [query,setQuery]=useState("");const [message,setMessage]=useState("");
 useEffect(()=>{async function load(){const s=getSupabase();if(!s||!user)return;
  if(profile?.role==="learner"){const {data,error}=await s.from("profiles").select("id,full_name,role").eq("id",user.id);if(error)setMessage(error.message);setLearners((data||[]) as Learner[]);return;}
  const {data:members,error}=await s.from("cohort_members").select("user_id,profiles(id,full_name,role)").eq("member_role","learner");if(error){setMessage(error.message);return;}const unique=new Map<string,Learner>();(members||[]).forEach((v:any)=>{if(v.profiles)unique.set(v.profiles.id,v.profiles as Learner)});setLearners([...unique.values()]);
 }void load();},[user?.id,profile?.role]);
 const shown=learners.filter(l=>(l.full_name||"").toLowerCase().includes(query.trim().toLowerCase()));
 return <section className="panel"><div className="section-heading"><div><p className="eyebrow">COHORT DIRECTORY</p><h1>{profile?.role==="learner"?"My profile":"Learners"}</h1></div><span className="count-pill">{learners.length} total</span></div><label className="search-label" htmlFor="learner-search">Search by name</label><input id="learner-search" className="text-input" value={query} onChange={e=>setQuery(e.target.value)} placeholder="Start typing a learner name…"/>{message&&<p className="success-message" role="status">{message}</p>}{shown.length===0?<p className="empty-state">No learners are assigned to your accessible cohorts yet.</p>:<ul className="learner-list">{shown.map(l=><li className="learner-card" key={l.id}><div><Link className="learner-name" href={`/learners/${l.id}`}>{l.full_name||"Learner"}</Link><p className="muted">{l.role}</p></div><span className="count-pill">View profile</span></li>)}</ul>}</section>;
}
