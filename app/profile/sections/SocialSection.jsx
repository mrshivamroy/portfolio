"use client";

import { useEffect, useState } from "react";
import styles from "../admin.module.css";

export default function SocialSection() {
  const [socials, setSocials] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState({ type: "", text: "" });

  const [form, setForm] = useState({
    name: "",
    link: "",
  });

  const fetchSocials = async () => {
    try {
      const res = await fetch("/api/social");
      const data = await res.json();
      setSocials(Array.isArray(data) ? data : []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSocials();
  }, []);

  const handleChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const addSocial = async () => {
    if (!form.name.trim() || !form.link.trim()) {
      setStatus({ type: "err", text: "Both Platform Name and Profile URL are required." });
      return;
    }

    setSaving(true);
    setStatus({ type: "", text: "" });

    const res = await fetch("/api/social", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
      credentials: "include",
    });

    setSaving(false);

    if (res.ok) {
      setForm({ name: "", link: "" });
      fetchSocials();
      setStatus({ type: "ok", text: "Social link added" });
    } else {
      setStatus({ type: "err", text: "Failed to add link" });
    }
  };

  const deleteSocial = async (id) => {
    if (!confirm("Delete this social link?")) return;

    await fetch("/api/social", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id }),
      credentials: "include",
    });

    fetchSocials();
  };

  if (loading) return <p className="text-sm text-slate-400">Loading social links...</p>;

  return (
    <div className="space-y-8">
      <div>
        <h2 className={styles.sectionTitle}>Add Social Link</h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className={styles.label}>Platform Name *</label>
            <input
              name="name"
              value={form.name}
              onChange={handleChange}
              placeholder="e.g., LinkedIn, GitHub, Google Scholar, X"
              className={styles.input}
            />
          </div>

          <div>
            <label className={styles.label}>Profile URL *</label>
            <input
              name="link"
              value={form.link}
              onChange={handleChange}
              placeholder="https://..."
              className={styles.input}
            />
          </div>
        </div>

        <div className="mt-4">
          <button
            type="button"
            onClick={addSocial}
            disabled={saving}
            className={styles.btnPrimary}
          >
            {saving ? "Saving..." : "Add Social"}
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
          Existing Social Links ({socials.length})
        </h2>

        <div className="space-y-3">
          {socials.length === 0 && (
            <p className="text-sm text-slate-400">No social links added yet.</p>
          )}

          {socials.map((s) => (
            <div
              key={s._id}
              className={`${styles.itemCard} flex flex-wrap justify-between items-center gap-4`}
            >
              <div className="space-y-1 min-w-0">
                <p className="text-sm font-bold text-slate-50">{s.name}</p>
                <a
                  href={s.link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs text-sky-400 hover:underline break-all"
                >
                  {s.link}
                </a>
              </div>

              <button
                type="button"
                onClick={() => deleteSocial(s._id)}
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
