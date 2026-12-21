"use client";

import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Plus, Search, UserRound } from "lucide-react";
import PortalNav from "../components/PortalNav";
import { api } from "../../lib/api";

const blank = { doctor: "", name: "", email: "", phone: "", condition: "", dateOfBirth: "" };
export default function PatientsPage() {
  const [search, setSearch] = useState(""); const [form, setForm] = useState(blank); const [open, setOpen] = useState(false); const [error, setError] = useState(""); const cache = useQueryClient();
  const patients = useQuery({ queryKey: ["patients", search], queryFn: () => api(`/patients?search=${encodeURIComponent(search)}&limit=10`) });
  const doctors = useQuery({ queryKey: ["doctor-options"], queryFn: () => api("/doctors?limit=50") });
  async function submit(event) { event.preventDefault(); setError(""); try { await api("/patients", { method: "POST", body: JSON.stringify(form) }); setForm(blank); setOpen(false); cache.invalidateQueries({ queryKey: ["patients"] }); cache.invalidateQueries({ queryKey: ["dashboard"] }); } catch (requestError) { setError(requestError.message); } }
  return <><PortalNav /><main className="portal"><header><div><p className="eyebrow">Care records</p><h1>Patients</h1><p className="muted">Every patient record, connected to the right doctor.</p></div><button className="primary" onClick={() => setOpen(!open)}><Plus size={17} /> Add patient</button></header>{open && <form className="record-form" onSubmit={submit}><label>Assigned doctor<select required value={form.doctor} onChange={(event) => setForm({ ...form, doctor: event.target.value })}><option value="">Select a doctor</option>{doctors.data?.items.map((doctor) => <option value={doctor._id} key={doctor._id}>{doctor.name} — {doctor.specialization}</option>)}</select></label>{Object.entries(form).filter(([key]) => key !== "doctor").map(([key, value]) => <label key={key}>{key === "dateOfBirth" ? "Date of birth" : key[0].toUpperCase() + key.slice(1)}<input value={value} type={key === "email" ? "email" : key === "dateOfBirth" ? "date" : "text"} onChange={(event) => setForm({ ...form, [key]: event.target.value })} required={key !== "email"} /></label>)}{error && <p className="form-error">{error}</p>}<button className="primary">Save patient</button></form>}<label className="search"><Search size={18} /><input placeholder="Search patients, conditions, phone..." value={search} onChange={(event) => setSearch(event.target.value)} /></label><section className="record-list">{patients.isLoading ? <p>Loading patients...</p> : patients.data?.items.length ? patients.data.items.map((patient) => <article className="record" key={patient._id}><div className="record-icon"><UserRound size={20} /></div><div><h2>{patient.name}</h2><p>{patient.condition} · {patient.doctor?.name || "Unassigned"}</p><small>{patient.phone}{patient.email ? ` · ${patient.email}` : ""}</small></div></article>) : <p className="empty">No patients found. Add your first patient record.</p>}</section></main></>;
}
