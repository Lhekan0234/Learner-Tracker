"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useAuth } from "./AuthProvider";
import { getSupabase } from "@/lib/supabase";

type Cohort={id:string;name:string};
export default function Dashboard(){
 const {user,profile}=useAuth();const [cohorts,setCohorts]=useState<Cohort[]>([]);const [learners,setLearners]=useState(0);const [sessions,setSessions]=useState(0);const [attendance,setAttendance]=useState(0);const [atRisk,setAtRisk]=useState(0);const [pending,setPending]=useState(0);const [message,setMessage]=useState("");
 useEffect(()=>{async function load(){const s=getSupabase();if(!s||!user)return;
  const {data:c,error:ce}=await s.from("cohorts").select("id,name");if(ce){setMessage(ce.message);return;}const cohortRows=(c||[]) as Cohort[];setCohorts(cohortRows);const ids=cohortRows.map(x=>x.id);
  if(profile?.role==="learner"){
   const {count}=await s.from("milestones").select("*",{count:"exact",head:true});setSessions(0);setLearners(1);setPending(count||0);return;
  }
  if(!ids.length){setLearners(0);return;}
  const {data:members}=await s.from("cohort_members").select("user_id").in("cohort_id",ids).eq("member_role","learner");
  const unique=[...new Set((members||[]).map((m:any)=>m.user_id))];setLearners(unique.length);
  const {data:ss}=await s.from("sessions").select("id").in("cohort_id",ids);const sessionIds=(ss||[]).map((x:any)=>x.id);setSessions(sessionIds.length);
  if(sessionIds.length){const {data:records}=await s.from("attendance").select("learner_id,status").in("session_id",sessionIds);const rows=records||[];const present=rows.filter((r:any)=>r.status==="present").length;setAttendance(rows.length?Math.round(present/rows.length*100):0);const absences:Record<string,number>={};rows.forEach((r:any)=>{if(r.status==="absent")absences[r.learner_id]=(absences[r.learner_id]||0)+1;});}
  const {data:ms}=await s.from("milestones").select("id,due_at").in("cohort_id",ids);const overdue=(ms||[]).filter((m:any)=>new Date(m.due_at)<new Date());const {data:subs}=await s.from("submissions").select("learner_id,milestone_id").in("milestone_id",(ms||[]).map((m:any)=>m.id));const submitted=new Set((subs||[]).map((v:any)=>v.learner_id+":"+v.milestone_id));const {data:att}=await s.from("attendance").select("learner_id,status").in("session_id",sessionIds.length?sessionIds:["00000000-0000-0000-0000-000000000000"]);const abs:Record<string,number>={};(att||[]).forEach((v:any)=>{if(v.status==="absent")abs[v.learner_id]=(abs[v.learner_id]||0)+1;});const risk=new Set<string>();Object.entries(abs).forEach(([id,n])=>{if(n>=2)risk.add(id);});for(const m of overdue){for(const id of unique){if(!submitted.has(id+":"+m.id))risk.add(id);}}setAtRisk(risk.size);
  const {count:pendingCount}=await s.from("submissions").select("*",{count:"exact",head:true}).eq("status","submitted");setPending(pendingCount||0);
 }void load();},[user?.id,profile?.role]);
 return <><section className="hero"><div><p className="eyebrow">TECHDOJO · LEARNING OPERATIONS</p><h1>Keep learning.<br/><span>Keep moving forward.</span></h1><p className="hero-copy">A single view of cohort attendance, milestones and review progress.</p><span className="role-chip">Signed in as {profile?.role}</span></div><div className="hero-panel"><span className="muted">Your cohorts</span><strong>{cohorts.length.toString().padStart(2,"0")}</strong><span>assigned cohorts</span></div></section>
 {message&&<p className="success-message" role="status">{message}</p>}
 {profile?.role==="learner"?<section className="stats-grid"><article className="stat-card"><span>Milestones available</span><strong>{pending}</strong></article><article className="stat-card"><span>Account role</span><strong>Learner</strong></article><article className="stat-card"><span>Next action</span><strong>Submit</strong></article></section>:<section className="stats-grid" aria-label="Cohort statistics"><article className="stat-card"><span>Enrolled learners</span><strong>{learners}</strong><small>Across assigned cohorts</small></article><article className="stat-card"><span>Attendance rate</span><strong>{attendance}%</strong><small>Present / marked records</small></article><article className="stat-card"><span>At-risk learners</span><strong>{atRisk}</strong><small>2+ absences or overdue milestone</small></article></section>}
 <section className="panel"><div className="section-heading"><div><p className="eyebrow">QUICK ACCESS</p><h2>Next steps</h2></div></div><div className="quick-links"><Link className="quick-link" href="/attendance"><span>01</span><strong>Session attendance</strong><small>Mark the cohort roster</small></Link><Link className="quick-link" href="/milestones"><span>02</span><strong>Milestones</strong><small>Requirements and submissions</small></Link>{profile?.role==="administrator"||profile?.role==="instructor"?<Link className="quick-link" href="/reviews"><span>03</span><strong>Review queue</strong><small>{pending} pending submissions</small></Link>:<Link className="quick-link" href="/milestones"><span>03</span><strong>My progress</strong><small>Review feedback and due dates</small></Link>}</div></section></>;
}
