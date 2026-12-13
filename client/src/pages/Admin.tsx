import { FormEvent, useEffect, useMemo, useState } from "react";
import { Session } from "@supabase/supabase-js";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Check,
  ChevronRight,
  FileImage,
  FolderKanban,
  GraduationCap,
  Image as ImageIcon,
  LogOut,
  Mail,
  Menu,
  MessageSquare,
  Plus,
  Save,
  Settings,
  ShieldCheck,
  Sparkles,
  Trash2,
  Upload,
  UserRound,
  X,
} from "lucide-react";
import { Link } from "wouter";
import {
  collectionFields,
  collectionLabels,
  CONTENT_TABLES,
  ContentTable,
  FieldDefinition,
  initialPortfolio,
  PortfolioRecord,
  PROFILE_ID,
  SETTINGS_ID,
  supabase,
  supabaseConfigured,
} from "../lib/portfolio";

type AdminView = "overview" | "profile" | ContentTable | "messages" | "settings";
type ProfileDraft = typeof initialPortfolio.profile;
type MessageRow = { id: string; name: string; email: string; subject: string; message: string; read_at: string | null; created_at: string };
type SettingsDraft = { site_title: string; site_description: string; footer_text: string };

const navGroups: { title: string; links: { id: AdminView; label: string; icon: typeof UserRound }[] }[] = [
  { title: "CONTENT", links: [{ id: "overview", label: "Overview", icon: Sparkles }, { id: "profile", label: "Profile", icon: UserRound }] },
  { title: "PORTFOLIO", links: [
    { id: "projects", label: "Projects", icon: FolderKanban },
    { id: "skills", label: "Skills", icon: Sparkles },
    { id: "education", label: "Education", icon: GraduationCap },
    { id: "certifications", label: "Certifications", icon: BookOpen },
    { id: "experience", label: "Experience", icon: ChevronRight },
    { id: "achievements", label: "Achievements", icon: Check },
    { id: "gallery_images", label: "Image gallery", icon: ImageIcon },
  ] },
  { title: "INBOX & SITE", links: [{ id: "messages", label: "Messages", icon: MessageSquare }, { id: "settings", label: "Website settings", icon: Settings }] },
];

const blankProfile: ProfileDraft = { ...initialPortfolio.profile };

function TextField({
  label,
  value,
  onChange,
  multiline = false,
  placeholder,
  type = "text",
  required = false,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  multiline?: boolean;
  placeholder?: string;
  type?: string;
  required?: boolean;
}) {
  return <label className="admin-field"><span>{label}</span>{multiline ? <textarea value={value} required={required} onChange={(event) => onChange(event.target.value)} placeholder={placeholder} rows={4} /> : <input type={type} value={value} required={required} onChange={(event) => onChange(event.target.value)} placeholder={placeholder} />}</label>;
}

function ContentField({
  field,
  value,
  onChange,
}: {
  field: FieldDefinition;
  value: unknown;
  onChange: (value: string) => void;
}) {
  const stringValue = Array.isArray(value) ? value.join(", ") : value == null ? "" : String(value);
  return <TextField label={field.label} value={stringValue} multiline={field.multiline} placeholder={field.placeholder} onChange={onChange} />;
}

function makeDefaultSettings(): SettingsDraft {
  return {
    site_title: "Sarika Gavkar — Portfolio",
    site_description: "Sarika Gavkar is an Information Technology student and aspiring software engineer in Mumbai, India.",
    footer_text: "Made with curiosity in Mumbai.",
  };
}

