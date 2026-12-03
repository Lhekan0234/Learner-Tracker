"use client";

import { useEffect, useMemo, useState, type FormEvent } from "react";
import { useAuth } from "./AuthProvider";
import { getSupabase } from "@/lib/supabase";

type Cohort={id:string;name:string};
type SessionRow={id:string;title:string;session_at:string;cohort_id:string};
type RosterLearner={id:string;full_name:string};
type Status="present"|"absent"|"excused";
const options:Status[]=["present","absent","excused"];

export default function AttendanceBoard(){
 const {user,profile}=useAuth();
 const [cohorts,setCohorts]=useState<Cohort[]>([]);
 const [cohortId,setCohortId]=useState("");
 const [sessions,setSessions]=useState<SessionRow[]>([]);
 const [sessionId,setSessionId]=useState("");
 const [roster,setRoster]=useState<RosterLearner[]>([]);
 const [statuses,setStatuses]=useState<Record<string,Status>>({});
 const [title,setTitle]=useState("Live cohort session");
 const [sessionAt,setSessionAt]=useState(new Date().toISOString().slice(0,16));
 const [message,setMessage]=useState("");
 const [busy,setBusy]=useState(false);
 const admin=profile?.role==="administrator";
 const marked=useMemo(()=>Object.keys(statuses).length,[statuses]);
 async function loadCohorts(){
  const s=getSupabase();if(!s||!user)return;
  if(admin){const {data,error}=await s.from("cohorts").select("id,name").order("name");if(error)setMessage(error.message);const rows=(data||[]) as Cohort[];setCohorts(rows);if(!cohortId&&rows[0])setCohortId(rows[0].id);}
  else {const {data,error}=await s.from("cohort_members").select("cohorts(id,name)").eq("user_id",user.id).eq("member_role","instructor");if(error)setMessage(error.message);const rows=(data||[]).map((v:any)=>v.cohorts).filter(Boolean) as Cohort[];setCohorts(rows);if(!cohortId&&rows[0])setCohortId(rows[0].id);}
 }
 async function loadSessions(){
  const s=getSupabase();if(!s||!cohortId)return;
  const {data,error}=await s.from("sessions").select("id,title,session_at,cohort_id").eq("cohort_id",cohortId).order("session_at",{ascending:false});
  if(error){setMessage(error.message);return;}const rows=(data||[]) as SessionRow[];setSessions(rows);if(!rows.some(x=>x.id===sessionId))setSessionId(rows[0]?.id||"");
 }
 async function loadRoster(){
  const s=getSupabase();if(!s||!cohortId||!sessionId)return;
  const {data:members,error:memberError}=await s.from("cohort_members").select("user_id,profiles(id,full_name)").eq("cohort_id",cohortId).eq("member_role","learner");
  if(memberError){setMessage(memberError.message);return;}
  const people=(members||[]).map((v:any)=>v.profiles).filter(Boolean) as RosterLearner[];setRoster(people);
  const {data:records,error}=await s.from("attendance").select("learner_id,status").eq("session_id",sessionId);
  if(error){setMessage(error.message);return;}
  const current:Record<string,Status>={};(records||[]).forEach((r:any)=>current[r.learner_id]=r.status as Status);setStatuses(current);
 }
 useEffect(()=>{void loadCohorts();},[user?.id,profile?.role]);
 useEffect(()=>{void loadSessions();},[cohortId]);
 useEffect(()=>{void loadRoster();},[cohortId,sessionId]);
 async function createSession(e:FormEvent){e.preventDefault();const s=getSupabase();if(!s||!user||!cohortId)return;setBusy(true);const {data,error}=await s.from("sessions").insert({cohort_id:cohortId,title:title.trim(),session_at:new Date(sessionAt).toISOString(),created_by:user.id}).select("id").single();setBusy(false);if(error){setMessage(error.message);return;}setMessage("Session created. Select it to record attendance.");await loadSessions();if(data?.id)setSessionId(data.id);}
 async function save(){
  const s=getSupabase();if(!s||!user||!sessionId)return;setBusy(true);
  const rows=Object.entries(statuses).map(([learner_id,status])=>({session_id:sessionId,learner_id,status,marked_by:user.id,marked_at:new Date().toISOString()}));
  if(!rows.length){setMessage("Mark at least one learner before saving.");setBusy(false);return;}
  const {error}=await s.from("attendance").upsert(rows,{onConflict:"session_id,learner_id"});setBusy(false);
  setMessage(error?error.message:`Attendance saved for ${rows.length} learner(s).`);if(!error)await loadRoster();
 }
 const canCreate=admin||profile?.role==="instructor";
 return <section className="panel"><div className="section-heading"><div><p className="eyebrow">INSTRUCTOR WORKSPACE</p><h1>Session attendance</h1></div><span className="count-pill">Marked learners: {marked} of {roster.length}</span></div>
 {message&&<p className="success-message" role="status" aria-live="polite">{message}</p>}
 <div className="attendance-filters"><label>Cohort<select className="text-input" value={cohortId} onChange={e=>setCohortId(e.target.value)}><option value="">Select cohort</option>{cohorts.map(c=><option key={c.id} value={c.id}>{c.name}</option>)}</select></label><label>Session<select className="text-input" value={sessionId} onChange={e=>setSessionId(e.target.value)}><option value="">Select session</option>{sessions.map(s=><option key={s.id} value={s.id}>{s.title} · {new Date(s.session_at).toLocaleString()}</option>)}</select></label></div>
 {canCreate&&cohortId&&<form className="inline-form" onSubmit={e=>void createSession(e)}><h2 className="subheading">Create a session</h2><label>Session title<input className="text-input" value={title} onChange={e=>setTitle(e.target.value)} required /></label><label>Date and time<input className="text-input" type="datetime-local" value={sessionAt} onChange={e=>setSessionAt(e.target.value)} required /></label><button className="button button-secondary" disabled={busy}>Create session</button></form>}
 {!sessionId?<p className="empty-state">Choose a cohort and create or select a session to view its roster.</p>:<><div className="attendance-summary"><strong>Marked learners: {marked} of {roster.length}</strong><span>{roster.length-marked} remaining</span></div><ul className="learner-list">{roster.map(person=><li className="attendance-row" key={person.id}><div><strong>{person.full_name||"Learner"}</strong><p className="muted">{statuses[person.id]?statuses[person.id][0].toUpperCase()+statuses[person.id].slice(1):"Unmarked"}</p></div><div className="status-actions">{options.map(status=><button type="button" key={status} aria-pressed={statuses[person.id]===status} className={statuses[person.id]===status?"status-button selected":"status-button"} onClick={()=>{setStatuses(v=>({...v,[person.id]:status}));setMessage(`Updated ${person.full_name} to "${status}".`);}}>{status[0].toUpperCase()+status.slice(1)}</button>)}</div></li>)}</ul><button className="button button-primary" onClick={()=>void save()} disabled={busy||marked===0}>{busy?"Saving…":`Save attendance · ${marked} marked`}</button></>}
 {cohorts.length===0&&<p className="empty-state">You are not assigned as an instructor to a cohort yet. Ask an administrator to add your account to a cohort.</p>}
 </section>;
}
