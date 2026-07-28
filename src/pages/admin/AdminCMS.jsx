import React, { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  FiFileText, FiSave, FiPlus, FiTrash2, FiEdit2, FiX,
  FiImage, FiRefreshCw, FiCheck, FiStar, FiAlertCircle
} from "react-icons/fi";
import { adminService } from "../../services/adminService";
import toast from "react-hot-toast";

/* ─────────────────────────────────────────────────────────────
   Shared Input Component
───────────────────────────────────────────────────────────── */
function Field({ label, children }) {
  return (
    <div className="space-y-1.5">
      <label className="block text-[10px] font-extrabold uppercase tracking-widest text-white/50">{label}</label>
      {children}
    </div>
  );
}
const inputCls = "w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 focus:border-[#6C4DFF] text-white placeholder-white/30 outline-none transition-colors text-xs";
const btnPrimary = "flex items-center gap-2 px-5 py-2.5 rounded-full bg-gradient-to-r from-[#6C4DFF] to-[#A855F7] text-white font-extrabold text-xs uppercase tracking-wider shadow-lg hover:opacity-90 transition-opacity";

/* ─────────────────────────────────────────────────────────────
   Modal Shell
───────────────────────────────────────────────────────────── */
function Modal({ title, onClose, children }) {
  return (
    <motion.div
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.95, opacity: 0 }}
        onClick={e => e.stopPropagation()}
        className="w-full max-w-lg bg-[#141424] border border-white/10 rounded-3xl p-6 shadow-2xl max-h-[90vh] overflow-y-auto"
      >
        <div className="flex items-center justify-between mb-5">
          <h3 className="text-base font-extrabold text-white">{title}</h3>
          <button onClick={onClose} className="p-2 rounded-full bg-white/5 hover:bg-white/10 text-white/60 transition-colors">
            <FiX size={15} />
          </button>
        </div>
        {children}
      </motion.div>
    </motion.div>
  );
}

/* ─────────────────────────────────────────────────────────────
   Image Upload Helper
───────────────────────────────────────────────────────────── */
async function uploadOrUrl(value) {
  if (!value) return "";
  if (value.startsWith("data:image")) {
    const blob = await (await fetch(value)).blob();
    const file = new File([blob], "image.jpg", { type: blob.type });
    const fd = new FormData();
    fd.append("image", file);
    fd.append("category", "cms");
    const res = await adminService.uploadImage(fd);
    return res?.url || value;
  }
  return value;
}

/* ─────────────────────────────────────────────────────────────
   ImagePicker sub-component
───────────────────────────────────────────────────────────── */
function ImagePicker({ value, onChange, label = "Image" }) {
  return (
    <Field label={label}>
      {value && <img src={value} alt="preview" className="w-full h-32 object-cover rounded-xl mb-2 border border-white/10" />}
      <div className="space-y-2">
        <input
          type="text"
          placeholder="https://... or upload below"
          value={value.startsWith("data:") ? "" : value}
          onChange={e => onChange(e.target.value)}
          className={inputCls}
        />
        <input
          type="file"
          accept="image/*"
          onChange={e => {
            const f = e.target.files?.[0];
            if (!f) return;
            const r = new FileReader();
            r.onload = ev => onChange(ev.target.result);
            r.readAsDataURL(f);
          }}
          className="w-full text-[10px] text-white/50 file:mr-3 file:py-1.5 file:px-3 file:rounded-full file:border-0 file:text-[10px] file:font-bold file:bg-[#6C4DFF]/20 file:text-[#6C4DFF] hover:file:bg-[#6C4DFF]/30 cursor-pointer"
        />
      </div>
    </Field>
  );
}

