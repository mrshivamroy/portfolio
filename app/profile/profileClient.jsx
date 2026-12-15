"use client";

import { useState } from "react";
import Link from "next/link";
import styles from "./admin.module.css";

import ProfileSection from "./sections/ProfileSection";
import EducationSection from "./sections/EducationSection";
import ProjectsSection from "./sections/ProjectsSection";
import GallerySection from "./sections/GallerySection";
import PopupSection from "./sections/PopupSection";
import SocialSection from "./sections/SocialSection";

const TABS = [
  { id: "profile", label: "Profile" },
  { id: "education", label: "Education" },
  { id: "projects", label: "Projects" },
  { id: "gallery", label: "Gallery" },
  { id: "popup", label: "Popup Notice" },
  { id: "social", label: "Social Links" },
];

export default function DashboardClient() {
  const [active, setActive] = useState("profile");

  const logout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    window.location.href = "/";
  };

  return (
    <div className={styles.page}>
      {/* HEADER */}
      <header className={styles.header}>
        <div>
          <h1 className={styles.headerTitle}>Admin Dashboard</h1>
          <p className={styles.headerSub}>Manage your portfolio content, media, and notices</p>
        </div>

        <div className={styles.headerActions}>
          <Link href="/" className={styles.btnSecondary}>
            View Site
          </Link>
          <button onClick={logout} className={styles.btnDanger}>
            Logout
          </button>
        </div>
      </header>

      {/* TABS */}
      <nav className={styles.tabs} aria-label="Dashboard sections">
        {TABS.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActive(tab.id)}
            className={`${styles.tabBtn} ${active === tab.id ? styles.tabActive : ""}`}
          >
            {tab.label}
          </button>
        ))}
      </nav>

      {/* CONTENT PANEL */}
      <section className={styles.panel}>
        {active === "profile" && <ProfileSection />}
        {active === "education" && <EducationSection />}
        {active === "projects" && <ProjectsSection />}
        {active === "gallery" && <GallerySection />}
        {active === "popup" && <PopupSection />}
        {active === "social" && <SocialSection />}
      </section>
    </div>
  );
}
