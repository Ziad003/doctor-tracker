"use client";

import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Plus, Search, Stethoscope } from "lucide-react";
import PortalNav from "../components/PortalNav";
import { api } from "../../lib/api";

const blank = { name: "", specialization: "", hospital: "", phone: "", email: "" };
export default function DoctorsPage() {
  const [search, setSearch] = useState(""); const [form, setForm] = useState(blank); const [open, setOpen] = useState(false); const [error, setError] = useState(""); const cache = useQueryClient();
  const { data, isLoading } = useQuery({ queryKey: ["doctors", search], queryFn: () => api(`/doctors?search=${encodeURIComponent(search)}&limit=10`) });
  async function submit(event) { event.preventDefault(); setError(""); try { await api("/doctors", { method: "POST", body: JSON.stringify(form) }); setForm(blank); setOpen(false); cache.invalidateQueries({ queryKey: ["doctors"] }); cache.invalidateQueries({ queryKey: ["dashboard"] }); } catch (requestError) { setError(requestError.message); } }
  return <><PortalNav /><main className="portal"><header><div><p className="eyebrow">Directory</p><h1>Doctors</h1><p className="muted">Maintain the people behind your care network.</p></div><button className="primary" onClick={() => setOpen(!open)}><Plus size={17} /> Add doctor</button></header>{open && <form className="record-form" onSubmit={submit}>{Object.entries(form).map(([key, value]) => <label key={key}>{key === "specialization" ? "Specialization" : key[0].toUpperCase() + key.slice(1)}<input value={value} type={key === "email" ? "email" : "text"} onChange={(event) => setForm({ ...form, [key]: event.target.value })} required /></label>)}{error && <p className="form-error">{error}</p>}<button className="primary">Save doctor</button></form>}<label className="search"><Search size={18} /><input placeholder="Search by name, specialty, hospital..." value={search} onChange={(event) => setSearch(event.target.value)} /></label><section className="record-list">{isLoading ? <p>Loading doctors...</p> : data?.items.length ? data.items.map((doctor) => <article className="record" key={doctor._id}><div className="record-icon"><Stethoscope size={20} /></div><div><h2>{doctor.name}</h2><p>{doctor.specialization} · {doctor.hospital}</p><small>{doctor.email} · {doctor.phone}</small></div></article>) : <p className="empty">No doctors found. Add your first doctor to begin.</p>}</section></main></>;
}
