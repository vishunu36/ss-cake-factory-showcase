import { useCallback, useEffect, useState } from "react";
import { supabase } from "../lib/supabase";
import "./AdminManagement.css";

const blankContent = { slug: "", title: "", body: "", published: false };

export default function AdminContent() {
  const [entries, setEntries] = useState([]);
  const [entry, setEntry] = useState(blankContent);
  const [editingSlug, setEditingSlug] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");

  const loadContent = useCallback(async () => {
    const { data, error } = await supabase
      .from("sscf_site_content")
      .select("slug, title, body, published, updated_at")
      .order("slug");
    if (error) {
      console.error("Could not load website content:", error);
      setMessage("Website content could not be loaded. Check database access and try again.");
      return;
    }
    setEntries(data || []);
  }, []);

  useEffect(() => {
    let active = true;
    const startLoading = async () => {
      await Promise.resolve();
      await loadContent();
      if (active) setLoading(false);
    };
    void startLoading();
    return () => {
      active = false;
    };
  }, [loadContent]);

  const saveContent = async (event) => {
    event.preventDefault();
    setMessage("");
    setSaving(true);
    const changes = {
      slug: entry.slug.trim().toLowerCase().replace(/[^a-z0-9-]+/g, "-").replace(/^-|-$/g, ""),
      title: entry.title.trim(),
      body: entry.body,
      published: entry.published,
      updated_at: new Date().toISOString(),
    };

    try {
      if (!changes.slug) throw new Error("Enter a content key containing letters or numbers.");
      const { error } = await supabase.from("sscf_site_content").upsert(changes, { onConflict: "slug" });
      if (error) throw error;
      setMessage("Website content saved.");
      setEntry(blankContent);
      setEditingSlug(null);
      await loadContent();
    } catch (error) {
      console.error("Could not save website content:", error);
      setMessage(error instanceof Error ? error.message : "Website content could not be saved.");
    } finally {
      setSaving(false);
    }
  };

  const deleteContent = async (item) => {
    if (!window.confirm(`Delete "${item.title}"? This cannot be undone.`)) return;
    const { error } = await supabase.from("sscf_site_content").delete().eq("slug", item.slug);
    if (error) {
      console.error("Could not delete website content:", error);
      setMessage("Website content could not be deleted.");
      return;
    }
    setMessage("Website content deleted.");
    await loadContent();
  };

  if (loading) return <p className="admin-management__status">Loading website content...</p>;

  return (
    <main className="admin-management">
      <header className="admin-management__header">
        <h1>Website content</h1>
        <p>Manage published messages and text content used by the site.</p>
      </header>
      <form className="admin-management__form" onSubmit={saveContent}>
        <h2>{entry.slug ? `Edit: ${entry.slug}` : "Add or edit content"}</h2>
        <div className="admin-management__fields">
          <label>
            Content key
            <input value={entry.slug} onChange={(event) => setEntry({ ...entry, slug: event.target.value })} required maxLength={100} placeholder="about-us" disabled={Boolean(editingSlug)} />
          </label>
          <label>
            Title
            <input value={entry.title} onChange={(event) => setEntry({ ...entry, title: event.target.value })} required maxLength={200} />
          </label>
          <label className="admin-management__wide">
            Body
            <textarea rows="6" value={entry.body} onChange={(event) => setEntry({ ...entry, body: event.target.value })} />
          </label>
          <label className="admin-management__check">
            <input type="checkbox" checked={entry.published} onChange={(event) => setEntry({ ...entry, published: event.target.checked })} />
            Published
          </label>
        </div>
        <div className="admin-management__actions">
          <button type="submit" disabled={saving}>{saving ? "Saving..." : "Save content"}</button>
          <button type="button" className="admin-management__secondary" onClick={() => { setEntry(blankContent); setEditingSlug(null); }}>Clear form</button>
        </div>
        {message && <p className="admin-management__message" role="status">{message}</p>}
      </form>
      <section className="admin-management__list" aria-labelledby="content-heading">
        <h2 id="content-heading">Saved content ({entries.length})</h2>
        {entries.length === 0 && <p>No content entries yet.</p>}
        {entries.map((item) => (
          <article className="admin-management__row" key={item.slug}>
            <div>
              <h3>{item.title}</h3>
              <p>{item.slug} · {item.published ? "Published" : "Draft"}</p>
              <p>{item.body}</p>
            </div>
            <div className="admin-management__actions">
              <button type="button" className="admin-management__secondary" onClick={() => { setEntry({ slug: item.slug, title: item.title, body: item.body, published: item.published }); setEditingSlug(item.slug); }}>Edit</button>
              <button type="button" className="admin-management__danger" onClick={() => deleteContent(item)}>Delete</button>
            </div>
          </article>
        ))}
      </section>
    </main>
  );
}