/* ═══════════════════════════════════════════════════════════
   TAB: Hero Manager
═══════════════════════════════════════════════════════════ */
function HeroManager({ slides, reload }) {
  const [slide, setSlide] = useState(slides[0] || {});
  const [saving, setSaving] = useState(false);

  useEffect(() => { setSlide(slides[0] || {}); }, [slides]);

  const handleSave = async () => {
    if (!slide.id) { toast.error("No hero slide found"); return; }
    setSaving(true);
    try {
      await adminService.updateHeroSlide(slide.id, {
        heading: slide.heading,
        highlight_text: slide.highlight_text,
        subtitle: slide.subtitle,
        cta_text: slide.cta_text,
        cta_link: slide.cta_link,
        is_active: slide.is_active,
      });
      toast.success("Hero section updated!");
      reload();
    } catch { toast.error("Failed to update hero"); }
    finally { setSaving(false); }
  };

  const f = (key) => ({
    value: slide[key] || "",
    onChange: e => setSlide(s => ({ ...s, [key]: e.target.value }))
  });

  return (
    <div className="space-y-5 text-xs">
      <div className="flex items-center justify-between">
        <h3 className="text-base font-bold text-white">Hero Main Section</h3>
        <button onClick={handleSave} disabled={saving} className={btnPrimary}>
          <FiSave size={14} /> {saving ? "Saving..." : "Save Hero"}
        </button>
      </div>
      <div className="p-4 rounded-2xl bg-[#6C4DFF]/5 border border-[#6C4DFF]/20 text-white/60">
        <FiAlertCircle size={12} className="inline mr-1.5 text-[#6C4DFF]" />
        Changes here update the large hero banner on your homepage.
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Field label="Main Heading">
          <input type="text" {...f("heading")} placeholder="Premium Products" className={inputCls} />
        </Field>
        <Field label="Highlight Text (animated)">
          <input type="text" {...f("highlight_text")} placeholder="Designed" className={inputCls} />
        </Field>
        <div className="sm:col-span-2">
          <Field label="Subtitle / Description">
            <textarea rows={3} {...f("subtitle")} placeholder="Explore thousands of carefully selected products..." className={`${inputCls} resize-none`} />
          </Field>
        </div>
        <Field label="CTA Button Text">
          <input type="text" {...f("cta_text")} placeholder="Shop Now" className={inputCls} />
        </Field>
        <Field label="CTA Button Link">
          <input type="text" {...f("cta_link")} placeholder="/shop" className={inputCls} />
        </Field>
      </div>
      <div className="flex items-center gap-3 pt-2 border-t border-white/5">
        <label className="flex items-center gap-2 cursor-pointer">
          <button
            type="button"
            onClick={() => setSlide(s => ({ ...s, is_active: s.is_active ? 0 : 1 }))}
            className={`relative w-10 h-5 rounded-full transition-colors ${slide.is_active ? "bg-emerald-500" : "bg-white/10"}`}
          >
            <div className={`absolute top-0.5 w-4 h-4 rounded-full bg-white shadow transition-all ${slide.is_active ? "left-5" : "left-0.5"}`} />
          </button>
          <span className="font-bold text-white/70 text-[11px]">Hero Section Visible</span>
        </label>
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════
   TAB: Banner Manager
═══════════════════════════════════════════════════════════ */
const EMPTY_BANNER = { title: "", subtitle: "", discount_tag: "", image: "", target_link: "", expires_at: "" };

function BannerManager({ banners, reload }) {
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY_BANNER);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState(null);

  const openAdd = () => { setEditing(null); setForm(EMPTY_BANNER); setShowModal(true); };
  const openEdit = (b) => {
    setEditing(b);
    setForm({ title: b.title || "", subtitle: b.subtitle || "", discount_tag: b.discount_tag || "", image: b.image || "", target_link: b.target_link || "", expires_at: b.expires_at ? b.expires_at.slice(0, 10) : "" });
    setShowModal(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const imageUrl = await uploadOrUrl(form.image);
      const payload = { ...form, image: imageUrl };
      if (editing) {
        await adminService.updateBanner(editing.id, payload);
        toast.success("Banner updated");
      } else {
        await adminService.saveBanner(payload);
        toast.success("Banner created");
      }
      setShowModal(false);
      reload();
    } catch { toast.error("Failed to save banner"); }
    finally { setSaving(false); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this banner?")) return;
    setDeletingId(id);
    try {
      await adminService.deleteBanner(id);
      toast.success("Deleted");
      reload();
    } catch { toast.error("Failed to delete"); }
    finally { setDeletingId(null); }
  };

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h3 className="text-base font-bold text-white">Promotional Banners</h3>
        <button onClick={openAdd} className={btnPrimary}><FiPlus size={14} /> Add Banner</button>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {banners.length === 0 && <p className="text-white/40 text-xs col-span-2 text-center py-8">No banners yet.</p>}
        {banners.map(b => (
          <div key={b.id} className="p-4 rounded-2xl border border-white/10 bg-white/5 flex justify-between items-start gap-3">
            {b.image && <img src={b.image} alt={b.title} className="w-16 h-16 rounded-xl object-cover shrink-0 border border-white/10" />}
            <div className="flex-1 min-w-0">
              <div className="font-bold text-white text-sm truncate">{b.title}</div>
              <div className="text-xs text-white/50 truncate">{b.subtitle}</div>
              {b.discount_tag && <div className="text-xs text-emerald-400 font-bold mt-1">{b.discount_tag}</div>}
              {b.expires_at && <div className="text-[10px] text-white/30 mt-0.5">Expires: {new Date(b.expires_at).toLocaleDateString()}</div>}
            </div>
            <div className="flex flex-col gap-1">
              <button onClick={() => openEdit(b)} className="p-1.5 rounded-lg bg-white/5 hover:bg-[#6C4DFF]/20 text-white/60 hover:text-[#6C4DFF] transition-colors"><FiEdit2 size={13} /></button>
              <button disabled={deletingId === b.id} onClick={() => handleDelete(b.id)} className="p-1.5 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 transition-colors"><FiTrash2 size={13} /></button>
            </div>
          </div>
        ))}
      </div>
      <AnimatePresence>
        {showModal && (
          <Modal title={editing ? "Edit Banner" : "Add Banner"} onClose={() => setShowModal(false)}>
            <form onSubmit={handleSave} className="space-y-4 text-xs">
              <Field label="Title *"><input required type="text" value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))} className={inputCls} /></Field>
              <Field label="Subtitle"><input type="text" value={form.subtitle} onChange={e => setForm(f => ({ ...f, subtitle: e.target.value }))} className={inputCls} /></Field>
              <Field label="Discount Tag (e.g. 50% OFF)"><input type="text" value={form.discount_tag} onChange={e => setForm(f => ({ ...f, discount_tag: e.target.value }))} className={inputCls} /></Field>
              <ImagePicker value={form.image} onChange={v => setForm(f => ({ ...f, image: v }))} />
              <Field label="Link URL"><input type="text" value={form.target_link} onChange={e => setForm(f => ({ ...f, target_link: e.target.value }))} placeholder="/shop" className={inputCls} /></Field>
              <Field label="Expires At"><input type="date" value={form.expires_at} onChange={e => setForm(f => ({ ...f, expires_at: e.target.value }))} className={inputCls} /></Field>
              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => setShowModal(false)} className="flex-1 py-3 rounded-xl bg-white/5 hover:bg-white/10 text-white/60 font-bold transition-colors">Cancel</button>
                <button type="submit" disabled={saving} className="flex-1 py-3 rounded-xl bg-gradient-to-r from-[#6C4DFF] to-[#A855F7] text-white font-extrabold uppercase tracking-wider">{saving ? "Saving..." : "Save Banner"}</button>
              </div>
            </form>
          </Modal>
        )}
      </AnimatePresence>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════
   TAB: Feature Manager
