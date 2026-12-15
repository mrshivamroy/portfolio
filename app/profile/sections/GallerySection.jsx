"use client";

import { useEffect, useState } from "react";
import styles from "../admin.module.css";

export default function GallerySection() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState({ type: "", text: "" });
  const [filter, setFilter] = useState("all");

  const [form, setForm] = useState({
    file: null,
    type: "image",
  });

  const fetchGallery = async () => {
    try {
      const res = await fetch("/api/gallery");
      const data = await res.json();
      setItems(Array.isArray(data) ? data : []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchGallery();
  }, []);

  const handleChange = (e) => {
    const { files } = e.target;
    if (files && files[0]) {
      const file = files[0];
      const allowedExtensions = [
        "jpg", "jpeg", "png", "gif", "webp",
        "mp4", "mov", "webm", "avi", "mkv",
      ];
      const ext = file.name.split(".").pop().toLowerCase();

      if (!allowedExtensions.includes(ext)) {
        setStatus({ type: "err", text: "Only image and video files are allowed" });
        e.target.value = null;
        return;
      }

      const videoExtensions = ["mp4", "mov", "webm", "avi", "mkv"];
      const type = videoExtensions.includes(ext) ? "video" : "image";

      setForm({ file, type });
      setStatus({ type: "", text: "" });
    }
  };

  const addItem = async () => {
    if (!form.file) {
      setStatus({ type: "err", text: "Please select an image or video file" });
      return;
    }

    const cloudForm = new FormData();
    cloudForm.append("file", form.file);

    try {
      setSaving(true);
      setStatus({ type: "ok", text: "Uploading media..." });

      const uploadRes = await fetch("/api/upload/gallery", {
        method: "POST",
        body: cloudForm,
      });
      const uploadData = await uploadRes.json();

      if (!uploadRes.ok) {
        setStatus({ type: "err", text: uploadData.error || "Upload failed" });
        setSaving(false);
        return;
      }

      const dbRes = await fetch("/api/gallery", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          url: uploadData.url,
          type: form.type,
        }),
      });

      if (dbRes.ok) {
        setForm({ file: null, type: "image" });
        setStatus({ type: "ok", text: "Gallery item added successfully" });
        fetchGallery();
      } else {
        const data = await dbRes.json();
        setStatus({ type: "err", text: data.error || "Failed to add to database" });
      }
    } catch {
      setStatus({ type: "err", text: "Upload failed" });
    } finally {
      setSaving(false);
    }
  };

  const deleteItem = async (id, url) => {
    if (!confirm("Delete this gallery item?")) return;

    try {
      setSaving(true);
      setStatus({ type: "ok", text: "Deleting item..." });

      const dbRes = await fetch("/api/gallery", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id }),
      });

      if (!dbRes.ok) {
        const data = await dbRes.json();
        setStatus({ type: "err", text: data.error || "Failed to delete from database" });
        setSaving(false);
        return;
      }

      const publicRes = await fetch("/api/getPublicId", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url }),
      });
      const { publicId } = await publicRes.json();

      if (publicId) {
        await fetch("/api/delete/gallery", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ public_id: publicId }),
        });
      }

      setStatus({ type: "ok", text: "Item deleted successfully" });
      fetchGallery();
    } catch {
      setStatus({ type: "err", text: "Delete failed" });
    } finally {
      setSaving(false);
    }
  };

  const visibleItems = items.filter((item) => filter === "all" || item.type === filter);

  if (loading) return <p className="text-sm text-slate-400">Loading gallery...</p>;

  return (
    <div className="space-y-8">
      <div className="space-y-4">
        <h2 className={styles.sectionTitle}>Add Gallery Media</h2>

        <div>
          <label className={styles.label}>Upload Image or Video</label>
          <input
            type="file"
            accept="image/*,video/*"
            onChange={handleChange}
            className={styles.fileInput}
            disabled={saving}
          />
          {form.file && (
            <p className="text-xs text-sky-300 mt-2">
              Selected ({form.type}): {form.file.name}
            </p>
          )}
        </div>

        <button
          type="button"
          onClick={addItem}
          disabled={saving}
          className={styles.btnPrimary}
        >
          {saving ? "Uploading..." : "Add Item"}
        </button>

        {status.text && (
          <p className={status.type === "ok" ? styles.statusOk : styles.statusErr}>
            {status.text}
          </p>
        )}
      </div>

      <div className="space-y-4">
        <div className="flex flex-wrap justify-between items-center gap-3 border-b border-slate-700/60 pb-3">
          <h2 className="text-xl font-bold text-slate-50">
            Existing Gallery ({visibleItems.length})
          </h2>

          <div className="flex gap-2">
            {["all", "image", "video"].map((f) => (
              <button
                key={f}
                type="button"
                onClick={() => setFilter(f)}
                className={`px-3 py-1.5 text-xs font-semibold rounded-lg uppercase transition-all ${
                  filter === f
                    ? "bg-sky-500 text-white"
                    : "bg-slate-900/80 text-slate-400 border border-slate-700 hover:text-white"
                }`}
              >
                {f}
              </button>
            ))}
          </div>
        </div>

        {visibleItems.length === 0 && (
          <p className="text-sm text-slate-400">No gallery items found.</p>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {visibleItems.map((item) => (
            <div key={item._id} className={`${styles.itemCard} flex flex-col gap-3`}>
              {item.type === "image" ? (
                <img
                  src={item.url}
                  alt="Gallery item"
                  className="w-full h-44 object-cover rounded-lg border border-slate-700"
                />
              ) : (
                <video
                  src={item.url}
                  controls
                  className="w-full h-44 object-cover rounded-lg border border-slate-700"
                />
              )}

              <div className="flex justify-between items-center">
                <span className="text-xs font-semibold uppercase text-sky-400">
                  {item.type}
                </span>
                <button
                  type="button"
                  onClick={() => deleteItem(item._id, item.url)}
                  disabled={saving}
                  className={styles.btnDanger}
                >
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
