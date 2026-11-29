"use client";

import { useState, type FormEvent } from "react";
import { useLearners } from "./LearnersProvider";

export default function RegisterForm() {
  const { addLearner } = useLearners();
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [errors, setErrors] = useState<{ name?: string; phone?: string }>({});
  const [done, setDone] = useState(false);

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const next: { name?: string; phone?: string } = {};
    if (!name.trim()) next.name = "Enter a name.";
    if (!/^0\d{10}$/.test(phone)) next.phone = "Phone must be 11 digits starting with 0.";
    setErrors(next);
    setDone(false);
    if (Object.keys(next).length) return;
    addLearner(name.trim(), phone);
    setName("");
    setPhone("");
    setDone(true);
  }

  return (
    <section className="panel form-panel">
      <p className="eyebrow">NEW COHORT MEMBER</p><h1>Register a learner</h1>
      <form className="register-form" onSubmit={onSubmit} noValidate>
        <label htmlFor="learner-name">Full name</label>
        <input id="learner-name" className="text-input" value={name} onChange={(event) => setName(event.target.value)} autoComplete="name" />
        {errors.name && <span className="field-error">{errors.name}</span>}
        <label htmlFor="learner-phone">Phone number</label>
        <input id="learner-phone" className="text-input" value={phone} onChange={(event) => setPhone(event.target.value)} inputMode="numeric" autoComplete="tel" />
        {errors.phone && <span className="field-error">{errors.phone}</span>}
        <button className="button button-primary" type="submit">Register learner</button>
      </form>
      {done && <p className="success-message" role="status">Learner added successfully.</p>}
    </section>
  );
}