═══════════════════════════════════════════════════════════ */
const EMPTY_FEATURE = { icon_name: "FiStar", title: "", description: "", stat_label: "", display_order: 0 };

function FeatureManager({ features, reload }) {
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY_FEATURE);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState(null);

  const openAdd = () => { setEditing(null); setForm(EMPTY_FEATURE); setShowModal(true); };
  const openEdit = (f) => { setEditing(f); setForm({ icon_name: f.icon_name || "FiStar", title: f.title || "", description: f.description || "", stat_label: f.stat_label || "", display_order: f.display_order || 0 }); setShowModal(true); };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (editing) {
        await adminService.updateFeature(editing.id, form);
        toast.success("Feature updated");
      } else {
        await adminService.saveFeature(form);
        toast.success("Feature created");
      }
      setShowModal(false);
      reload();
    } catch { toast.error("Failed to save feature"); }
    finally { setSaving(false); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this feature?")) return;
    setDeletingId(id);
    try {
      await adminService.deleteFeature(id);
      toast.success("Deleted");
      reload();
    } catch { toast.error("Failed to delete"); }
    finally { setDeletingId(null); }
  };

  const ICON_OPTIONS = ["FiTruck", "FiShield", "FiStar", "FiRefreshCw", "FiPackage", "FiAward", "FiHeart", "FiZap"];

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h3 className="text-base font-bold text-white">Features (Why Luxora)</h3>
        <button onClick={openAdd} className={btnPrimary}><FiPlus size={14} /> Add Feature</button>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {features.length === 0 && <p className="text-white/40 text-xs col-span-2 text-center py-8">No features yet.</p>}
        {features.map(f => (
          <div key={f.id} className="p-4 rounded-2xl border border-white/10 bg-white/5 flex justify-between items-start gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#6C4DFF] to-[#A855F7] flex items-center justify-center text-white font-black text-xs shrink-0">
              {(f.icon_name || "★").replace("Fi", "").slice(0, 2)}
            </div>
            <div className="flex-1 min-w-0">
              <div className="font-bold text-white text-sm">{f.title}</div>
              <div className="text-xs text-white/50 mt-1 line-clamp-2">{f.description}</div>
              {f.stat_label && <div className="text-[10px] text-[#6C4DFF] font-bold mt-1">{f.stat_label}</div>}
            </div>
            <div className="flex flex-col gap-1">
              <button onClick={() => openEdit(f)} className="p-1.5 rounded-lg bg-white/5 hover:bg-[#6C4DFF]/20 text-white/60 hover:text-[#6C4DFF] transition-colors"><FiEdit2 size={13} /></button>
              <button disabled={deletingId === f.id} onClick={() => handleDelete(f.id)} className="p-1.5 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 transition-colors"><FiTrash2 size={13} /></button>
            </div>
          </div>
        ))}
      </div>
      <AnimatePresence>
        {showModal && (
          <Modal title={editing ? "Edit Feature" : "Add Feature"} onClose={() => setShowModal(false)}>
            <form onSubmit={handleSave} className="space-y-4 text-xs">
              <Field label="Icon Name">
                <select value={form.icon_name} onChange={e => setForm(f => ({ ...f, icon_name: e.target.value }))} className={`${inputCls} bg-[#11111E]`}>
                  {ICON_OPTIONS.map(i => <option key={i} value={i} className="bg-[#141424]">{i}</option>)}
                </select>
              </Field>
              <Field label="Title *"><input required type="text" value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))} className={inputCls} /></Field>
              <Field label="Description"><textarea rows={3} value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} className={`${inputCls} resize-none`} /></Field>
              <div className="grid grid-cols-2 gap-3">
                <Field label="Stat Label"><input type="text" value={form.stat_label} onChange={e => setForm(f => ({ ...f, stat_label: e.target.value }))} placeholder="Same-day available" className={inputCls} /></Field>
                <Field label="Display Order"><input type="number" value={form.display_order} onChange={e => setForm(f => ({ ...f, display_order: Number(e.target.value) }))} className={inputCls} /></Field>
              </div>
              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => setShowModal(false)} className="flex-1 py-3 rounded-xl bg-white/5 hover:bg-white/10 text-white/60 font-bold transition-colors">Cancel</button>
                <button type="submit" disabled={saving} className="flex-1 py-3 rounded-xl bg-gradient-to-r from-[#6C4DFF] to-[#A855F7] text-white font-extrabold uppercase tracking-wider">{saving ? "Saving..." : "Save Feature"}</button>
              </div>
            </form>
          </Modal>
        )}
      </AnimatePresence>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════
   TAB: Deals Manager
