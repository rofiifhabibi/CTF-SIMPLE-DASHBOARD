
import { useCallback, useEffect, useState } from "react";
import type { AdminChallenge, Attachment, CTFEvent, Clue, Difficulty, FlagType } from "@/lib/types";
import { useNotifications } from "@/components/notifications";
import { SoundToggle } from "@/components/sound-toggle";
import { FirstBloodBadge } from "@/components/first-blood-badge";
import { BloodDrop, Bulb, Lock, Paperclip, Plus, Signal, Wrench } from "@/components/icons";
import { MisteriTypography } from "@/components/misteri";

export default function AdminPage() {
  const [authed, setAuthed] = useState<boolean | null>(null);

  useEffect(() => {
    fetch("/api/admin/me", { cache: "no-store" })
      .then((r) => r.json())
      .then((d) => setAuthed(!!d.isAdmin))
      .catch(() => setAuthed(false));
  }, []);

  if (authed === null) return <main className="p-8 text-ink-soft">Memuat...</main>;
  if (!authed) return <AdminLogin onSuccess={() => setAuthed(true)} />;
  return <AdminPanel onLogout={() => setAuthed(false)} />;
}

function AdminLogin({ onSuccess }: { onSuccess: () => void }) {
  const [secret, setSecret] = useState("");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setErr("");
    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ secret }),
      });
      if (res.ok) onSuccess();
      else setErr(res.status === 429 ? "Terlalu banyak percobaan. Tunggu sebentar." : "Secret admin salah.");
    } catch {
      setErr("Gagal login.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="mx-auto flex min-h-screen max-w-md flex-col items-center justify-center px-6">
      <form onSubmit={submit} className="w-full rounded-3xl border-2 border-ink/10 bg-paper p-8 text-center shadow-chunky">
        <div className="text-ink-soft"><Lock size={52} /></div>
        <h1 className="mt-2 font-display text-2xl font-bold text-ink">Admin Area</h1>
        <p className="mt-1 text-sm text-ink-soft">Masuk dengan secret admin (server).</p>
        <input
          type="password"
          value={secret}
          onChange={(e) => setSecret(e.target.value)}
          placeholder="ADMIN_SECRET"
          className="mt-5 w-full rounded-2xl border-2 border-ink/15 bg-cream px-4 py-3 text-center"
          autoComplete="off"
        />
        <button type="submit" disabled={busy} className="mt-3 w-full rounded-2xl border-2 border-ink/20 bg-coral px-4 py-3 font-display font-bold text-white shadow-chunky hover:opacity-90 disabled:opacity-60">
          {busy ? "Memeriksa..." : "Masuk Admin"}
        </button>
        {err && <p role="alert" className="mt-2 text-sm font-bold text-coral">{err}</p>}
      </form>
    </main>
  );
}

/* ---------------- Admin Panel ---------------- */
function AdminPanel({ onLogout }: { onLogout: () => void }) {
  const [challenges, setChallenges] = useState<AdminChallenge[]>([]);
  const [loading, setLoading] = useState(true);
  const { events } = useNotifications();

  const reload = useCallback(async () => {
    const res = await fetch("/api/admin/challenges", { cache: "no-store" });
    if (res.ok) {
      const data = (await res.json()) as { challenges: AdminChallenge[] };
      setChallenges(data.challenges);
    }
    setLoading(false);
  }, []);

  useEffect(() => { void reload(); }, [reload]);

  async function logout() {
    await fetch("/api/admin/logout", { method: "POST" });
    onLogout();
  }

  return (
    <main className="mx-auto max-w-5xl px-4 py-6">
      <header className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <MisteriTypography variant="typography-display" className="flex items-center gap-2 text-xl"><Wrench size={24} /> Admin Panel</MisteriTypography>
          <p className="text-sm text-ink-soft">Buat & kelola challenge, attachment, clue. Pemenang first blood tetap.</p>
        </div>
        <div className="flex items-center gap-3">
          <SoundToggle />
          <button onClick={logout} className="rounded-2xl border-2 border-ink/20 bg-paper px-3 py-2 font-bold shadow-chunky-sm hover:opacity-90">Keluar</button>
        </div>
      </header>

      <CreateChallenge onCreated={reload} />

      <section className="mt-8">
        <h2 className="mb-3 font-display text-lg font-bold text-ink">Daftar Challenge</h2>
        {loading ? <p className="text-ink-soft">Memuat...</p> : challenges.length === 0 ? (
          <p className="text-ink-soft">Belum ada challenge.</p>
        ) : (
          <div className="space-y-4">
            {challenges.map((c) => <ChallengeEditor key={c.id} challenge={c} onChanged={reload} />)}
          </div>
        )}
      </section>

      <section className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-2">
        <FirstBloodPanel />
        <FeedPanel events={events} />
      </section>
    </main>
  );
}