export default function Admin() {
  const [session, setSession] = useState<Session | null>(null);
  const [checking, setChecking] = useState(true);
  const [adminApproved, setAdminApproved] = useState(false);
  const [view, setView] = useState<AdminView>("overview");
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [loginError, setLoginError] = useState("");
  const [busy, setBusy] = useState(false);
  const [toast, setToast] = useState("");
  const [profile, setProfile] = useState<ProfileDraft>(blankProfile);
  const [overviewCounts, setOverviewCounts] = useState<Partial<Record<ContentTable, number>>>({});
  const [settings, setSettings] = useState<SettingsDraft>(makeDefaultSettings());
  const [records, setRecords] = useState<PortfolioRecord[]>([]);
  const [messages, setMessages] = useState<MessageRow[]>([]);
  const [editRecord, setEditRecord] = useState<PortfolioRecord | null>(null);
  const [recordTitle, setRecordTitle] = useState("");
  const [recordData, setRecordData] = useState<Record<string, unknown>>({});
  const [recordOrder, setRecordOrder] = useState("0");
  const [recordPublished, setRecordPublished] = useState(true);
  const [recordFeatured, setRecordFeatured] = useState(false);
  const [fileBusy, setFileBusy] = useState(false);
  const [messageQuery, setMessageQuery] = useState("");
  const [profileImage, setProfileImage] = useState("");

  useEffect(() => {
    document.title = "Admin — Sarika Gavkar Portfolio";
    let robots = document.querySelector('meta[name="robots"]');
    if (!robots) {
      robots = document.createElement("meta");
      robots.setAttribute("name", "robots");
      document.head.appendChild(robots);
    }
    robots.setAttribute("content", "noindex, nofollow");
    if (!supabase) {
      setChecking(false);
      return;
    }
    let mounted = true;
    supabase.auth.getSession().then(({ data }) => {
      if (mounted) setSession(data.session);
    }).finally(() => mounted && setChecking(false));
    const { data: listener } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession);
      setAdminApproved(false);
    });
    return () => {
      mounted = false;
      listener.subscription.unsubscribe();
    };
  }, []);

  useEffect(() => {
    if (!session || !supabase) {
      setAdminApproved(false);
      return;
    }
    let mounted = true;
    setChecking(true);
    supabase.from("admin_users").select("user_id").eq("user_id", session.user.id).maybeSingle().then(({ data, error }) => {
      if (!mounted) return;
      setAdminApproved(!error && Boolean(data));
      setChecking(false);
    });
    return () => { mounted = false; };
  }, [session]);

  useEffect(() => {
    if (!session || !adminApproved || !supabase) return;
    let active = true;
    async function loadAdminData() {
      const [profileResult, contactResult, settingsResult, messageResult] = await Promise.all([
        supabase!.from("profiles").select("*").eq("id", PROFILE_ID).maybeSingle(),
        supabase!.from("profile_contact").select("phone,phone_visible").eq("id", PROFILE_ID).maybeSingle(),
        supabase!.from("website_settings").select("*").eq("id", SETTINGS_ID).maybeSingle(),
        supabase!.from("contact_messages").select("*").order("created_at", { ascending: false }).limit(100),
      ]);
      const countResults = await Promise.all(CONTENT_TABLES.map((table) => supabase!.from(table).select("id", { count: "exact", head: true })));
      if (!active) return;
      if (profileResult.data) setProfile({ ...blankProfile, ...profileResult.data, ...(contactResult.data ?? {}) });
      if (settingsResult.data) setSettings({ ...makeDefaultSettings(), ...settingsResult.data });
      if (messageResult.data) setMessages(messageResult.data as MessageRow[]);
      setOverviewCounts(Object.fromEntries(CONTENT_TABLES.map((table, index) => [table, countResults[index].count ?? 0])) as Record<ContentTable, number>);
    }
    loadAdminData().catch(() => setToast("Some admin data could not be loaded."));
    return () => { active = false; };
  }, [session, adminApproved]);

  useEffect(() => {
    if (!session || !adminApproved || !supabase || !isContentTable(view)) {
      setRecords([]);
      return;
    }
    let active = true;
    supabase.from(view).select("*").order("sort_order", { ascending: true }).then(({ data, error }) => {
      if (!active) return;
      if (error) setToast(`Could not load ${collectionLabels[view]}.`);
      else setRecords((data ?? []) as PortfolioRecord[]);
    });
    return () => { active = false; };
  }, [view, session, adminApproved]);

  useEffect(() => {
    if (!toast) return;
    const timeout = window.setTimeout(() => setToast(""), 3400);
    return () => window.clearTimeout(timeout);
  }, [toast]);

  const messageList = useMemo(() => messages.filter((message) => `${message.name} ${message.email} ${message.subject} ${message.message}`.toLowerCase().includes(messageQuery.toLowerCase())), [messages, messageQuery]);
  const counts = useMemo(() => ({
    projects: view === "projects" ? records.length : undefined,
    skills: view === "skills" ? records.length : undefined,
    messages: messages.filter((message) => !message.read_at).length,
  }), [records.length, view, messages]);

  async function signIn(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!supabase) return;
    setBusy(true);
    setLoginError("");
    const { error } = await supabase.auth.signInWithPassword({ email: loginEmail.trim(), password: loginPassword });
    setBusy(false);
    if (error) {
  console.error("SUPABASE LOGIN ERROR:", error);
  setLoginError(error.message);
}
    else setLoginPassword("");
  }

  async function signOut() {
    if (supabase) await supabase.auth.signOut();
    setSession(null);
    setAdminApproved(false);
    setView("overview");
  }

  async function saveProfile(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!supabase) return;
    setBusy(true);
    const { phone, phone_visible, ...publicProfile } = profile;
    const [publicResult, contactResult] = await Promise.all([
      supabase.from("profiles").upsert({ ...publicProfile, id: PROFILE_ID }, { onConflict: "id" }),
      supabase.from("profile_contact").upsert({ id: PROFILE_ID, phone, phone_visible }, { onConflict: "id" }),
    ]);
    setBusy(false);
    setToast(publicResult.error ? `Profile not saved: ${publicResult.error.message}` : contactResult.error ? `Public profile saved, but private contact details were not saved: ${contactResult.error.message}` : "Profile saved.");
  }

  function startNewRecord() {
    setEditRecord(null);
    setRecordTitle("");
    setRecordData({});
    setRecordOrder(String(records.length + 1));
    setRecordPublished(true);
    setRecordFeatured(false);
  }

  function startEditRecord(record: PortfolioRecord) {
    setEditRecord(record);
    setRecordTitle(record.title);
    setRecordData({ ...record.data });
    setRecordOrder(String(record.sort_order));
    setRecordPublished(record.is_published);
    setRecordFeatured(record.is_featured);
  }

  async function saveRecord(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!supabase || !isContentTable(view)) return;
    setBusy(true);
    const payload = {
      title: recordTitle.trim(),
      data: normalizeData(view, recordData),
      sort_order: Number(recordOrder) || 0,
      is_published: recordPublished,
      is_featured: recordFeatured,
    };
    const result = editRecord
      ? await supabase.from(view).update(payload).eq("id", editRecord.id)
      : await supabase.from(view).insert(payload);
    setBusy(false);
    if (result.error) {
      setToast(`Could not save: ${result.error.message}`);
      return;
    }
    const { data } = await supabase.from(view).select("*").order("sort_order", { ascending: true });
    setRecords((data ?? []) as PortfolioRecord[]);
    setEditRecord(null);
    setToast(`${collectionLabels[view]} saved.`);
  }

  async function deleteRecord(record: PortfolioRecord) {
    if (!supabase || !isContentTable(view) || !window.confirm(`Delete “${record.title}”? This cannot be undone.`)) return;
    const { error } = await supabase.from(view).delete().eq("id", record.id);
    if (error) setToast(`Could not delete: ${error.message}`);
    else {
      setRecords(records.filter((item) => item.id !== record.id));
      if (editRecord?.id === record.id) setEditRecord(null);
      setToast("Record deleted.");
    }
  }

  async function uploadFile(file: File, target: "profile" | string) {
    if (!supabase || !session) return;
    const allowedImageTypes = ["image/jpeg", "image/png", "image/webp", "image/avif"];
    const validType = target === "resume" ? file.type === "application/pdf" : target === "profile" ? allowedImageTypes.includes(file.type) : allowedImageTypes.includes(file.type) || file.type === "application/pdf";
    if (!validType) {
      setToast(target === "resume" ? "Choose a PDF resume." : "Choose a supported image or PDF file.");
      return;
    }
    if (file.size > 8 * 1024 * 1024) {
      setToast("Files must be 8 MB or smaller.");
      return;
    }
    setFileBusy(true);
    const extension = file.name.split(".").pop()?.toLowerCase() || "bin";
    const key = `${session.user.id}/${Date.now()}-${crypto.randomUUID()}.${extension}`;
    const { error } = await supabase.storage.from("portfolio-assets").upload(key, file, { contentType: file.type, upsert: false });
    setFileBusy(false);
    if (error) {
      setToast(`Upload failed: ${error.message}`);
      return;
    }
    const { data } = supabase.storage.from("portfolio-assets").getPublicUrl(key);
    if (target === "profile") {
      setProfile((current) => ({ ...current, avatar_url: data.publicUrl }));
      setProfileImage(data.publicUrl);
    } else if (target === "resume") {
      setProfile((current) => ({ ...current, resume_url: data.publicUrl }));
    } else {
      setRecordData((current) => ({ ...current, [target]: data.publicUrl }));
    }
    setToast(target === "resume" ? "Resume uploaded. Save the profile to publish it." : "Upload complete. Save the record to publish this image.");
  }

  async function saveSettings(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!supabase) return;
    setBusy(true);
    const { error } = await supabase.from("website_settings").upsert({ ...settings, id: SETTINGS_ID }, { onConflict: "id" });
    setBusy(false);
    setToast(error ? `Settings not saved: ${error.message}` : "Website settings saved.");
  }

  async function updateMessage(message: MessageRow, mode: "read" | "delete") {
    if (!supabase) return;
    if (mode === "delete" && !window.confirm(`Delete the message from ${message.name}?`)) return;
    const result = mode === "delete"
      ? await supabase.from("contact_messages").delete().eq("id", message.id)
      : await supabase.from("contact_messages").update({ read_at: message.read_at ? null : new Date().toISOString() }).eq("id", message.id);
    if (result.error) setToast("Message action failed. Please try again.");
    else {
      setMessages((current) => mode === "delete" ? current.filter((row) => row.id !== message.id) : current.map((row) => row.id === message.id ? { ...row, read_at: row.read_at ? null : new Date().toISOString() } : row));
    }
  }

  if (!supabaseConfigured) return <SetupGate />;
  if (checking && !session) return <div className="admin-loading"><span className="loading-orbit" /><p>Checking secure sign-in…</p></div>;
  if (!session) return <div className="admin-auth-screen"><Link className="back-home" href="/"><ArrowLeft size={16} /> Back to portfolio</Link><div className="admin-login-card"><div className="admin-monogram">SG</div><span className="small-caps">PRIVATE ADMIN AREA</span><h1>Good to see you.</h1><p>Sign in with the Supabase account invited by the site owner.</p><form onSubmit={signIn}><TextField label="Email address" type="email" required value={loginEmail} onChange={setLoginEmail} placeholder="you@example.com" /><TextField label="Password" type="password" required value={loginPassword} onChange={setLoginPassword} placeholder="Your password" />{loginError && <p className="form-error" role="alert">{loginError}</p>}<button className="admin-primary-button" type="submit" disabled={busy}>{busy ? "Signing in…" : "Sign in securely"}<ArrowUpRight size={16} /></button></form><span className="auth-safe-note"><ShieldCheck size={14} /> Access is checked by Supabase Row Level Security.</span></div></div>;
  if (checking) return <div className="admin-loading"><span className="loading-orbit" /><p>Verifying administrator access…</p></div>;
  if (!adminApproved) return <div className="admin-auth-screen"><div className="admin-login-card unauthorized-card"><div className="admin-monogram">SG</div><span className="small-caps">ACCESS RESTRICTED</span><h1>Not on the list.</h1><p>This account is signed in, but it isn’t enrolled as a portfolio administrator.</p><div className="setup-command"><span>Supabase → SQL Editor</span><code>insert into public.admin_users (user_id) values ('{session.user.id}');</code></div><p className="setup-tip">Run that statement only in Sarika’s Supabase project to grant this account admin access.</p><button className="admin-secondary-button" onClick={signOut} type="button"><LogOut size={15} /> Sign out</button></div></div>;

  const activeTitle = view === "overview" ? "Overview" : view === "profile" ? "Profile" : view === "messages" ? "Messages" : view === "settings" ? "Website settings" : collectionLabels[view];
  return <div className="admin-app">
    <aside className={`admin-sidebar ${mobileNavOpen ? "mobile-open" : ""}`}>
      <div className="admin-brand"><span className="admin-monogram">SG</span><span>SARIKA GAVKAR<small>PORTFOLIO ADMIN</small></span><button className="admin-mobile-close icon-button" onClick={() => setMobileNavOpen(false)} type="button" aria-label="Close admin navigation"><X size={18} /></button></div>
      <nav className="admin-nav" aria-label="Admin navigation">{navGroups.map((group) => <div className="admin-nav-group" key={group.title}><span className="admin-nav-heading">{group.title}</span>{group.links.map(({ id, label, icon: Icon }) => <button type="button" key={id} className={`admin-nav-link ${view === id ? "active" : ""}`} onClick={() => { setView(id); setMobileNavOpen(false); setEditRecord(null); }}><Icon size={17} /><span>{label}</span>{id === "messages" && counts.messages > 0 && <i>{counts.messages}</i>}</button>)}</div>)}</nav>
      <div className="admin-sidebar-footer"><span className="admin-status-dot" /> Connected as admin <button type="button" onClick={signOut}>Sign out <LogOut size={14} /></button></div>
    </aside>
    {mobileNavOpen && <button className="admin-scrim" type="button" aria-label="Close navigation" onClick={() => setMobileNavOpen(false)} />}
    <main className="admin-main">
      <header className="admin-topbar"><button className="admin-menu-toggle icon-button" type="button" aria-label="Open admin navigation" onClick={() => setMobileNavOpen(true)}><Menu size={19} /></button><div><span className="admin-breadcrumb">ADMINISTRATOR /</span><strong>{activeTitle}</strong></div><Link className="admin-view-site" href="/">View website <ArrowUpRight size={15} /></Link></header>
      <div className="admin-content">
        {view === "overview" && <Overview onNavigate={setView} profile={profile} contentCounts={overviewCounts} messages={messages} />}
        {view === "profile" && <section className="admin-page"><PageHeading eyebrow="YOUR STORY, YOUR WORDS" title="Profile" intro="The details that introduce you to the world. Keep everything true to you." /><form className="admin-editor-card profile-editor" onSubmit={saveProfile}>
          <div className="profile-image-admin"><div className="profile-image-preview">{profileImage || profile.avatar_url ? <img src={profileImage || profile.avatar_url} alt="Profile preview" /> : <span>SG</span>}</div><div><strong>Profile photograph</strong><p>Use a real photo of yourself. JPG, PNG or WebP, up to 8 MB.</p><label className="upload-button"><Upload size={14} />{fileBusy ? "Uploading…" : "Choose photo"}<input type="file" accept="image/jpeg,image/png,image/webp,image/avif" disabled={fileBusy} onChange={(event) => event.target.files?.[0] && uploadFile(event.target.files[0], "profile")} /></label></div></div>
          <div className="admin-form-grid"><TextField label="Name" required value={profile.full_name} onChange={(value) => setProfile({ ...profile, full_name: value })} /><TextField label="Availability label" value={profile.availability} onChange={(value) => setProfile({ ...profile, availability: value })} /><TextField label="Hero heading (use a new line to split)" multiline value={profile.hero_heading} onChange={(value) => setProfile({ ...profile, hero_heading: value })} /><TextField label="Headline" value={profile.subtitle} onChange={(value) => setProfile({ ...profile, subtitle: value })} /><TextField label="Biography" multiline value={profile.bio} onChange={(value) => setProfile({ ...profile, bio: value })} /><TextField label="Currently learning" value={profile.current_learning} onChange={(value) => setProfile({ ...profile, current_learning: value })} /><TextField label="Location" value={profile.location} onChange={(value) => setProfile({ ...profile, location: value })} /><TextField label="Email" type="email" value={profile.email} onChange={(value) => setProfile({ ...profile, email: value })} /><TextField label="Phone" value={profile.phone} onChange={(value) => setProfile({ ...profile, phone: value })} /><TextField label="GitHub URL" value={profile.github_url} onChange={(value) => setProfile({ ...profile, github_url: value })} /><TextField label="LinkedIn URL" value={profile.linkedin_url} onChange={(value) => setProfile({ ...profile, linkedin_url: value })} /><TextField label="Resume PDF URL" value={profile.resume_url} onChange={(value) => setProfile({ ...profile, resume_url: value })} /><TextField label="Profile image URL" value={profile.avatar_url} onChange={(value) => setProfile({ ...profile, avatar_url: value })} /></div>
          <label className="upload-button resume-upload"><Upload size={14} />{fileBusy ? "Uploading…" : "Upload resume PDF"}<input type="file" accept="application/pdf" disabled={fileBusy} onChange={(event) => event.target.files?.[0] && uploadFile(event.target.files[0], "resume")} /></label>
          <label className="admin-checkbox-row"><input type="checkbox" checked={profile.phone_visible} onChange={(event) => setProfile({ ...profile, phone_visible: event.target.checked })} /><span>Show my phone number on the public website</span></label>
          <label className="admin-checkbox-row"><input type="checkbox" checked={profile.is_published} onChange={(event) => setProfile({ ...profile, is_published: event.target.checked })} /><span>Publish profile</span></label>
          <div className="admin-form-footer"><span>Updates appear after you save.</span><button className="admin-primary-button" type="submit" disabled={busy}><Save size={15} />{busy ? "Saving…" : "Save profile"}</button></div>
        </form></section>}
        {isContentTable(view) && <section className="admin-page"><PageHeading eyebrow={`${collectionLabels[view].toUpperCase()} · CONTENT MANAGEMENT`} title={collectionLabels[view]} intro={`Add, update, publish, hide or remove ${collectionLabels[view].toLowerCase()} from the public portfolio.`} action={<button className="admin-primary-button" type="button" onClick={startNewRecord}><Plus size={16} /> Add {singular(view)}</button>} />
          <div className="collection-layout"><div className="record-list-card">{records.length === 0 ? <div className="admin-empty"><span><FileImage size={22} /></span><strong>No {collectionLabels[view].toLowerCase()} yet</strong><p>Add your first item when you’re ready. Unpublished items are never shown publicly.</p><button className="admin-secondary-button" type="button" onClick={startNewRecord}><Plus size={14} /> Add {singular(view)}</button></div> : records.map((record) => <article className={`admin-record-row ${editRecord?.id === record.id ? "selected" : ""}`} key={record.id}><button type="button" className="admin-record-main" onClick={() => startEditRecord(record)}><span className={`record-status ${record.is_published ? "published" : "draft"}`} /><span><strong>{record.title}</strong><small>{record.is_published ? "Published" : "Draft"}{record.is_featured ? " · Featured" : ""} · Order {record.sort_order}</small></span><ChevronRight size={16} /></button><button className="record-delete" type="button" aria-label={`Delete ${record.title}`} onClick={() => deleteRecord(record)}><Trash2 size={15} /></button></article>)}</div>
            <form className="admin-editor-card record-editor" onSubmit={saveRecord}><div className="editor-card-heading"><div><span className="small-caps">{editRecord ? "EDIT ITEM" : "NEW ITEM"}</span><h2>{editRecord ? "Make it yours." : `Add ${singular(view)}.`}</h2></div>{editRecord && <button className="icon-button" type="button" aria-label="Close editor" onClick={() => setEditRecord(null)}><X size={17} /></button>}</div>
              <TextField label={view === "skills" ? "Skill name" : "Title"} required value={recordTitle} onChange={setRecordTitle} placeholder={view === "projects" ? "Project name" : "Give it a clear title"} />
              {collectionFields[view].map((field) => <div key={field.key}>{view === "projects" && field.key === "thumbnail_url" || view === "gallery_images" && field.key === "image_url" || view === "certifications" && field.key === "image_url" ? <><ContentField field={field} value={recordData[field.key]} onChange={(value) => setRecordData({ ...recordData, [field.key]: value })} /><label className="upload-button record-upload"><Upload size={14} /> Upload {view === "certifications" ? "certificate" : "image"}<input type="file" accept="image/jpeg,image/png,image/webp,image/avif,application/pdf" disabled={fileBusy} onChange={(event) => event.target.files?.[0] && uploadFile(event.target.files[0], field.key)} /></label></> : <ContentField field={field} value={recordData[field.key]} onChange={(value) => setRecordData({ ...recordData, [field.key]: value })} />}</div>)}
              <div className="record-meta-grid"><TextField label="Display order" type="number" value={recordOrder} onChange={setRecordOrder} /></div>
              <label className="admin-checkbox-row"><input type="checkbox" checked={recordPublished} onChange={(event) => setRecordPublished(event.target.checked)} /><span>Publish this item</span></label><label className="admin-checkbox-row"><input type="checkbox" checked={recordFeatured} onChange={(event) => setRecordFeatured(event.target.checked)} /><span>Mark as featured</span></label>
              <div className="admin-form-footer"><span>{editRecord ? "Changes are saved to Supabase." : "New items start in this section."}</span><button className="admin-primary-button" type="submit" disabled={busy || fileBusy}><Save size={15} />{busy ? "Saving…" : "Save item"}</button></div>
            </form>
          </div>
        </section>}
        {view === "messages" && <section className="admin-page"><PageHeading eyebrow="INBOUND NOTES" title="Messages" intro="Contact messages are private. Only allowlisted admins can read or manage them." /><div className="messages-toolbar"><label className="message-search"><span className="sr-only">Search messages</span><input value={messageQuery} onChange={(event) => setMessageQuery(event.target.value)} placeholder="Search name, email or subject…" /></label><span>{messages.filter((item) => !item.read_at).length} unread</span></div><div className="message-list">{messageList.length ? messageList.map((message) => <article key={message.id} className={`message-card ${message.read_at ? "read" : "unread"}`}><div className="message-meta"><span className="record-status published" /><strong>{message.name}</strong><a href={`mailto:${message.email}`}>{message.email}</a><time>{new Date(message.created_at).toLocaleDateString()}</time></div><h3>{message.subject}</h3><p>{message.message}</p><div className="message-actions"><button type="button" className="admin-secondary-button" onClick={() => updateMessage(message, "read")}>{message.read_at ? "Mark unread" : "Mark read"}</button><a className="admin-secondary-button" href={`mailto:${message.email}?subject=${encodeURIComponent(`Re: ${message.subject}`)}`}><Mail size={14} /> Reply by email</a><button className="icon-button delete-message" type="button" aria-label="Delete message" onClick={() => updateMessage(message, "delete")}><Trash2 size={15} /></button></div></article>) : <div className="admin-empty"><span><MessageSquare size={22} /></span><strong>No messages to show</strong><p>New contact form submissions will appear here.</p></div>}</div></section>}
        {view === "settings" && <section className="admin-page"><PageHeading eyebrow="SITE IDENTITY & SEARCH PREVIEW" title="Website settings" intro="Manage the site's title, search description and footer message." /><form className="admin-editor-card settings-editor" onSubmit={saveSettings}><TextField label="Website title" required value={settings.site_title} onChange={(value) => setSettings({ ...settings, site_title: value })} /><TextField label="Search description" multiline value={settings.site_description} onChange={(value) => setSettings({ ...settings, site_description: value })} /><TextField label="Footer text" value={settings.footer_text} onChange={(value) => setSettings({ ...settings, footer_text: value })} /><div className="admin-form-footer"><span>Search engines may take time to refresh snippets.</span><button className="admin-primary-button" type="submit" disabled={busy}><Save size={15} />{busy ? "Saving…" : "Save settings"}</button></div></form></section>}
      </div>
    </main>
    {toast && <div className="admin-toast" role="status"><Check size={16} />{toast}</div>}
  </div>;
}