═══════════════════════════════════════════════════════════ */
const EMPTY_DEAL = { name: "", tag: "", price: "", old_price: "", image: "", gradient_class: "from-[#6C4DFF] to-[#A855F7]", specs: ["", "", ""], display_order: 0 };

function DealsManager({ deals, reload }) {
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY_DEAL);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState(null);

  const openAdd = () => { setEditing(null); setForm(EMPTY_DEAL); setShowModal(true); };
  const openEdit = (d) => {
    setEditing(d);
    setForm({ name: d.name || "", tag: d.tag || "", price: d.price || "", old_price: d.old_price || "", image: d.image || "", gradient_class: d.gradient_class || "from-[#6C4DFF] to-[#A855F7]", specs: Array.isArray(d.specs) ? [...d.specs, "", ""].slice(0, 3) : ["", "", ""], display_order: d.display_order || 0 });
    setShowModal(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const imageUrl = await uploadOrUrl(form.image);
      const payload = { ...form, image: imageUrl, specs: form.specs.filter(Boolean) };
      if (editing) {
        await adminService.updateSpotlightDeal(editing.id, payload);
        toast.success("Deal updated");
      } else {
        await adminService.saveSpotlightDeal(payload);
        toast.success("Deal created");
      }
      setShowModal(false);
      reload();
    } catch { toast.error("Failed to save deal"); }
    finally { setSaving(false); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this deal?")) return;
    setDeletingId(id);
    try {
      await adminService.deleteSpotlightDeal(id);
      toast.success("Deleted");
      reload();
    } catch { toast.error("Failed to delete"); }
    finally { setDeletingId(null); }
  };

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h3 className="text-base font-bold text-white">Spotlight Deals</h3>
        <button onClick={openAdd} className={btnPrimary}><FiPlus size={14} /> Add Deal</button>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {deals.length === 0 && <p className="text-white/40 text-xs col-span-2 text-center py-8">No deals yet.</p>}
        {deals.map(d => (
          <div key={d.id} className="p-4 rounded-2xl border border-white/10 bg-white/5 flex gap-3 items-start">
            {d.image && <img src={d.image} alt={d.name} className="w-16 h-16 rounded-xl object-cover border border-white/10 shrink-0" />}
            <div className="flex-1 min-w-0">
              <div className="text-[10px] text-[#6C4DFF] font-extrabold uppercase">{d.tag}</div>
              <div className="font-bold text-white text-sm truncate">{d.name}</div>
              <div className="text-xs text-emerald-400 font-black mt-0.5">
                ${Number(d.price).toFixed(2)}
                {d.old_price && <span className="line-through text-white/30 ml-2 font-normal">${Number(d.old_price).toFixed(2)}</span>}
              </div>
            </div>
            <div className="flex flex-col gap-1">
              <button onClick={() => openEdit(d)} className="p-1.5 rounded-lg bg-white/5 hover:bg-[#6C4DFF]/20 text-white/60 hover:text-[#6C4DFF] transition-colors"><FiEdit2 size={13} /></button>
              <button disabled={deletingId === d.id} onClick={() => handleDelete(d.id)} className="p-1.5 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 transition-colors"><FiTrash2 size={13} /></button>
            </div>
          </div>
        ))}
      </div>
      <AnimatePresence>
        {showModal && (
          <Modal title={editing ? "Edit Deal" : "Add Spotlight Deal"} onClose={() => setShowModal(false)}>
            <form onSubmit={handleSave} className="space-y-4 text-xs">
              <Field label="Product Name *"><input required type="text" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} className={inputCls} /></Field>
              <Field label="Tag / Badge"><input type="text" value={form.tag} onChange={e => setForm(f => ({ ...f, tag: e.target.value }))} placeholder="APPLE-GRADE PRECISION" className={inputCls} /></Field>
              <div className="grid grid-cols-2 gap-3">
                <Field label="Price ($) *"><input required type="number" step="0.01" value={form.price} onChange={e => setForm(f => ({ ...f, price: e.target.value }))} className={inputCls} /></Field>
                <Field label="Old Price ($)"><input type="number" step="0.01" value={form.old_price} onChange={e => setForm(f => ({ ...f, old_price: e.target.value }))} className={inputCls} /></Field>
              </div>
              <ImagePicker value={form.image} onChange={v => setForm(f => ({ ...f, image: v }))} />
              <Field label="Specs (3 bullet points)">
                {form.specs.map((s, i) => (
                  <input key={i} type="text" value={s} onChange={e => setForm(f => { const specs = [...f.specs]; specs[i] = e.target.value; return { ...f, specs }; })} placeholder={`Spec ${i + 1}`} className={`${inputCls} mb-2`} />
                ))}
              </Field>
              <Field label="Display Order"><input type="number" value={form.display_order} onChange={e => setForm(f => ({ ...f, display_order: Number(e.target.value) }))} className={inputCls} /></Field>
              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => setShowModal(false)} className="flex-1 py-3 rounded-xl bg-white/5 hover:bg-white/10 text-white/60 font-bold transition-colors">Cancel</button>
                <button type="submit" disabled={saving} className="flex-1 py-3 rounded-xl bg-gradient-to-r from-[#6C4DFF] to-[#A855F7] text-white font-extrabold uppercase tracking-wider">{saving ? "Saving..." : "Save Deal"}</button>
              </div>
            </form>
          </Modal>
        )}
      </AnimatePresence>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════
   TAB: Trending Products Manager
   ═══════════════════════════════════════════════════════════ */
