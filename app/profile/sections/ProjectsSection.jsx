"use client";

import { useEffect, useState } from "react";
import styles from "../admin.module.css";

const EMPTY_FORM = {
  imageFile: null,
  imageUrl: "",
  name: "",
  description: "",
  status: "ongoing",
  duration: "",
  toolsUsed: "",
  collaborators: "",
  links: "",
};

export default function ProjectsSection() {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState({ type: "", text: "" });
  const [editingId, setEditingId] = useState(null);
  const [filter, setFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [form, setForm] = useState(EMPTY_FORM);

  const fetchProjects = async () => {
    try {
      const res = await fetch("/api/project");
      const data = await res.json();
      setProjects(Array.isArray(data) ? data : []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProjects();
  }, []);

  const handleChange = (e) => {
    const { name, value, files } = e.target;
    if (name === "imageFile" && files && files[0]) {
      const file = files[0];
      const allowedExtensions = ["jpg", "jpeg", "png", "gif", "webp"];
      const ext = file.name.split(".").pop().toLowerCase();

      if (!allowedExtensions.includes(ext)) {
        setStatus({ type: "err", text: "Only image files (jpg, png, gif, webp) are allowed" });
        e.target.value = null;
        return;
      }

      setForm({ ...form, imageFile: file });
      setStatus({ type: "", text: "" });
    } else {
      setForm({ ...form, [name]: value });
    }
  };

  const cancelEdit = () => {
    setForm(EMPTY_FORM);
    setEditingId(null);
    setStatus({ type: "", text: "" });
  };

  const saveProject = async () => {
    if (!form.name || !form.description || !form.status || !form.duration) {
      setStatus({ type: "err", text: "Please fill all mandatory fields (*)" });
      return;
    }

    setSaving(true);
    setStatus({ type: "ok", text: editingId ? "Updating project..." : "Adding project..." });

    try {
      let imageUrl = form.imageUrl;

      if (form.imageFile) {
        if (editingId && form.imageUrl) {
          const publicRes = await fetch("/api/getPublicId", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ url: form.imageUrl }),
            credentials: "include",
          });
          const { publicId } = await publicRes.json();
          if (publicId) {
            await fetch("/api/delete/projects", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ public_id: publicId }),
              credentials: "include",
            });
          }
        }

        const cloudForm = new FormData();
        cloudForm.append("file", form.imageFile);

        const uploadRes = await fetch("/api/upload/projects", {
          method: "POST",
          body: cloudForm,
          credentials: "include",
        });
        const uploadData = await uploadRes.json();
        if (!uploadRes.ok) {
          setStatus({ type: "err", text: uploadData.error || "Image upload failed" });
          setSaving(false);
          return;
        }
        imageUrl = uploadData.url || "";
      }

      const linksArray = form.links
        .split(",")
        .map((l) => {
          const [label, url] = l.split("|").map((x) => x.trim());
          return label && url ? { label, url } : null;
        })
        .filter(Boolean);

      const payload = {
        imageUrl,
        name: form.name,
        description: form.description,
        status: form.status,
        duration: form.duration,
        tools: form.toolsUsed
          .split(",")
          .map((t) => t.trim())
          .filter(Boolean),
        collaborators: form.collaborators
          .split(",")
          .map((c) => c.trim())
          .filter(Boolean),
        links: linksArray,
      };

      const res = await fetch("/api/project", {
        method: editingId ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(editingId ? { id: editingId, ...payload } : payload),
        credentials: "include",
      });

      if (res.ok) {
        setForm(EMPTY_FORM);
        setEditingId(null);
        setStatus({ type: "ok", text: editingId ? "Project updated successfully" : "Project added successfully" });
        fetchProjects();
      } else {
        const data = await res.json();
        setStatus({ type: "err", text: data.error || "Save failed" });
      }
    } catch {
      setStatus({ type: "err", text: "Save failed" });
    } finally {
      setSaving(false);
    }
  };

  const deleteProject = async (id, imageUrl) => {
    if (!confirm("Delete this project?")) return;

    try {
      setSaving(true);
      setStatus({ type: "ok", text: "Deleting project..." });

      const dbRes = await fetch("/api/project", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id }),
        credentials: "include",
      });

      if (!dbRes.ok) {
        const data = await dbRes.json();
        setStatus({ type: "err", text: data.error || "Failed to delete from DB" });
        setSaving(false);
        return;
      }

      if (imageUrl) {
        const publicRes = await fetch("/api/getPublicId", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ url: imageUrl }),
          credentials: "include",
        });
        const { publicId } = await publicRes.json();
        if (publicId) {
          await fetch("/api/delete/projects", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ public_id: publicId }),
            credentials: "include",
          });
        }
      }

      setStatus({ type: "ok", text: "Project deleted successfully" });
      fetchProjects();
    } catch {
      setStatus({ type: "err", text: "Delete failed" });
    } finally {
      setSaving(false);
    }
  };

  const editProject = (project) => {
    setForm({
      imageFile: null,
      imageUrl: project.imageUrl || "",
      name: project.name,
      description: project.description,
      status: project.status,
      duration: project.duration,
      toolsUsed: project.tools?.join(", ") || "",
      collaborators: project.collaborators?.join(", ") || "",
      links: project.links?.map((l) => `${l.label}|${l.url}`).join(", ") || "",
    });
    setEditingId(project._id);
    setStatus({ type: "", text: "" });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const visibleProjects = projects.filter((p) => {
    const matchesStatus = filter === "all" || p.status === filter;
    const matchesQuery =
      !search.trim() ||
      p.name?.toLowerCase().includes(search.toLowerCase()) ||
      p.description?.toLowerCase().includes(search.toLowerCase());
    return matchesStatus && matchesQuery;
  });

  if (loading) return <p className="text-sm text-slate-400">Loading projects...</p>;

  return (
    <div className="space-y-10">
      {/* ADD / UPDATE FORM */}
      <div className="space-y-4">
        <div className="flex flex-wrap justify-between items-center gap-2 border-b border-slate-700/60 pb-3">
          <h2 className="text-xl font-bold text-slate-50">
            {editingId ? "Edit Project" : "Add New Project"}
          </h2>
          {editingId && (
            <button type="button" onClick={cancelEdit} className={styles.btnSecondary}>
              Cancel Edit
            </button>
          )}
        </div>

        <div>
          <label className={styles.label}>Project Cover Image</label>
          <input
            type="file"
            accept="image/*"
            onChange={handleChange}
            name="imageFile"
            className={styles.fileInput}
            disabled={saving}
          />
        </div>

        {form.imageUrl && !form.imageFile && (
          <img
            src={form.imageUrl}
            alt="Project preview"
            className="w-36 h-24 object-cover rounded-xl border border-slate-700"
          />
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className={styles.label}>Project Name *</label>
            <input
              name="name"
              value={form.name}
              onChange={handleChange}
              placeholder="Project Name"
              className={styles.input}
            />
          </div>

          <div>
            <label className={styles.label}>Status *</label>
            <select
              name="status"
              value={form.status}
              onChange={handleChange}
              className={styles.select}
            >
              <option value="ongoing">Ongoing</option>
              <option value="completed">Completed</option>
            </select>
          </div>

          <div>
            <label className={styles.label}>Duration *</label>
            <input
              name="duration"
              value={form.duration}
              onChange={handleChange}
              placeholder="e.g., Jan 2025 - Present"
              className={styles.input}
            />
          </div>

          <div>
            <label className={styles.label}>Tools / Tech Stack</label>
            <input
              name="toolsUsed"
              value={form.toolsUsed}
              onChange={handleChange}
              placeholder="Python, PyTorch, React, MongoDB"
              className={styles.input}
            />
          </div>

          <div>
            <label className={styles.label}>Collaborators</label>
            <input
              name="collaborators"
              value={form.collaborators}
              onChange={handleChange}
              placeholder="Comma separated names"
              className={styles.input}
            />
          </div>

          <div>
            <label className={styles.label}>Links (label|url, comma separated)</label>
            <input
              name="links"
              value={form.links}
              onChange={handleChange}
              placeholder="GitHub|https://github.com/..., Paper|https://..."
              className={styles.input}
            />
          </div>
        </div>

        <div>
          <label className={styles.label}>Project Description *</label>
          <textarea
            name="description"
            rows={4}
            value={form.description}
            onChange={handleChange}
            placeholder="Describe the project goals, methodology, and outcomes..."
            className={styles.textarea}
          />
        </div>

        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={saveProject}
            disabled={saving}
            className={styles.btnPrimary}
          >
            {saving
              ? editingId
                ? "Updating..."
                : "Saving..."
              : editingId
              ? "Update Project"
              : "Add Project"}
          </button>

          {editingId && (
            <button type="button" onClick={cancelEdit} className={styles.btnSecondary}>
              Cancel
            </button>
          )}
        </div>

        {status.text && (
          <p className={status.type === "ok" ? styles.statusOk : styles.statusErr}>
            {status.text}
          </p>
        )}
      </div>

      {/* LIST */}
      <div className="space-y-4">
        <div className="flex flex-wrap justify-between items-center gap-3 border-b border-slate-700/60 pb-3">
          <h2 className="text-xl font-bold text-slate-50">
            Existing Projects ({visibleProjects.length})
          </h2>

          <div className="flex flex-wrap gap-2 items-center">
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search projects..."
              className="bg-slate-900/80 border border-slate-700 rounded-lg px-3 py-1.5 text-sm text-white outline-none focus:border-sky-400"
            />
            {["all", "ongoing", "completed"].map((f) => (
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

        {visibleProjects.length === 0 && (
          <p className="text-sm text-slate-400">No matching projects found.</p>
        )}

        <div className="space-y-3">
          {visibleProjects.map((p) => (
            <div key={p._id} className={`${styles.itemCard} space-y-3`}>
              <div className="flex flex-wrap justify-between items-start gap-3">
                <div className="flex items-center gap-3 flex-wrap">
                  <p className="text-base font-bold text-slate-50">{p.name}</p>
                  <span
                    className={`px-2.5 py-0.5 text-xs font-semibold rounded-full uppercase ${
                      p.status === "completed"
                        ? "bg-emerald-500/15 text-emerald-300 border border-emerald-500/30"
                        : "bg-sky-500/15 text-sky-300 border border-sky-500/30"
                    }`}
                  >
                    {p.status}
                  </span>
                </div>

                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => editProject(p)}
                    className={styles.btnSecondary}
                    style={{ padding: "0.4rem 0.85rem", fontSize: "0.82rem" }}
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => deleteProject(p._id, p.imageUrl)}
                    className={styles.btnDanger}
                  >
                    Delete
                  </button>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row gap-4">
                {p.imageUrl && (
                  <img
                    src={p.imageUrl}
                    alt={p.name}
                    className="w-32 h-24 object-cover rounded-lg border border-slate-700 shrink-0"
                  />
                )}
                <div className="space-y-1 text-sm text-slate-300">
                  <p>{p.description}</p>
                  <p className="text-xs text-slate-400">
                    <strong className="text-slate-200">Duration:</strong> {p.duration}
                  </p>
                  {p.tools?.length > 0 && (
                    <p className="text-xs text-slate-400">
                      <strong className="text-slate-200">Tools:</strong> {p.tools.join(", ")}
                    </p>
                  )}
                  {p.collaborators?.length > 0 && (
                    <p className="text-xs text-slate-400">
                      <strong className="text-slate-200">Collaborators:</strong>{" "}
                      {p.collaborators.join(", ")}
                    </p>
                  )}
                  {p.links?.length > 0 && (
                    <div className="flex flex-wrap gap-3 pt-1 text-xs">
                      {p.links.map((l, idx) => (
                        <a
                          key={`${l.label}-${l.url}-${idx}`}
                          href={l.url}
                          target="_blank"
                          rel="noreferrer"
                          className="text-sky-400 underline hover:text-sky-300"
                        >
                          {l.label}
                        </a>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
