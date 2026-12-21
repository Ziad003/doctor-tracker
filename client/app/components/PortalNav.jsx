"use client";

import Link from "next/link";
import { LayoutDashboard, Stethoscope, Users } from "lucide-react";
import { usePathname } from "next/navigation";

const links = [["/dashboard", "Dashboard", LayoutDashboard], ["/doctors", "Doctors", Stethoscope], ["/patients", "Patients", Users]];
export default function PortalNav() {
  const path = usePathname();
  return <nav className="portal-nav"><Link className="nav-brand" href="/dashboard"><Stethoscope size={19} /> Doctor Tracker</Link><div>{links.map(([href, label, Icon]) => <Link className={path === href ? "active" : ""} href={href} key={href}><Icon size={17} /> {label}</Link>)}</div></nav>;
}