const EMPTY_TRENDING = { name: "", tag: "", price: "", old_price: "", image: "", rating: 5, reviews_count: 0, display_order: 0, product_id: "" };

function TrendingManager({ items, reload }) {
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY_TRENDING);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState(null);

  const openAdd = () => { setEditing(null); setForm(EMPTY_TRENDING); setShowModal(true); };
  const openEdit = (t) => {
    setEditing(t);
    setForm({ 
      name: t.name || "", 
      tag: t.tag || "", 
      price: t.price || "", 
      old_price: t.old_price || "", 
      image: t.image || "", 
      rating: t.rating || 5, 
      reviews_count: t.reviews_count || 0, 
      display_order: t.display_order || 0,
      product_id: t.product_id || ""
    });
    setShowModal(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const imageUrl = await uploadOrUrl(form.image);
      const payload = { ...form, image: imageUrl };
      if (editing) {
        await adminService.updateTrendingProduct(editing.id, payload);
        toast.success("Trending product updated");
      } else {
        await adminService.saveTrendingProduct(payload);
        toast.success("Trending product created");
      }
      setShowModal(false);
      reload();
    } catch { toast.error("Failed to save trending product"); }
    finally { setSaving(false); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this trending product?")) return;
    setDeletingId(id);
    try {
      await adminService.deleteTrendingProduct(id);
      toast.success("Deleted");
      reload();
    } catch { toast.error("Failed to delete"); }
    finally { setDeletingId(null); }
  };

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h3 className="text-base font-bold text-white">Trending Products (Home Carousel)</h3>
        <button onClick={openAdd} className={btnPrimary}><FiPlus size={14} /> Add Trending Product</button>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {items.length === 0 && <p className="text-white/40 text-xs col-span-2 text-center py-8">No trending products yet.</p>}
        {items.map(t => (
          <div key={t.id} className="p-4 rounded-2xl border border-white/10 bg-white/5 flex gap-3 items-start">
            {t.image && <img src={t.image} alt={t.name} className="w-16 h-16 rounded-xl object-cover border border-white/10 shrink-0" />}
            <div className="flex-1 min-w-0">
              <div className="text-[10px] text-[#6C4DFF] font-extrabold uppercase">{t.tag}</div>
              <div className="font-bold text-white text-sm truncate">{t.name}</div>
              <div className="text-xs text-emerald-400 font-black mt-0.5">
                ${Number(t.price).toFixed(2)}
                {t.old_price && <span className="line-through text-white/30 ml-2 font-normal">${Number(t.old_price).toFixed(2)}</span>}
              </div>
            </div>
            <div className="flex flex-col gap-1">
              <button onClick={() => openEdit(t)} className="p-1.5 rounded-lg bg-white/5 hover:bg-[#6C4DFF]/20 text-white/60 hover:text-[#6C4DFF] transition-colors"><FiEdit2 size={13} /></button>
              <button disabled={deletingId === t.id} onClick={() => handleDelete(t.id)} className="p-1.5 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 transition-colors"><FiTrash2 size={13} /></button>
            </div>
          </div>
        ))}
      </div>
      <AnimatePresence>
        {showModal && (
          <Modal title={editing ? "Edit Trending Product" : "Add Trending Product"} onClose={() => setShowModal(false)}>
            <form onSubmit={handleSave} className="space-y-4 text-xs">
              <Field label="Linked Product ID (optional)"><input type="number" value={form.product_id} onChange={e => setForm(f => ({ ...f, product_id: e.target.value }))} placeholder="e.g. 1" className={inputCls} /></Field>
              <Field label="Product Name *"><input required type="text" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} className={inputCls} /></Field>
              <Field label="Tag / Badge"><input type="text" value={form.tag} onChange={e => setForm(f => ({ ...f, tag: e.target.value }))} placeholder="Bestseller" className={inputCls} /></Field>
              <div className="grid grid-cols-2 gap-3">
                <Field label="Price ($) *"><input required type="number" step="0.01" value={form.price} onChange={e => setForm(f => ({ ...f, price: e.target.value }))} className={inputCls} /></Field>
                <Field label="Old Price ($)"><input type="number" step="0.01" value={form.old_price} onChange={e => setForm(f => ({ ...f, old_price: e.target.value }))} className={inputCls} /></Field>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <Field label="Rating (1-5)"><input type="number" step="0.1" min="1" max="5" value={form.rating} onChange={e => setForm(f => ({ ...f, rating: e.target.value }))} className={inputCls} /></Field>
                <Field label="Reviews Count"><input type="number" value={form.reviews_count} onChange={e => setForm(f => ({ ...f, reviews_count: Number(e.target.value) }))} className={inputCls} /></Field>
              </div>
              <ImagePicker value={form.image} onChange={v => setForm(f => ({ ...f, image: v }))} />
              <Field label="Display Order"><input type="number" value={form.display_order} onChange={e => setForm(f => ({ ...f, display_order: Number(e.target.value) }))} className={inputCls} /></Field>
              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => setShowModal(false)} className="flex-1 py-3 rounded-xl bg-white/5 hover:bg-white/10 text-white/60 font-bold transition-colors">Cancel</button>
                <button type="submit" disabled={saving} className="flex-1 py-3 rounded-xl bg-gradient-to-r from-[#6C4DFF] to-[#A855F7] text-white font-extrabold uppercase tracking-wider">{saving ? "Saving..." : "Save Product"}</button>
              </div>
            </form>
          </Modal>
        )}
      </AnimatePresence>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════
   TAB: Testimonial Manager
