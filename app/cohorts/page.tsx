"use client";

import { useEffect, useState, type FormEvent } from "react";
import AuthGate from "@/components/AuthGate";
import { useAuth } from "@/components/AuthProvider";
import { getSupabase } from "@/lib/supabase";

type Cohort = { id: string; name: string; description: string; created_at: string };
export default function CohortsPage() {
  const { profile } = useAuth();
  const [cohorts,setCohorts]=useState<Cohort[]>([]);
  const [name,setName]=useState(""); const [description,setDescription]=useState(""); const [message,setMessage]=useState("");
  async function load(){const s=getSupabase();if(!s)return;const {data,error}=await s.from("cohorts").select("id,name,description,created_at").order("created_at",{ascending:false});if(error)setMessage(error.message);else setCohorts((data||[]) as Cohort[]);}
  useEffect(()=>{void load();},[]);
  async function create(e:FormEvent){e.preventDefault();const s=getSupabase();if(!s||!profile)return;const {error}=await s.from("cohorts").insert({name:name.trim(),description:description.trim(),created_by:profile.id});if(error)setMessage(error.message);else{setName("");setDescription("");setMessage("Cohort created.");await load();}}
  return <AuthGate roles={["administrator"]}><section className="panel"><p className="eyebrow">ADMINISTRATOR WORKSPACE</p><h1>Cohort management</h1><p className="muted">Create cohorts. Roster membership is managed through the cohort roster records.</p>
  <form className="inline-form" onSubmit={create}><label>Cohort name<input className="text-input" value={name} onChange={e=>setName(e.target.value)} required /></label><label>Description<input className="text-input" value={description} onChange={e=>setDescription(e.target.value)} /></label><button className="button button-primary">Create cohort</button></form>
  {message&&<p role="status" className="success-message">{message}</p>}<h2 className="subheading">Existing cohorts</h2><ul className="learner-list">{cohorts.map(c=><li className="attendance-row" key={c.id}><div><strong>{c.name}</strong><p className="muted">{c.description||"No description"}</p></div><code>{c.id.slice(0,8)}</code></li>)}</ul>{cohorts.length===0&&<p className="empty-state">No cohorts have been created yet.</p>}</section></AuthGate>;
}
