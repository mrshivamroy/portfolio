"use client";

import { useEffect, useState } from "react";
import styles from "../admin.module.css";

export default function EducationSection() {
  const [educations, setEducations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState({ type: "", text: "" });

  const [form, setForm] = useState({
    type: "",
    duration: "",
    schoolName: "",
    marks: "",
  });

  const fetchEducation = async () => {
    try {
      const res = await fetch("/api/education");
      const data = await res.json();
      setEducations(Array.isArray(data) ? data : []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEducation();
  }, []);

  const handleChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const addEducation = async () => {
    if (!form.type.trim() || !form.schoolName.trim()) {
      setStatus({ type: "err", text: "Degree/Type and School/College Name are required." });
      return;
    }

    setSaving(true);
    setStatus({ type: "", text: "" });

    const res = await fetch("/api/education", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
      credentials: "include",
    });

    setSaving(false);

    if (res.ok) {
      setForm({ type: "", duration: "", schoolName: "", marks: "" });
      fetchEducation();
      setStatus({ type: "ok", text: "Education added successfully!" });
    } else {
      setStatus({ type: "err", text: "Failed to add education" });
    }
  };

  const deleteEducation = async (id) => {
    if (!confirm("Delete this education entry?")) return;

    await fetch("/api/education", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id }),
      credentials: "include",
    });

    fetchEducation();
  };

  if (loading) return <p className="text-sm text-slate-400">Loading education...</p>;

  return (
    <div className="space-y-8">
      <div>
        <h2 className={styles.sectionTitle}>Add Education</h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className={styles.label}>Degree / Level *</label>
            <input
              name="type"
              value={form.type}
              onChange={handleChange}
              placeholder="e.g., B.Sc / B.Tech / HS"
              className={styles.input}
            />
          </div>

          <div>
            <label className={styles.label}>Duration</label>
            <input
              name="duration"
              value={form.duration}
              onChange={handleChange}
              placeholder="e.g., 2021 - 2025"
              className={styles.input}
            />
          </div>

          <div>
            <label className={styles.label}>Institution Name *</label>
            <input
              name="schoolName"
              value={form.schoolName}
              onChange={handleChange}
              placeholder="School / College / University"
              className={styles.input}
            />
          </div>

          <div>
            <label className={styles.label}>Marks / CGPA</label>
            <input
              name="marks"
              value={form.marks}
              onChange={handleChange}
              placeholder="e.g., 9.2 CGPA / 95%"
              className={styles.input}
            />
          </div>
        </div>

        <div className="mt-4">
          <button
            type="button"
            onClick={addEducation}
            disabled={saving}
            className={styles.btnPrimary}
          >
            {saving ? "Saving..." : "Add Education"}
          </button>
        </div>

        {status.text && (
          <p className={`mt-4 ${status.type === "ok" ? styles.statusOk : styles.statusErr}`}>
            {status.text}
          </p>
        )}
      </div>

      <div>
        <h2 className={styles.sectionTitle}>
          Existing Education ({educations.length})
        </h2>

        <div className="space-y-3">
          {educations.length === 0 && (
            <p className="text-sm text-slate-400">No education entries yet.</p>
          )}

          {educations.map((edu) => (
            <div
              key={edu._id}
              className={`${styles.itemCard} flex flex-wrap justify-between items-center gap-4`}
            >
              <div className="space-y-1">
                <h3 className="text-base font-bold text-slate-50">{edu.type}</h3>
                <p className="text-sm text-slate-300">{edu.schoolName}</p>
                <div className="flex flex-wrap gap-4 text-xs text-sky-400 pt-1">
                  {edu.duration && <span>Duration: {edu.duration}</span>}
                  {edu.marks && <span>Marks: {edu.marks}</span>}
                </div>
              </div>

              <button
                type="button"
                onClick={() => deleteEducation(edu._id)}
                className={styles.btnDanger}
              >
                Delete
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