═══════════════════════════════════════════════════════════ */
const EMPTY_TESTIMONIAL = { name: "", role: "", comment: "", rating: 5, avatar: "", display_order: 0, is_active: 1 };

function TestimonialManager({ testimonials, reload }) {
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY_TESTIMONIAL);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState(null);

  const openAdd = () => { setEditing(null); setForm(EMPTY_TESTIMONIAL); setShowModal(true); };
  const openEdit = (t) => {
    setEditing(t);
    setForm({ name: t.name || "", role: t.role || "", comment: t.comment || "", rating: t.rating || 5, avatar: t.avatar || "", display_order: t.display_order || 0, is_active: t.is_active ?? 1 });
    setShowModal(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const avatarUrl = await uploadOrUrl(form.avatar);
      const payload = { ...form, avatar: avatarUrl };
      if (editing) {
        await adminService.updateTestimonial(editing.id, payload);
        toast.success("Testimonial updated");
      } else {
        await adminService.saveTestimonial(payload);
        toast.success("Testimonial created");
      }
      setShowModal(false);
      reload();
    } catch { toast.error("Failed to save testimonial"); }
    finally { setSaving(false); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this testimonial?")) return;
    setDeletingId(id);
    try {
      await adminService.deleteTestimonial(id);
      toast.success("Deleted");
      reload();
    } catch { toast.error("Failed to delete"); }
    finally { setDeletingId(null); }
  };

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h3 className="text-base font-bold text-white">Customer Testimonials</h3>
        <button onClick={openAdd} className={btnPrimary}><FiPlus size={14} /> Add Testimonial</button>
      </div>
      <div className="grid grid-cols-1 gap-3">
        {testimonials.length === 0 && <p className="text-white/40 text-xs text-center py-8">No testimonials yet.</p>}
        {testimonials.map(t => (
          <div key={t.id} className="p-4 rounded-2xl border border-white/10 bg-white/5 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              {t.avatar
                ? <img src={t.avatar} alt={t.name} className="w-10 h-10 rounded-full object-cover border border-white/10 shrink-0" />
                : <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#6C4DFF] to-[#A855F7] flex items-center justify-center text-white font-black text-xs shrink-0">{(t.name || "?")[0]}</div>
              }
              <div>
                <div className="font-bold text-white">{t.name}</div>
                <div className="text-[10px] text-white/50">{t.role}</div>
                <div className="text-amber-400 text-xs">{"★".repeat(Number(t.rating || 0))}</div>
                <div className="text-[11px] text-white/60 italic mt-0.5 line-clamp-1">"{t.comment}"</div>
              </div>
            </div>
            <div className="flex flex-col gap-1 shrink-0">
              <button onClick={() => openEdit(t)} className="p-1.5 rounded-lg bg-white/5 hover:bg-[#6C4DFF]/20 text-white/60 hover:text-[#6C4DFF] transition-colors"><FiEdit2 size={13} /></button>
              <button disabled={deletingId === t.id} onClick={() => handleDelete(t.id)} className="p-1.5 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 transition-colors"><FiTrash2 size={13} /></button>
            </div>
          </div>
        ))}
      </div>
      <AnimatePresence>
        {showModal && (
          <Modal title={editing ? "Edit Testimonial" : "Add Testimonial"} onClose={() => setShowModal(false)}>
            <form onSubmit={handleSave} className="space-y-4 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <Field label="Name *"><input required type="text" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} className={inputCls} /></Field>
                <Field label="Role / Title"><input type="text" value={form.role} onChange={e => setForm(f => ({ ...f, role: e.target.value }))} placeholder="Verified Buyer" className={inputCls} /></Field>
              </div>
              <Field label="Review Comment">
                <textarea rows={3} value={form.comment} onChange={e => setForm(f => ({ ...f, comment: e.target.value }))} placeholder="Share your experience..." className={`${inputCls} resize-none`} />
              </Field>
              <div className="grid grid-cols-2 gap-3">
                <Field label="Rating (1–5)">
                  <div className="flex items-center gap-2">
                    <input type="range" min="1" max="5" step="1" value={form.rating} onChange={e => setForm(f => ({ ...f, rating: Number(e.target.value) }))} className="flex-1" />
                    <span className="font-black text-amber-400 text-base">{"★".repeat(form.rating)}</span>
                  </div>
                </Field>
                <Field label="Display Order"><input type="number" value={form.display_order} onChange={e => setForm(f => ({ ...f, display_order: Number(e.target.value) }))} className={inputCls} /></Field>
              </div>
              <ImagePicker value={form.avatar} onChange={v => setForm(f => ({ ...f, avatar: v }))} label="Avatar Photo" />
              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => setShowModal(false)} className="flex-1 py-3 rounded-xl bg-white/5 hover:bg-white/10 text-white/60 font-bold transition-colors">Cancel</button>
                <button type="submit" disabled={saving} className="flex-1 py-3 rounded-xl bg-gradient-to-r from-[#6C4DFF] to-[#A855F7] text-white font-extrabold uppercase tracking-wider">{saving ? "Saving..." : "Save Testimonial"}</button>
              </div>
            </form>
          </Modal>
        )}
      </AnimatePresence>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════
   MAIN AdminCMS
