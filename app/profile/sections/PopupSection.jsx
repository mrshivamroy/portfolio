"use client";

import { useEffect, useState } from "react";
import { sanitizeHtml } from "@/lib/security";
import styles from "../admin.module.css";

const RESEARCH_TEMPLATE = `<h3>Research Collaboration</h3>
<p>Looking for collaboration with researchers and interested individuals to conduct research in topics related to <strong>Bioinformatics, Theoretical &amp; Computational Biology, Chemistry, ML, DL, Biology, Biotechnology, Data Science</strong>, and related fields.</p>`;

export default function PopupSection() {
  const [content, setContent] = useState("");
  const [isActive, setIsActive] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState({ type: "", text: "" });

  useEffect(() => {
    fetch("/api/popup")
      .then((res) => res.json())
      .then((data) => {
        if (data?.content) setContent(data.content);
        if (data?.isActive !== undefined) setIsActive(data.isActive);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  const savePopup = async () => {
    setSaving(true);
    setStatus({ type: "", text: "" });

    const res = await fetch("/api/popup", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ content, isActive }),
      credentials: "include",
    });

    setSaving(false);
    setStatus(
      res.ok
        ? { type: "ok", text: "Popup settings saved successfully" }
        : { type: "err", text: "Failed to save popup" }
    );
  };

  if (loading) return <p className="text-sm text-slate-400">Loading popup...</p>;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap justify-between items-center gap-3 border-b border-slate-700/60 pb-3">
        <h2 className="text-xl font-bold text-slate-50">Popup Notification</h2>
        <button
          type="button"
          onClick={() => setContent(RESEARCH_TEMPLATE)}
          className={styles.btnSecondary}
        >
          Insert Research Template
        </button>
      </div>

      <div>
        <label className={styles.label}>Custom Popup HTML Content</label>
        <textarea
          rows={8}
          value={content}
          onChange={(e) => setContent(e.target.value)}
          className={styles.textarea}
          placeholder="<h3>Welcome</h3><p>Important notice...</p>"
        />
      </div>

      <label className="inline-flex items-center gap-3 cursor-pointer select-none">
        <input
          type="checkbox"
          id="popupActive"
          checked={isActive}
          onChange={(e) => setIsActive(e.target.checked)}
          className="h-4 w-4 accent-sky-500 rounded"
        />
        <span className="text-sm font-medium text-slate-200">
          Show custom popup content on home page
        </span>
      </label>

      <div>
        <button
          type="button"
          onClick={savePopup}
          disabled={saving}
          className={styles.btnPrimary}
        >
          {saving ? "Saving..." : "Save Popup"}
        </button>
      </div>

      {status.text && (
        <p className={status.type === "ok" ? styles.statusOk : styles.statusErr}>
          {status.text}
        </p>
      )}

      {content && (
        <div className={`${styles.itemCard} space-y-2`}>
          <div className="flex justify-between items-center">
            <p className="text-sm font-semibold text-slate-200">Live Preview</p>
            <span
              className={`px-2.5 py-0.5 text-xs font-semibold rounded-full ${
                isActive
                  ? "bg-emerald-500/15 text-emerald-300 border border-emerald-500/30"
                  : "bg-slate-700/40 text-slate-400 border border-slate-600/40"
              }`}
            >
              {isActive ? "Active" : "Inactive"}
            </span>
          </div>
          <div
            className="text-sm text-slate-300 leading-relaxed"
            dangerouslySetInnerHTML={{ __html: sanitizeHtml(content) }}
          />
        </div>
      )}
    </div>
  );
}