/* ---------------- Create ---------------- */
const EMPTY_FORM = {
  title: "", slug: "", description: "", category: "Misc", difficulty: "easy" as Difficulty,
  points: "" as string, flag: "", flagType: "case_insensitive" as FlagType, isActive: true, releaseAt: "",
};

function CreateChallenge({ onCreated }: { onCreated: () => void }) {
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ ...EMPTY_FORM });
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true); setErr("");
    try {
      const res = await fetch("/api/admin/challenges", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: form.title, slug: form.slug || undefined, description: form.description, category: form.category,
          difficulty: form.difficulty, points: form.points === "" ? null : Number(form.points), flag: form.flag,
          flagType: form.flagType, isActive: form.isActive, releaseAt: form.releaseAt ? new Date(form.releaseAt).toISOString() : null,
        }),
      });
      if (res.ok) { setForm({ ...EMPTY_FORM }); setOpen(false); onCreated(); }
      else { const d = await res.json(); setErr(d.error ?? "Gagal membuat challenge."); }
    } catch { setErr("Gagal membuat challenge."); }
    finally { setBusy(false); }
  }

  return (
    <section className="rounded-3xl border-2 border-ink/10 bg-paper p-5 shadow-chunky-sm">
      <div className="flex items-center justify-between">
        <h2 className="flex items-center gap-2 font-display text-lg font-bold text-ink"><Plus size={20} /> Buat Challenge</h2>
        <button onClick={() => setOpen((o) => !o)} className="rounded-xl bg-mint px-3 py-1.5 font-bold text-ink shadow-chunky-sm">{open ? "Tutup" : "Buka form"}</button>
      </div>
      {open && (
        <form onSubmit={submit} className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
          <Field label="Judul *"><input required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className={inputCls} /></Field>
          <Field label="Slug (opsional)"><input value={form.slug} onChange={(e) => setForm({ ...form, slug: e.target.value })} placeholder="auto dari judul" className={inputCls} /></Field>
          <Field label="Kategori"><input value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} className={inputCls} /></Field>
          <Field label="Difficulty">
            <select value={form.difficulty} onChange={(e) => setForm({ ...form, difficulty: e.target.value as Difficulty })} className={inputCls}>
              <option value="easy">easy</option><option value="medium">medium</option><option value="hard">hard</option>
            </select>
          </Field>
          <Field label="Poin (opsional)"><input type="number" min={0} value={form.points} onChange={(e) => setForm({ ...form, points: e.target.value })} className={inputCls} /></Field>
          <Field label="Flag *"><input required value={form.flag} onChange={(e) => setForm({ ...form, flag: e.target.value })} placeholder="firstblood{...}" className={inputCls + " font-mono"} /></Field>
          <Field label="Tipe flag">
            <select value={form.flagType} onChange={(e) => setForm({ ...form, flagType: e.target.value as FlagType })} className={inputCls}>
              <option value="case_insensitive">case_insensitive</option><option value="exact">exact</option>
            </select>
          </Field>
          <Field label="Rilis (opsional)"><input type="datetime-local" value={form.releaseAt} onChange={(e) => setForm({ ...form, releaseAt: e.target.value })} className={inputCls} /></Field>
          <Field label="Deskripsi / info" full><textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} rows={3} className={inputCls} /></Field>
          <label className="flex items-center gap-2 text-sm font-bold text-ink"><input type="checkbox" checked={form.isActive} onChange={(e) => setForm({ ...form, isActive: e.target.checked })} /> Aktif</label>
          <div className="sm:col-span-2">
            <button type="submit" disabled={busy} className="rounded-2xl border-2 border-ink/20 bg-coral px-4 py-2 font-display font-bold text-white shadow-chunky-sm hover:opacity-90 disabled:opacity-60">{busy ? "Menyimpan..." : "Simpan Challenge"}</button>
            {err && <p role="alert" className="mt-2 text-sm font-bold text-coral">{err}</p>}
          </div>
        </form>
      )}
    </section>
  );
}