═══════════════════════════════════════════════════════════ */
export default function AdminCMS() {
  const [activeTab, setActiveTab] = useState("hero");
  const [loading, setLoading] = useState(true);
  const [cmsData, setCmsData] = useState({
    heroSlides: [],
    banners: [],
    testimonials: [],
    features: [],
    spotlightDeals: [],
    trendingProducts: []
  });

  const loadCMSData = useCallback(async () => {
    setLoading(true);
    try {
      const data = await adminService.fetchCMSData();
      setCmsData({
        heroSlides: data.heroSlides || [],
        banners: data.banners || [],
        testimonials: data.testimonials || [],
        features: data.features || [],
        spotlightDeals: data.spotlightDeals || [],
        trendingProducts: data.trendingProducts || [],
      });
    } catch {
      toast.error("Failed to load CMS data");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { loadCMSData(); }, [loadCMSData]);

  const TABS = [
    { id: "hero", label: "Hero Slider", count: cmsData.heroSlides.length },
    { id: "banners", label: "Promo Banners", count: cmsData.banners.length },
    { id: "features", label: "Why Luxora", count: cmsData.features.length },
    { id: "deals", label: "Spotlight Deals", count: cmsData.spotlightDeals.length },
    { id: "trending", label: "Trending Products", count: cmsData.trendingProducts.length },
    { id: "testimonials", label: "Testimonials", count: cmsData.testimonials.length },
  ];

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between p-6 rounded-3xl bg-[#141424]/90 border border-white/10 shadow-xl gap-4">
        <div>
          <span className="text-[10px] font-black uppercase tracking-widest text-[#6C4DFF]">Master Control Panel</span>
          <h1 className="text-2xl font-extrabold text-white tracking-tight">Content Management</h1>
          <p className="text-xs text-white/50 mt-1">Manage all homepage sections, banners, and dynamic content.</p>
        </div>
        <button onClick={loadCMSData} className="flex items-center gap-2 px-4 py-2 rounded-full bg-white/5 hover:bg-white/10 text-xs font-bold text-white border border-white/10 transition-colors">
          <FiRefreshCw size={13} className={loading ? "animate-spin" : ""} /> Refresh CMS
        </button>
      </div>

      {/* Tabs */}
      <div className="flex overflow-x-auto gap-2 pb-2 scrollbar-none">
        {TABS.map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`flex items-center gap-2 px-5 py-2.5 rounded-full text-xs font-bold whitespace-nowrap transition-all ${
              activeTab === tab.id
                ? "bg-gradient-to-r from-[#6C4DFF] to-[#A855F7] text-white shadow-lg"
                : "bg-white/5 text-white/60 hover:bg-white/10 hover:text-white"
            }`}
          >
            {tab.label}
            <span className={`text-[10px] px-1.5 py-0.5 rounded-full font-black ${activeTab === tab.id ? "bg-white/20 text-white" : "bg-[#6C4DFF]/20 text-[#6C4DFF]"}`}>
              {tab.count}
            </span>
          </button>
        ))}
      </div>

      {/* Tab Content */}
      <div className="bg-[#141424]/90 border border-white/10 rounded-3xl p-6 shadow-xl">
        {loading ? (
          <div className="space-y-4 animate-pulse">
            <div className="h-6 bg-white/10 rounded w-1/4" />
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="h-16 bg-white/5 rounded-2xl" />
            ))}
          </div>
        ) : (
          <>
            {activeTab === "hero" && <HeroManager slides={cmsData.heroSlides} reload={loadCMSData} />}
            {activeTab === "banners" && <BannerManager banners={cmsData.banners} reload={loadCMSData} />}
            {activeTab === "features" && <FeatureManager features={cmsData.features} reload={loadCMSData} />}
            {activeTab === "deals" && <DealsManager deals={cmsData.spotlightDeals} reload={loadCMSData} />}
            {activeTab === "trending" && <TrendingManager items={cmsData.trendingProducts} reload={loadCMSData} />}
            {activeTab === "testimonials" && <TestimonialManager testimonials={cmsData.testimonials} reload={loadCMSData} />}
          </>
        )}
      </div>
    </div>
  );
}
