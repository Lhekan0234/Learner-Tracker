"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { getSupabase } from "@/lib/supabase";

type Profile={id:string;full_name:string;role:string};
type Milestone={id:string;title:string;due_at:string;description:string;submission?:{status:string;deliverable_url:string;feedback?:{body:string}[]}};
export default function ProfileView({id}:{id:string}){
 const [person,setPerson]=useState<Profile|null>(null);const [milestones,setMilestones]=useState<Milestone[]>([]);const [message,setMessage]=useState("");
 useEffect(()=>{async function load(){const s=getSupabase();if(!s)return;const {data:p,error}=await s.from("profiles").select("id,full_name,role").eq("id",id).maybeSingle();if(error){setMessage(error.message);return;}setPerson(p as Profile|null);if(!p)return;const {data:members}=await s.from("cohort_members").select("cohort_id").eq("user_id",id);const cohortIds=(members||[]).map((v:any)=>v.cohort_id);if(!cohortIds.length)return;const {data:m}=await s.from("milestones").select("id,title,description,due_at").in("cohort_id",cohortIds).order("due_at");const {data:subs}=await s.from("submissions").select("id,milestone_id,status,deliverable_url,feedback(body)").eq("learner_id",id);const map=new Map((subs||[]).map((v:any)=>[v.milestone_id,v]));setMilestones((m||[]).map((v:any)=>({...v,submission:map.get(v.id)})) as Milestone[]);}void load();},[id]);
 if(message)return <section className="panel"><p className="success-message">{message}</p></section>;
 if(!person)return <section className="panel not-found"><p className="eyebrow">PROFILE</p><h1>Learner not found</h1><p className="muted">This profile is not available to your account.</p><Link href="/learners">Return to directory</Link></section>;
 return <section className="panel profile-panel"><p className="eyebrow">LEARNER PROFILE</p><h1>{person.full_name||"Learner"}</h1><p className="muted">{person.role} · {person.id}</p><h2 className="subheading">Milestone progress</h2>{milestones.map(m=><article className="milestone-card" key={m.id}><div className="section-heading"><h2>{m.title}</h2><span className="count-pill">{m.submission?.status==="reviewed"?"Reviewed":m.submission?"Submitted":new Date(m.due_at)<new Date()?"Overdue":"Not Started"}</span></div><p>{m.description}</p><p className="muted">Due {new Date(m.due_at).toLocaleString()}</p>{m.submission?.feedback?.map((f,i)=><div className="feedback-box" key={i}><strong>Instructor feedback</strong><p>{f.body}</p></div>)}</article>)}{milestones.length===0&&<p className="empty-state">No milestone progress is available yet.</p>}<p><Link href="/learners">← Back to directory</Link></p></section>;
}