/* ---------------- Edit ---------------- */
function ChallengeEditor({ challenge, onChanged }: { challenge: AdminChallenge; onChanged: () => void }) {
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({
    title: challenge.title, description: challenge.description, category: challenge.category, difficulty: challenge.difficulty,
    points: challenge.points == null ? "" : String(challenge.points), flagType: challenge.flagType, isActive: challenge.isActive,
    releaseAt: challenge.releaseAt ? challenge.releaseAt.slice(0, 16) : "", slug: challenge.slug, flag: "",
  });
  const [clues, setClues] = useState<Clue[]>([]);
  const [attachments, setAttachments] = useState<Attachment[]>([]);
  const [fb, setFb] = useState<import("@/lib/types").FirstBlood | null>(null);
  const [err, setErr] = useState("");

  const loadDetail = useCallback(async () => {
    const res = await fetch(`/api/admin/challenges/${challenge.id}`, { cache: "no-store" });
    if (res.ok) {
      const d = await res.json();
      setClues(d.clues ?? []); setAttachments(d.attachments ?? []);
    }
    const fbRes = await fetch(`/api/challenges/${challenge.id}/first-blood`, { cache: "no-store" });
    if (fbRes.ok) { const f = await fbRes.json(); setFb(f.firstBlood ?? null); }
  }, [challenge.id]);

  useEffect(() => { if (open) void loadDetail(); }, [open, loadDetail]);

  async function save() {
    setErr("");
    const res = await fetch(`/api/admin/challenges/${challenge.id}`, {
      method: "PATCH", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: form.title, description: form.description, category: form.category, difficulty: form.difficulty,
        points: form.points === "" ? null : Number(form.points), flagType: form.flagType, isActive: form.isActive,
        releaseAt: form.releaseAt ? new Date(form.releaseAt).toISOString() : null, slug: form.slug,
        ...(form.flag.trim() ? { flag: form.flag } : {}),
      }),
    });
    if (res.ok) { setForm({ ...form, flag: "" }); onChanged(); void loadDetail(); }
    else { const d = await res.json(); setErr(d.error ?? "Gagal menyimpan."); }
  }

  async function remove() {
    if (!confirm(`Hapus challenge "${challenge.title}"? Tindakan ini tidak bisa dibatalkan.`)) return;
    const res = await fetch(`/api/admin/challenges/${challenge.id}`, { method: "DELETE" });
    if (res.ok) onChanged();
  }

  return (
    <div className="rounded-3xl border-2 border-ink/10 bg-paper p-4 shadow-chunky-sm">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="font-display font-bold text-ink">{challenge.title} <span className="text-xs text-ink-soft">/{challenge.slug}</span></p>
          <div className="mt-1 flex flex-wrap gap-2 text-xs">
            <span className="rounded-full bg-sky px-2 py-0.5 font-bold">{challenge.category}</span>
            <span className={`rounded-full px-2 py-0.5 font-bold ${challenge.isActive ? "bg-success" : "bg-error"}`}>{challenge.isActive ? "Aktif" : "Nonaktif"}</span>
            <FirstBloodBadge firstBlood={fb} />
          </div>
        </div>
        <div className="flex gap-2">
          <button onClick={() => setOpen((o) => !o)} className="rounded-xl bg-mint px-3 py-1.5 text-sm font-bold shadow-chunky-sm">{open ? "Tutup" : "Edit"}</button>
          <button onClick={remove} className="rounded-xl bg-error px-3 py-1.5 text-sm font-bold shadow-chunky-sm">Hapus</button>
        </div>
      </div>

      {open && (
        <div className="mt-4 space-y-4">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <Field label="Judul"><input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className={inputCls} /></Field>
            <Field label="Slug"><input value={form.slug} onChange={(e) => setForm({ ...form, slug: e.target.value })} className={inputCls} /></Field>
            <Field label="Kategori"><input value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} className={inputCls} /></Field>
            <Field label="Difficulty">
              <select value={form.difficulty} onChange={(e) => setForm({ ...form, difficulty: e.target.value as Difficulty })} className={inputCls}>
                <option value="easy">easy</option><option value="medium">medium</option><option value="hard">hard</option>
              </select>
            </Field>
            <Field label="Poin"><input type="number" min={0} value={form.points} onChange={(e) => setForm({ ...form, points: e.target.value })} className={inputCls} /></Field>
            <Field label="Tipe flag">
              <select value={form.flagType} onChange={(e) => setForm({ ...form, flagType: e.target.value as FlagType })} className={inputCls}>
                <option value="case_insensitive">case_insensitive</option><option value="exact">exact</option>
              </select>
            </Field>
            <Field label="Rilis"><input type="datetime-local" value={form.releaseAt} onChange={(e) => setForm({ ...form, releaseAt: e.target.value })} className={inputCls} /></Field>
            <Field label="Flag baru (kosongkan = tidak ubah)"><input value={form.flag} onChange={(e) => setForm({ ...form, flag: e.target.value })} placeholder="•••••" className={inputCls + " font-mono"} /></Field>
            <Field label="Deskripsi" full><textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} rows={3} className={inputCls} /></Field>
            <label className="flex items-center gap-2 text-sm font-bold text-ink"><input type="checkbox" checked={form.isActive} onChange={(e) => setForm({ ...form, isActive: e.target.checked })} /> Aktif</label>
          </div>
          <div className="flex gap-2">
            <button onClick={save} className="rounded-2xl border-2 border-ink/20 bg-coral px-4 py-2 font-display font-bold text-white shadow-chunky-sm hover:opacity-90">Simpan Perubahan</button>
            {err && <p role="alert" className="self-center text-sm font-bold text-coral">{err}</p>}
          </div>

          <AttachmentManager challengeId={challenge.id} attachments={attachments} onChanged={() => { void loadDetail(); onChanged(); }} />
          <ClueManager challengeId={challenge.id} clues={clues} onChanged={() => { void loadDetail(); onChanged(); }} />
        </div>
      )}
    </div>
  );
}

