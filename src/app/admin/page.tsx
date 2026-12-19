"use client";

import ModerationPanel from "@/components/ModerationPanel";

import { useCallback, useEffect, useState } from "react";
import {
  BUCKET,
  getSupabaseClient,
  photoUrl,
  TABLE,
  type SupabaseRow,
} from "@/lib/supabase";

const CATEGORIES = [
  "Raised Beds",
  "Planting Calendars",
  "Containers",
  "By Plant",
  "How-To",
  "Seed Starting",
];

function slugify(s: string) {
  return String(s || "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

async function resizeImageFile(
  file: File,
  maxWidth = 1400
): Promise<{ blob: Blob; ext: string }> {
  return new Promise((resolve) => {
    const img = new Image();
    const objectUrl = URL.createObjectURL(file);
    img.onload = () => {
      URL.revokeObjectURL(objectUrl);
      const scale = img.width > maxWidth ? maxWidth / img.width : 1;
      const w = Math.round(img.width * scale);
      const h = Math.round(img.height * scale);
      const canvas = document.createElement("canvas");
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext("2d");
      if (!ctx) {
        resolve({
          blob: file,
          ext: file.name.split(".").pop() || "webp",
        });
        return;
      }
      ctx.drawImage(img, 0, 0, w, h);
      canvas.toBlob(
        (blob) => {
          if (blob) {
            resolve({ blob, ext: "webp" });
          } else {
            resolve({
              blob: file,
              ext: file.name.split(".").pop() || "webp",
            });
          }
        },
        "image/webp",
        0.86
      );
    };
    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      resolve({
        blob: file,
        ext: file.name.split(".").pop() || "webp",
      });
    };
    img.src = objectUrl;
  });
}

export default function AdminPage() {
  const sb = getSupabaseClient();

  const [sessionEmail, setSessionEmail] = useState<string | null>(null);
  const [checkingAuth, setCheckingAuth] = useState(true);

  // Login state
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loginError, setLoginError] = useState("");
  const [loggingIn, setLoggingIn] = useState(false);

  // List & Form state
  const [rows, setRows] = useState<SupabaseRow[]>([]);
  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");
  const [category, setCategory] = useState("Raised Beds");
  const [featuredOrder, setFeaturedOrder] = useState(0);
  const [line, setLine] = useState("");
  const [board, setBoard] = useState("Beginner Vegetables");
  const [keyword, setKeyword] = useState("");
  const [pinTitle, setPinTitle] = useState("");
  const [excerpt, setExcerpt] = useState("");
  const [imagePath, setImagePath] = useState("hero-garden.webp");
  const [altText, setAltText] = useState("");
  const [bodyJson, setBodyJson] = useState(
    JSON.stringify({ steps: [""], checklist: [""], extra: "" }, null, 2)
  );
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [formError, setFormError] = useState("");
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState("");

  function showToast(msg: string) {
    setToast(msg);
    setTimeout(() => setToast(""), 2000);
  }

  const loadList = useCallback(async () => {
    const { data } = await sb
      .from(TABLE)
      .select("*")
      .order("featured_order", { ascending: true })
      .order("created_at", { ascending: false });
    setRows((data as SupabaseRow[]) || []);
  }, [sb]);

  useEffect(() => {
    sb.auth.getSession().then(({ data }) => {
      const userEmail = data.session?.user?.email || null;
      setSessionEmail(userEmail);
      setCheckingAuth(false);
      if (userEmail) loadList();
    });
  }, [sb, loadList]);

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setLoginError("");
    setLoggingIn(true);
    const { data, error } = await sb.auth.signInWithPassword({
      email: email.trim(),
      password,
    });
    setLoggingIn(false);
    if (error) {
      setLoginError(error.message);
      return;
    }
    setPassword("");
    setSessionEmail(data.user?.email || email.trim());
    showToast("Signed in ✓");
    loadList();
  }

  async function handleLogout() {
    await sb.auth.signOut();
    setSessionEmail(null);
    setFormOpen(false);
    setEditingId(null);
  }

  function openForm(r: SupabaseRow | null) {
    setEditingId(r ? r.id : null);
    setTitle(r ? r.title : "");
    setSlug(r ? r.slug : "");
    setCategory(r?.category || "Raised Beds");
    setFeaturedOrder(r?.featured_order ?? 0);
    setLine(r?.meta?.line || "");
    setBoard(r?.meta?.board || "Beginner Vegetables");
    setKeyword(r?.meta?.keyword || "");
    setPinTitle(r?.meta?.pin_title || "");
    setExcerpt(r?.excerpt || "");
    setImagePath(r?.image_path || "hero-garden.webp");
    setAltText(r?.alt_text || "");
    setBodyJson(
      JSON.stringify(
        r?.body || { steps: [""], checklist: [""], extra: "" },
        null,
        2
      )
    );
    setPhotoFile(null);
    setFormError("");
    setFormOpen(true);
  }

  async function handleDelete(r: SupabaseRow) {
    if (!window.confirm(`Delete “${r.title}”?`)) return;
    const { error } = await sb.from(TABLE).delete().eq("id", r.id);
    if (error) {
      showToast(`Delete failed: ${error.message}`);
      return;
    }
    showToast("Deleted ✓");
    loadList();
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setFormError("");

    let bodyObj: Record<string, unknown>;
    try {
      bodyObj = JSON.parse(bodyJson || "{}");
    } catch (ex) {
      setFormError(
        `Invalid JSON in Body: ${ex instanceof Error ? ex.message : String(ex)}`
      );
      return;
    }

    const cleanSlug = slugify(slug);
    if (!cleanSlug) {
      setFormError("Slug is required.");
      return;
    }

    setSaving(true);
    try {
      let finalImgPath = imagePath.trim();
      if (photoFile) {
        const { blob, ext } = await resizeImageFile(photoFile);
        const fileName = `${cleanSlug}.${ext}`;
        const { error: uploadErr } = await sb.storage
          .from(BUCKET)
          .upload(fileName, blob, { upsert: true, contentType: blob.type });
        if (uploadErr) throw uploadErr;
        finalImgPath = fileName;
      }

      const payload = {
        slug: cleanSlug,
        title: title.trim(),
        category,
        excerpt: excerpt.trim(),
        body: bodyObj,
        image_path: finalImgPath,
        alt_text: altText.trim(),
        meta: {
          line: line.trim(),
          board: board.trim(),
          keyword: keyword.trim(),
          pin_title: pinTitle.trim(),
        },
        featured_order: Number(featuredOrder) || 0,
      };

      const { error: saveErr } = editingId
        ? await sb.from(TABLE).update(payload).eq("id", editingId)
        : await sb.from(TABLE).insert([payload]);

      if (saveErr) throw saveErr;

      setFormOpen(false);
      setEditingId(null);
      showToast("Saved ✓");
      loadList();
    } catch (ex) {
      setFormError(ex instanceof Error ? ex.message : String(ex));
    } finally {
      setSaving(false);
    }
  }

  return (
    <main className="wrap">
      <div className="adm-wrap">
        <div className="adm-card">
          <h1 style={{ marginTop: 0, marginBottom: "14px" }}>Grow Easy Admin</h1>

          {checkingAuth ? (
            <p style={{ color: "var(--ink2)" }}>Checking session…</p>
          ) : !sessionEmail ? (
            <form onSubmit={handleLogin} style={{ maxWidth: "400px" }}>
              <p style={{ color: "var(--ink2)" }}>
                Sign in with your Supabase account to add, edit, or delete
                guides.
              </p>
              {loginError && <div className="adm-err">{loginError}</div>}
              <div className="adm-field">
                <label htmlFor="adm-email">Email</label>
                <input
                  id="adm-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>
              <div className="adm-field">
                <label htmlFor="adm-password">Password</label>
                <input
                  id="adm-password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
              </div>
              <button type="submit" className="adm-btn" disabled={loggingIn}>
                {loggingIn ? "Signing in…" : "Sign in"}
              </button>
            </form>
          ) : (
            <div>
              <div className="adm-head">
                <span style={{ fontWeight: 600 }}>
                  Signed in as {sessionEmail}
                </span>
                <div className="adm-btns">
                  <button
                    type="button"
                    className="adm-btn"
                    onClick={() => openForm(null)}
                  >
                    + Add guide
                  </button>
                  <button
                    type="button"
                    className="adm-btn ghost"
                    onClick={handleLogout}
                  >
                    Sign out
                  </button>
                </div>
              </div>

              {formOpen && (
                <form className="adm-card" onSubmit={handleSave}>
                  <h2 style={{ marginTop: 0, marginBottom: "14px" }}>
                    {editingId ? "Edit guide" : "Add guide"}
                  </h2>
                  {formError && <div className="adm-err">{formError}</div>}
                  <div className="adm-grid2">
                    <div className="adm-field">
                      <label htmlFor="af-title">Title</label>
                      <input
                        id="af-title"
                        type="text"
                        value={title}
                        onChange={(e) => {
                          const v = e.target.value;
                          setTitle(v);
                          if (editingId === null) setSlug(slugify(v));
                        }}
                        required
                      />
                    </div>
                    <div className="adm-field">
                      <label htmlFor="af-slug">Slug</label>
                      <input
                        id="af-slug"
                        type="text"
                        value={slug}
                        onChange={(e) => setSlug(e.target.value)}
                        required
                      />
                    </div>
                  </div>
                  <div className="adm-grid2">
                    <div className="adm-field">
                      <label htmlFor="af-cat">Category</label>
                      <select
                        id="af-cat"
                        value={category}
                        onChange={(e) => setCategory(e.target.value)}
                      >
                        {CATEGORIES.map((c) => (
                          <option key={c} value={c}>
                            {c}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="adm-field">
                      <label htmlFor="af-order">Featured order</label>
                      <input
                        id="af-order"
                        type="number"
                        value={featuredOrder}
                        onChange={(e) =>
                          setFeaturedOrder(parseInt(e.target.value, 10) || 0)
                        }
                      />
                    </div>
                  </div>
                  <div className="adm-grid2">
                    <div className="adm-field">
                      <label htmlFor="af-line">Card subtitle (line)</label>
                      <input
                        id="af-line"
                        type="text"
                        value={line}
                        onChange={(e) => setLine(e.target.value)}
                        placeholder="Cool season · Free chart"
                      />
                    </div>
                    <div className="adm-field">
                      <label htmlFor="af-board">Pinterest board</label>
                      <input
                        id="af-board"
                        type="text"
                        value={board}
                        onChange={(e) => setBoard(e.target.value)}
                        placeholder="Beginner Vegetables"
                      />
                    </div>
                  </div>
                  <div className="adm-grid2">
                    <div className="adm-field">
                      <label htmlFor="af-kw">Search phrase (keyword)</label>
                      <input
                        id="af-kw"
                        type="text"
                        value={keyword}
                        onChange={(e) => setKeyword(e.target.value)}
                      />
                    </div>
                    <div className="adm-field">
                      <label htmlFor="af-pin">Pin title</label>
                      <input
                        id="af-pin"
                        type="text"
                        value={pinTitle}
                        onChange={(e) => setPinTitle(e.target.value)}
                      />
                    </div>
                  </div>
                  <div className="adm-field">
                    <label htmlFor="af-desc">Description (excerpt)</label>
                    <textarea
                      id="af-desc"
                      rows={2}
                      value={excerpt}
                      onChange={(e) => setExcerpt(e.target.value)}
                    />
                  </div>
                  <div className="adm-grid2">
                    <div className="adm-field">
                      <label htmlFor="af-photo">
                        Upload photo (optional, auto-resized to WebP)
                      </label>
                      <input
                        id="af-photo"
                        type="file"
                        accept="image/*"
                        onChange={(e) =>
                          setPhotoFile(e.target.files?.[0] || null)
                        }
                      />
                    </div>
                    <div className="adm-field">
                      <label htmlFor="af-imgpath">
                        Image filename in bucket
                      </label>
                      <input
                        id="af-imgpath"
                        type="text"
                        value={imagePath}
                        onChange={(e) => setImagePath(e.target.value)}
                        placeholder="hero-garden.webp"
                      />
                    </div>
                  </div>
                  <div className="adm-field">
                    <label htmlFor="af-alt">Alt text</label>
                    <input
                      id="af-alt"
                      type="text"
                      value={altText}
                      onChange={(e) => setAltText(e.target.value)}
                    />
                  </div>
                  <div className="adm-field">
                    <label htmlFor="af-body">
                      Body JSON ({`{steps, checklist, extra}`})
                    </label>
                    <textarea
                      id="af-body"
                      rows={8}
                      value={bodyJson}
                      onChange={(e) => setBodyJson(e.target.value)}
                    />
                  </div>
                  <div className="adm-btns">
                    <button type="submit" className="adm-btn" disabled={saving}>
                      {saving ? "Saving…" : "Save guide"}
                    </button>
                    <button
                      type="button"
                      className="adm-btn ghost"
                      onClick={() => {
                        setFormOpen(false);
                        setEditingId(null);
                      }}
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              )}

              <div>
                {rows.map((r) => (
                  <div key={r.id} className="adm-row">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={photoUrl(r.image_path)} alt="" />
                    <div className="adm-info">
                      <b>{r.title}</b>
                      <span>
                        {r.category} · order {r.featured_order ?? 0}
                      </span>
                    </div>
                    <div className="adm-btns">
                      <button
                        type="button"
                        className="adm-btn ghost sm"
                        onClick={() => openForm(r)}
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        className="adm-btn danger sm"
                        onClick={() => handleDelete(r)}
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
          <ModerationPanel site="grow-easy" />
        </div>
      </div>

      <div className={`toast${toast ? " show" : ""}`} role="status">
        {toast}
      </div>
    </main>
  );
}
