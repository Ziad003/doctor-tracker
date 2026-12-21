"use client";

import { BarChart3, CalendarDays, Stethoscope, Users } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { api } from "../../lib/api";

export default function DashboardPage() {
  const { data, isLoading } = useQuery({ queryKey: ["dashboard"], queryFn: () => api("/dashboard") });
  const metrics = [{ label: "Doctors", value: data?.totals.doctors, icon: Stethoscope }, { label: "Patients", value: data?.totals.patients, icon: Users }, { label: "Top caseload", value: data?.patientsPerDoctor[0]?.total, icon: BarChart3 }];
  return <main className="portal"><header><div><p className="eyebrow">Overview</p><h1>Practice at a glance</h1><p className="muted">A real-time view of your doctor directory and patient care.</p></div><span className="today"><CalendarDays size={16} /> {new Date().toLocaleDateString(undefined, { month: "long", day: "numeric", year: "numeric" })}</span></header><section className="metric-grid">{metrics.map(({ label, value, icon: Icon }) => <article className="metric" key={label}><Icon size={20} /><p>{label}</p><strong>{isLoading ? "—" : value ?? 0}</strong></article>)}</section><section className="chart-card"><div><p className="eyebrow">Patient activity</p><h2>Admissions over time</h2></div><div className="empty-chart">{isLoading ? "Loading analytics..." : data?.admissionsByMonth?.length ? "Chart data ready for visualization" : "No patient records yet"}</div></section></main>;
}