/* ---------------- Attachments ---------------- */
function AttachmentManager({ challengeId, attachments, onChanged }: { challengeId: string; attachments: Attachment[]; onChanged: () => void }) {
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);

  async function upload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setBusy(true); setErr("");
    try {
      const fd = new FormData(); fd.append("file", file);
      const res = await fetch(`/api/admin/challenges/${challengeId}/attachments`, { method: "POST", body: fd });
      if (res.ok) onChanged(); else { const d = await res.json(); setErr(d.error ?? "Gagal unggah."); }
    } catch { setErr("Gagal unggah."); }
    finally { setBusy(false); e.target.value = ""; }
  }

  async function remove(aid: string) {
    const res = await fetch(`/api/admin/attachments/${aid}`, { method: "DELETE" });
    if (res.ok) onChanged();
  }

  return (
    <div className="rounded-2xl border-2 border-ink/10 bg-cream p-3">
      <h4 className="mb-2 flex items-center gap-2 font-display font-bold text-ink"><Paperclip size={18} /> Attachment</h4>
      <ul className="mb-2 space-y-1">
        {attachments.length === 0 && <li className="text-xs text-ink-soft">Belum ada attachment.</li>}
        {attachments.map((a) => (
          <li key={a.id} className="flex items-center justify-between gap-2 rounded-xl bg-paper px-2 py-1 text-sm">
            <span className="truncate font-mono text-xs">{a.filename}</span>
            <span className="flex items-center gap-2">
              <a href={a.url} download={a.filename} className="text-xs font-bold text-coral underline">unduh</a>
              <button onClick={() => remove(a.id)} className="rounded bg-error px-2 py-0.5 text-xs font-bold">hapus</button>
            </span>
          </li>
        ))}
      </ul>
      <input type="file" onChange={upload} disabled={busy} className="text-xs" />
      {busy && <span className="ml-2 text-xs">Mengunggah...</span>}
      {err && <p role="alert" className="mt-1 text-xs font-bold text-coral">{err}</p>}
    </div>
  );
}

