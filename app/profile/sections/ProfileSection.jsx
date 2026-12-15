"use client";

import { useEffect, useState } from "react";
import styles from "../admin.module.css";

export default function ProfileSection() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState({ type: "", text: "" });

  const [form, setForm] = useState({
    imageUrl: "",
    publicId: "",
    description: "",
  });

  useEffect(() => {
    fetch("/api/profile")
      .then((res) => res.json())
      .then((data) => {
        if (data) {
          setForm({
            imageUrl: data.imageUrl || "",
            publicId: data.publicId || "",
            description: data.description || "",
          });
        }
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  const handleChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const handleFileUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const formData = new FormData();
    formData.append("file", file);

    try {
      setSaving(true);
      setStatus({ type: "", text: "" });
      const res = await fetch("/api/upload/profile", {
        method: "POST",
        body: formData,
      });
      const data = await res.json();

      if (res.ok) {
        setForm((prev) => ({
          ...prev,
          imageUrl: data.url,
          publicId: data.public_id,
        }));
        setStatus({ type: "ok", text: "Profile image uploaded. Click Save Profile to publish." });
      } else {
        setStatus({ type: "err", text: data.error || "Upload failed" });
      }
    } catch {
      setStatus({ type: "err", text: "Upload failed" });
    } finally {
      setSaving(false);
    }
  };

  const handleFileDelete = async () => {
    if (!form.imageUrl) return;
    setSaving(true);
    setStatus({ type: "", text: "" });

    try {
      const idRes = await fetch("/api/getPublicId", {
        method: "POST",
        body: JSON.stringify({ url: form.imageUrl }),
        headers: { "Content-Type": "application/json" },
      });
      const idData = await idRes.json();
      const publicId = idData.publicId;

      if (!publicId) {
        setStatus({ type: "err", text: "Cannot delete: invalid image URL" });
        return;
      }

      const res = await fetch("/api/delete/profile", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ public_id: publicId }),
      });
      const data = await res.json();

      if (res.ok) {
        setForm((prev) => ({ ...prev, imageUrl: "", publicId: "" }));
        setStatus({ type: "ok", text: "Profile image deleted. Click Save Profile to update." });
      } else {
        setStatus({ type: "err", text: data.error || "Delete failed" });
      }
    } catch {
      setStatus({ type: "err", text: "Delete failed" });
    } finally {
      setSaving(false);
    }
  };

  const saveProfile = async () => {
    setSaving(true);
    setStatus({ type: "", text: "" });

    try {
      const res = await fetch("/api/profile", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });

      setStatus(
        res.ok
          ? { type: "ok", text: "Profile saved successfully" }
          : { type: "err", text: "Failed to save profile" }
      );
    } catch {
      setStatus({ type: "err", text: "Failed to save profile" });
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <p className="text-sm text-slate-400">Loading profile...</p>;

  return (
    <div className="space-y-6">
      <h2 className={styles.sectionTitle}>Profile &amp; Bio</h2>

      <div>
        <label className={styles.label}>Profile Image</label>
        <input
          type="file"
          accept="image/*"
          onChange={handleFileUpload}
          className={styles.fileInput}
          disabled={saving}
        />
      </div>

      {form.imageUrl && (
        <div className="flex flex-wrap items-center gap-5 p-4 rounded-xl bg-slate-900/60 border border-slate-700/60">
          <img
            src={form.imageUrl}
            alt="Profile preview"
            className="w-32 h-32 object-cover rounded-xl border border-sky-400/40"
          />
          <div className="space-y-2">
            <p className="text-xs text-slate-400 break-all max-w-md">{form.imageUrl}</p>
            <button
              type="button"
              onClick={handleFileDelete}
              disabled={saving}
              className={styles.btnDanger}
            >
              Remove Image
            </button>
          </div>
        </div>
      )}

      <div>
        <div className="flex justify-between items-center mb-1">
          <label className={styles.label} style={{ marginBottom: 0 }}>
            About Me
          </label>
          <span className="text-xs text-slate-400">
            {form.description.length} characters
          </span>
        </div>
        <textarea
          name="description"
          rows={6}
          value={form.description}
          onChange={handleChange}
          className={styles.textarea}
          placeholder="Write about yourself, your research interests, and engineering experience..."
        />
      </div>

      <div className="flex items-center gap-4">
        <button
          type="button"
          onClick={saveProfile}
          disabled={saving}
          className={styles.btnPrimary}
        >
          {saving ? "Saving..." : "Save Profile"}
        </button>
      </div>

      {status.text && (
        <p className={status.type === "ok" ? styles.statusOk : styles.statusErr}>
          {status.text}
        </p>
      )}
    </div>
  );
}