function SetupGate() {
  return <main className="admin-auth-screen"><Link className="back-home" href="/"><ArrowLeft size={16} /> Back to portfolio</Link><div className="admin-login-card setup-card"><div className="admin-monogram">SG</div><span className="small-caps">ADMIN SETUP</span><h1>Connect Supabase first.</h1><p>The public portfolio is running with supplied preview content. Admin sign-in stays disabled until the project has real Supabase credentials and the RLS schema is installed.</p><div className="setup-step"><span>01</span><p>Add <code>VITE_SUPABASE_URL</code> and <code>VITE_SUPABASE_ANON_KEY</code> to your local <code>.env</code>.</p></div><div className="setup-step"><span>02</span><p>Run <code>supabase/schema.sql</code> in the Supabase SQL Editor, then invite your account and add its user UUID to <code>admin_users</code>.</p></div><Link className="admin-primary-button" href="/">Return to portfolio <ArrowUpRight size={15} /></Link></div></main>;
}

function PageHeading({ eyebrow, title, intro, action }: { eyebrow: string; title: string; intro: string; action?: React.ReactNode }) {
  return <div className="admin-page-heading"><div><span className="small-caps">{eyebrow}</span><h1>{title}</h1><p>{intro}</p></div>{action}</div>;
}

function Overview({ onNavigate, profile, contentCounts, messages }: { onNavigate: (view: AdminView) => void; profile: ProfileDraft; contentCounts: Partial<Record<ContentTable, number>>; messages: MessageRow[] }) {
  const cards = [
    { title: "Projects", description: "Work you’ve shared", icon: FolderKanban, view: "projects" as AdminView },
    { title: "Skills", description: "Your growing toolkit", icon: Sparkles, view: "skills" as AdminView },
    { title: "Education", description: "Learning milestones", icon: GraduationCap, view: "education" as AdminView },
    { title: "Gallery", description: "Photos and moments", icon: ImageIcon, view: "gallery_images" as AdminView },
  ];
  return <section className="admin-page"><PageHeading eyebrow="YOUR PORTFOLIO, AT A GLANCE" title={`Good day, ${profile.full_name.split(" ")[0] || "Sarika"}.`} intro="Shape the details, make changes and keep your story up to date." /><div className="admin-welcome-banner"><div><span className="small-caps">QUICK NOTE</span><h2>Small edits, real impact.</h2><p>Publish only the projects, skills and milestones you’re ready to share.</p></div><span className="welcome-star">✳</span></div><div className="admin-stat-grid">{cards.map(({ title, description, icon: Icon, view }) => <button className="admin-stat-card" type="button" onClick={() => onNavigate(view)} key={title}><span className="admin-stat-icon"><Icon size={18} /></span><span className="stat-card-title">{title}</span><span className="stat-card-count">{contentCounts[view as ContentTable] ?? 0}</span><small>{description}</small><ArrowUpRight className="stat-card-arrow" size={16} /></button>)}</div><div className="admin-lower-grid"><div className="admin-panel"><div className="admin-panel-heading"><div><span className="small-caps">INBOX</span><h2>Recent messages</h2></div><button className="text-button" type="button" onClick={() => onNavigate("messages")}>Open inbox <ArrowRight size={14} /></button></div>{messages.slice(0, 3).length ? messages.slice(0, 3).map((message) => <button className="recent-message" key={message.id} type="button" onClick={() => onNavigate("messages")}><span className={`record-status ${message.read_at ? "draft" : "published"}`} /><span><strong>{message.subject}</strong><small>{message.name} · {new Date(message.created_at).toLocaleDateString()}</small></span><ChevronRight size={16} /></button>) : <div className="overview-empty"><Mail size={18} /><p>Your inbox is clear. New contact messages will show up here.</p></div>}</div><div className="admin-panel profile-status-panel"><span className="small-caps">PROFILE STATUS</span><div className="profile-status-row"><span className={`record-status ${profile.is_published ? "published" : "draft"}`} /><strong>{profile.is_published ? "Public profile is live" : "Profile is hidden"}</strong></div><p>{profile.location} · {profile.subtitle}</p><button className="admin-secondary-button" type="button" onClick={() => onNavigate("profile")}>Edit profile <ArrowRight size={14} /></button><div className="admin-safe-info"><ShieldCheck size={16} /> Admin data is protected by Supabase RLS.</div></div></div></section>;
}

function isContentTable(view: AdminView): view is ContentTable {
  return ["projects", "skills", "education", "certifications", "experience", "achievements", "gallery_images"].includes(view);
}

function singular(view: ContentTable) {
  return view === "gallery_images" ? "image" : view === "skills" ? "skill" : view === "certifications" ? "certification" : view === "achievements" ? "achievement" : view === "education" ? "education record" : view === "experience" ? "experience" : "project";
}

function normalizeData(view: ContentTable, input: Record<string, unknown>) {
  const output = { ...input };
  if (view === "projects" && typeof output.technologies === "string") {
    output.technologies = output.technologies.split(",").map((item) => item.trim()).filter(Boolean);
  }
  if (view === "skills" && typeof output.currently_learning === "string") {
    output.currently_learning = ["yes", "true", "learning", "currently learning"].includes(output.currently_learning.trim().toLowerCase());
  }
  return output;
}
