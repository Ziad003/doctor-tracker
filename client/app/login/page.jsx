"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Activity, ArrowRight, LockKeyhole } from "lucide-react";
import { api } from "../../lib/api";

export default function LoginPage() {
  const router = useRouter();
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit(event) {
    event.preventDefault(); setLoading(true); setError("");
    try { const result = await api("/auth/login", { method: "POST", body: JSON.stringify(form) }); window.localStorage.setItem("doctor-tracker-token", result.accessToken); router.push("/dashboard"); }
    catch (requestError) { setError(requestError.message); }
    finally { setLoading(false); }
  }

  return <main className="auth-page"><section className="auth-intro"><div className="brand"><Activity size={22} /> Doctor Tracker</div><p className="eyebrow">Administrative portal</p><h1>Care begins with a clear view.</h1><p>Manage your clinical directory, patient relationships, and practice metrics from one deliberate workspace.</p></section><section className="auth-card"><LockKeyhole size={22} /><h2>Welcome back</h2><p>Sign in to continue to your workspace.</p><form onSubmit={submit}><label>Email<input type="email" value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} required autoComplete="email" /></label><label>Password<input type="password" value={form.password} onChange={(event) => setForm({ ...form, password: event.target.value })} required autoComplete="current-password" /></label>{error && <p className="form-error">{error}</p>}<button disabled={loading}>{loading ? "Signing in..." : <>Sign in <ArrowRight size={17} /></>}</button></form><small>First account? Use the registration API while onboarding is in progress.</small></section></main>;
}