/* ---------------- Clues ---------------- */
function ClueManager({ challengeId, clues, onChanged }: { challengeId: string; clues: Clue[]; onChanged: () => void }) {
  const [content, setContent] = useState("");
  const [editing, setEditing] = useState<string | null>(null);
  const [editText, setEditText] = useState("");

  async function add(e: React.FormEvent) {
    e.preventDefault();
    if (!content.trim()) return;
    const res = await fetch(`/api/admin/challenges/${challengeId}/clues`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ content }) });
    if (res.ok) { setContent(""); onChanged(); }
  }
  async function saveEdit(cid: string) {
    const res = await fetch(`/api/admin/clues/${cid}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ content: editText }) });
    if (res.ok) { setEditing(null); onChanged(); }
  }
  async function remove(cid: string) {
    const res = await fetch(`/api/admin/clues/${cid}`, { method: "DELETE" });
    if (res.ok) onChanged();
  }

  return (
    <div className="rounded-2xl border-2 border-ink/10 bg-cream p-3">
      <h4 className="mb-2 flex items-center gap-2 font-display font-bold text-ink"><Bulb size={18} /> Clue</h4>
      <ul className="mb-2 space-y-1">
        {clues.length === 0 && <li className="text-xs text-ink-soft">Belum ada clue.</li>}
        {clues.map((c) => (
          <li key={c.id} className="rounded-xl bg-paper px-2 py-1 text-sm">
            {editing === c.id ? (
              <div className="flex gap-1">
                <input value={editText} onChange={(e) => setEditText(e.target.value)} className={inputCls} />
                <button onClick={() => saveEdit(c.id)} className="rounded bg-success px-2 text-xs font-bold">simpan</button>
                <button onClick={() => setEditing(null)} className="rounded bg-paper px-2 text-xs font-bold">batal</button>
              </div>
            ) : (
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs">{c.content}</span>
                <span className="flex shrink-0 gap-1">
                  <button onClick={() => { setEditing(c.id); setEditText(c.content); }} className="rounded bg-mint px-2 py-0.5 text-xs font-bold">edit</button>
                  <button onClick={() => remove(c.id)} className="rounded bg-error px-2 py-0.5 text-xs font-bold">hapus</button>
                </span>
              </div>
            )}
          </li>
        ))}
      </ul>
      <form onSubmit={add} className="flex gap-1">
        <input value={content} onChange={(e) => setContent(e.target.value)} placeholder="Tambah clue..." className={inputCls} />
        <button type="submit" className="rounded bg-coral px-3 py-1 text-xs font-bold text-white">tambah</button>
      </form>
    </div>
  );
}

/* ---------------- First blood & feed (admin) ---------------- */
function FirstBloodPanel() {
  const [rows, setRows] = useState<{ challengeId: string; title: string; firstBlood: { userName: string; solvedAt: string } | null }[]>([]);
  useEffect(() => {
    fetch("/api/admin/solves", { cache: "no-store" }).then((r) => r.json()).then((d) => setRows(d.firstBlood ?? [])).catch(() => {});
  }, []);
  return (
    <section className="rounded-3xl border-2 border-ink/10 bg-paper p-4 shadow-chunky-sm">
      <h3 className="mb-2 flex items-center gap-2 font-display font-bold text-ink"><BloodDrop size={18} /> First Blood (admin)</h3>
      <ul className="space-y-1 text-sm">
        {rows.length === 0 && <li className="text-ink-soft">Belum ada data.</li>}
        {rows.map((r) => (
          <li key={r.challengeId} className="flex items-center justify-between gap-2 rounded-xl bg-cream px-2 py-1">
            <span className="truncate font-bold">{r.title}</span>
            {r.firstBlood ? <span className="inline-flex items-center gap-1 text-xs"><BloodDrop size={13} /> {r.firstBlood.userName}</span> : <span className="text-xs text-ink-soft">belum ada</span>}
          </li>
        ))}
      </ul>
    </section>
  );
}

function FeedPanel({ events }: { events: CTFEvent[] }) {
  return (
    <section className="rounded-3xl border-2 border-ink/10 bg-paper p-4 shadow-chunky-sm">
      <h3 className="mb-2 flex items-center gap-2 font-display font-bold text-ink"><Signal size={18} /> Feed (live)</h3>
      <ul className="max-h-72 space-y-1 overflow-y-auto text-xs">
        {events.length === 0 && <li className="text-ink-soft">Belum ada event.</li>}
        {events.slice(0, 30).map((e) => (
          <li key={e.id} className="rounded-xl bg-cream px-2 py-1">
            <span className="font-bold">{e.type}</span>{" "}
            <span className="text-ink-soft">{(e.payload as { userName?: string; challengeTitle?: string }).userName ?? ""} {(e.payload as { challengeTitle?: string }).challengeTitle ?? ""}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}

/* ---------------- helpers ---------------- */
const inputCls = "w-full border-4 border-pixel-ink bg-surface px-3 py-2 text-sm text-on-surface";

function Field({ label, children, full }: { label: string; children: React.ReactNode; full?: boolean }) {
  return (
    <label className={`block text-sm font-bold text-ink ${full ? "sm:col-span-2" : ""}`}>
      <span className="mb-1 block">{label}</span>
      {children}
    </label>
  );
}
