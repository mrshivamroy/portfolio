"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { sanitizeHtml } from "@/lib/security";
import styles from "./page.module.css";

const RESEARCH_TOPICS = [
  "Bioinformatics",
  "Theoretical & Computational Biology",
  "Chemistry",
  "Machine Learning (ML)",
  "Deep Learning (DL)",
  "Biology",
  "Biotechnology",
  "Data Science",
];

export default function HomePage() {
  const [profile, setProfile] = useState(null);
  const [education, setEducation] = useState([]);
  const [popup, setPopup] = useState(null);
  const [showPopup, setShowPopup] = useState(false);

  useEffect(() => {
    fetch("/api/profile")
      .then((res) => res.json())
      .then(setProfile)
      .catch(() => {});
    fetch("/api/education")
      .then((res) => res.json())
      .then((data) => setEducation(Array.isArray(data) ? data : []))
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (sessionStorage.getItem("homePopupShown")) return;
    fetch("/api/popup")
      .then((res) => res.json())
      .then((data) => {
        if (data?.content && data?.isActive) {
          setPopup(data.content);
        }
        setShowPopup(true);
        sessionStorage.setItem("homePopupShown", "true");
      })
      .catch(() => {
        setShowPopup(true);
        sessionStorage.setItem("homePopupShown", "true");
      });
  }, []);

  return (
    <div className={styles.page}>
      {/* HERO SECTION */}
      <section className={styles.hero}>
        <div className={styles.badge}>
          <span className={styles.badgeDot} />
          Open for Research &amp; Engineering Collaborations
        </div>
        <h1 className={styles.heroTitle}>Shivam Roy</h1>
        <p className={styles.heroSubtitle}>
          Full Stack Developer &amp; Interdisciplinary Researcher exploring software
          engineering, computational biology, machine learning, and data-driven
          scientific discovery.
        </p>

        <div className={styles.buttonGroup}>
          <Link href="/project" className={`${styles.button} ${styles.primary}`}>
            Visit My Projects
          </Link>
          <Link href="/contact" className={`${styles.button} ${styles.secondary}`}>
            Collaborate
          </Link>
        </div>
      </section>

      {/* MAIN GRID */}
      <div className={styles.grid}>
        {/* ABOUT ME */}
        <section className={styles.card}>
          <div className={styles.cardHeader}>
            <h2 className={styles.title}>About Me</h2>
          </div>

          <div className={styles.aboutBody}>
            {profile?.imageUrl && (
              <div className={styles.imageWrapper}>
                <img src={profile.imageUrl} alt="Shivam Roy" />
              </div>
            )}
            <div className={styles.textContent}>
              <p className={styles.subtitle}>
                {profile?.description || "Profile information not added yet."}
              </p>
            </div>
          </div>
        </section>

        {/* EDUCATION */}
        <section className={styles.card}>
          <div className={styles.cardHeader}>
            <h2 className={styles.title}>Education</h2>
          </div>

          <div className={styles.educationContainer}>
            {education.length ? (
              education.map((edu) => (
                <details key={edu._id} className={styles.eduItem}>
                  <summary className={styles.eduSummary}>
                    <span>{edu.type} — {edu.schoolName}</span>
                    <span className={styles.eduChevron}>▾</span>
                  </summary>
                  <div className={styles.eduDetails}>
                    <p>
                      <strong>Duration:</strong> {edu.duration}
                    </p>
                    <p>
                      <strong>Marks:</strong> {edu.marks}
                    </p>
                  </div>
                </details>
              ))
            ) : (
              <p className={styles.noEdu}>No education data available.</p>
            )}
          </div>
        </section>
      </div>

      {/* RESEARCH & COLLABORATION INTERESTS */}
      <section className={styles.topicsSection}>
        <div className={styles.topicsHeader}>
          <h2 className={styles.topicsTitle}>Research &amp; Collaboration Interests</h2>
          <p className={styles.topicsSub}>
            Actively seeking collaborations with researchers and curious minds across these domains
          </p>
        </div>
        <div className={styles.topicsGrid}>
          {RESEARCH_TOPICS.map((topic) => (
            <span key={topic} className={styles.topicPill}>
              {topic}
            </span>
          ))}
        </div>
      </section>

      {/* POPUP NOTIFICATION */}
      {showPopup && (
        <div className={styles.popupOverlay} role="dialog" aria-modal="true" aria-label="Notification">
          <div className={styles.popupCard}>
            <div className={styles.popupTopBar}>
              <span className={styles.popupBadge}>Research Collaboration Notice</span>
              <button
                type="button"
                className={styles.popupCloseIcon}
                onClick={() => setShowPopup(false)}
                aria-label="Close notification"
              >
                ✕
              </button>
            </div>

            {popup && (
              <div
                className={styles.popupDbContent}
                dangerouslySetInnerHTML={{ __html: sanitizeHtml(popup) }}
              />
            )}

            <div className={styles.popupNoticeBox}>
              <h3 className={styles.popupNoticeTitle}>
                Looking for Research Collaborators
              </h3>
              <p className={styles.popupNoticeText}>
                Looking for collaboration with researchers and interested individuals to
                conduct research in topics related to{" "}
                <strong>
                  Bioinformatics, Theoretical &amp; Computational Biology, Chemistry,
                  Machine Learning (ML), Deep Learning (DL), Biology, Biotechnology,
                  Data Science
                </strong>
                , and related interdisciplinary fields.
              </p>
            </div>

            <div className={styles.popupActions}>
              <Link
                href="/contact"
                className={`${styles.button} ${styles.primary}`}
                onClick={() => setShowPopup(false)}
              >
                Collaborate Now
              </Link>
              <button
                type="button"
                className={styles.popupButton}
                onClick={() => setShowPopup(false)}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
