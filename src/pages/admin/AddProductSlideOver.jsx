import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { adminService } from "../../services/adminService";
import { 
  FiX, 
  FiCheck, 
  FiUploadCloud, 
  FiDollarSign, 
  FiBox, 
  FiImage, 
  FiGlobe, 
  FiSend,
  FiArrowRight,
  FiArrowLeft
} from "react-icons/fi";

/**
 * AddProductSlideOver - Multi-Step Drawer Form for Adding / Editing Products
 * Steps:
 * 1. Basic Info (Name, Slug, Description, Brand, Category)
 * 2. Pricing & Taxes (Price, Sale Price, Tax, Discount)
 * 3. Inventory & Shipping (SKU, Barcode, Stock Quantity, Low Stock Alert, Weight)
 * 4. Media & Gallery (Image Upload & Gallery)
 * 5. SEO & Metadata (Meta Title, Meta Description, Keywords)
 * 6. Publish Settings (Draft, Scheduled, Published, Featured)
 */
export default function AddProductSlideOver({ isOpen, onClose, onSave, categories = [], initialData = null }) {
  const [currentStep, setCurrentStep] = useState(1);
  const [formData, setFormData] = useState({
    name: "",
    slug: "",
    brand: "Luxora",
    category_id: "1",
    description: "",
    price: "",
    old_price: "",
    tax: "0",
    discount: "0",
    sku: "",
    barcode: "",
    stock: "15",
    low_stock_threshold: "5",
    weight: "0.5",
    image: "",
    hover_image: "",
    gallery: [],
    meta_title: "",
    meta_description: "",
    status: "active",
    is_featured: true,
    is_best_seller: false,
    is_new_arrival: true,
  });

  useEffect(() => {
    if (initialData && isOpen) {
      setFormData({
        ...initialData,
        price: initialData.price || "",
        old_price: initialData.oldPrice || "",
        stock: initialData.stockCount || initialData.stock?.replace(/[^0-9]/g, '') || "15",
        category_id: categories.find(c => c.name === initialData.category)?.id || "1",
        gallery: Array.isArray(initialData.gallery) ? initialData.gallery : [],
      });
      setCurrentStep(1);
    } else if (!isOpen) {
      // Reset when closed
      setFormData({
        name: "", slug: "", brand: "Luxora", category_id: "1", description: "", price: "", old_price: "", tax: "0", discount: "0", sku: "", barcode: "", stock: "15", low_stock_threshold: "5", weight: "0.5", image: "", hover_image: "", gallery: [], meta_title: "", meta_description: "", status: "active", is_featured: true, is_best_seller: false, is_new_arrival: true,
      });
      setCurrentStep(1);
    }
  }, [initialData, isOpen, categories]);

  const setAsMainImage = (index) => {
    const newMain = formData.gallery[index];
    const oldMain = formData.image;
    
    const updatedGallery = [...formData.gallery];
    if (oldMain) {
      updatedGallery[index] = oldMain;
    } else {
      updatedGallery.splice(index, 1);
    }
    
    setFormData(prev => ({
      ...prev,
      image: newMain,
      gallery: updatedGallery
    }));
  };

  const STEPS = [
    { id: 1, title: "Basic Info", icon: FiBox },
    { id: 2, title: "Pricing", icon: FiDollarSign },
    { id: 3, title: "Inventory", icon: FiBox },
    { id: 4, title: "Media", icon: FiImage },
    { id: 5, title: "SEO", icon: FiGlobe },
    { id: 6, title: "Publish", icon: FiSend },
  ];

  const handleNext = () => {
    if (currentStep < 6) setCurrentStep(currentStep + 1);
  };

  const handlePrev = () => {
    if (currentStep > 1) setCurrentStep(currentStep - 1);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Upload Main Image
    let finalImageUrl = formData.image || "https://images.unsplash.com/photo-1549465220-1a8b9238cd48?q=80&w=600";
    if (formData.image && formData.image.startsWith("data:image")) {
      try {
        const fetchRes = await fetch(formData.image);
        const blob = await fetchRes.blob();
        const file = new File([blob], 'product-image.jpg', { type: blob.type });
        const fd = new FormData();
        fd.append('image', file);
        fd.append('category', 'products');
        const uploadData = await adminService.uploadImage(fd);
        if (uploadData && uploadData.url) {
          finalImageUrl = uploadData.url;
        } else if (uploadData && typeof uploadData === "string") {
          finalImageUrl = uploadData;
        }
      } catch (err) {
        console.error("Failed to upload main image", err);
      }
    }

    // Upload Gallery Images
    const finalGallery = [];
    if (formData.gallery && Array.isArray(formData.gallery)) {
      for (const imgItem of formData.gallery) {
        if (imgItem && imgItem.startsWith("data:image")) {
          try {
            const fetchRes = await fetch(imgItem);
            const blob = await fetchRes.blob();
            const file = new File([blob], 'gallery-image.jpg', { type: blob.type });
            const fd = new FormData();
            fd.append('image', file);
            fd.append('category', 'products');
            const uploadData = await adminService.uploadImage(fd);
            if (uploadData && uploadData.url) {
              finalGallery.push(uploadData.url);
            } else if (uploadData && typeof uploadData === "string") {
              finalGallery.push(uploadData);
            }
          } catch (err) {
            console.error("Failed to upload gallery image", err);
          }
        } else if (imgItem) {
          finalGallery.push(imgItem);
        }
      }
    }

    const formatted = {
      id: initialData?.id || `p_${Date.now()}`,
      slug: formData.slug || formData.name.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
      ...formData,
      price: parseFloat(formData.price || 0),
      oldPrice: formData.old_price ? parseFloat(formData.old_price) : null,
      stockCount: parseInt(formData.stock || 10),
      stock: `${formData.stock} In Stock`,
      category: categories.find(c => String(c.id) === String(formData.category_id))?.name || "Electronics",
      image: finalImageUrl,
      gallery: finalGallery,
      rating: initialData?.rating || 5.0,
      reviews: initialData?.reviews || 0,
    };
    
    try {
      if (initialData) {
        await adminService.updateProduct(formatted.id, formatted);
      } else {
        await adminService.createProduct(formatted);
      }
      onSave(formatted);
      onClose();
    } catch (err) {
      alert("Failed to save product: " + err.message);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[99999] flex justify-end bg-black/60 backdrop-blur-sm">
      <motion.div
        initial={{ x: "100%" }}
        animate={{ x: 0 }}
        exit={{ x: "100%" }}
        transition={{ type: "spring", damping: 25, stiffness: 280 }}
        className="w-full max-w-2xl h-full bg-[#0F0F1A] border-l border-white/10 text-white flex flex-col shadow-2xl overflow-hidden"
      >
        {/* Drawer Header */}
        <div className="flex items-center justify-between p-6 border-b border-white/10 bg-[#141424]">
          <div>
            <span className="text-[10px] font-black uppercase tracking-widest text-[#6C4DFF]">
              Luxora Product Creator
            </span>
            <h2 className="text-xl font-extrabold tracking-tight mt-0.5">
              {initialData ? "Edit Product" : "Add New Product"}
            </h2>
          </div>

          <button
            onClick={onClose}
            className="w-9 h-9 rounded-full bg-white/5 hover:bg-white/10 flex items-center justify-center text-white/70 hover:text-white transition-colors"
          >
            <FiX size={18} />
          </button>
        </div>

        {/* Multi-Step Progress Stepper */}
        <div className="flex items-center justify-between px-6 py-3 bg-[#11111E] border-b border-white/5 overflow-x-auto gap-2">
          {STEPS.map((step) => {
            const StepIcon = step.icon;
            const isActive = currentStep === step.id;
            const isCompleted = currentStep > step.id;

            return (
              <button
                key={step.id}
                onClick={() => setCurrentStep(step.id)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[11px] font-bold transition-all whitespace-nowrap ${
                  isActive
                    ? "bg-[#6C4DFF] text-white shadow-md"
                    : isCompleted
                    ? "bg-emerald-500/20 text-emerald-400"
                    : "bg-white/5 text-white/40 hover:text-white/80"
                }`}
              >
                {isCompleted ? <FiCheck size={12} /> : <StepIcon size={12} />}
                <span>{step.title}</span>
              </button>
            );
          })}
        </div>

        {/* Step Content Form */}
        <form id="add-product-form" onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-6 space-y-6">
          <AnimatePresence mode="wait">
            {currentStep === 1 && (
              <motion.div
                key="step1"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-4"
              >
                <div className="space-y-1">
                  <label className="text-xs font-bold uppercase tracking-wider text-white/60">Product Title</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Sony WH-1000XM5 Wireless Headphones"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 focus:border-[#6C4DFF] outline-none text-sm"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-xs font-bold uppercase tracking-wider text-white/60">Brand</label>
                    <input
                      type="text"
                      placeholder="e.g. Sony"
                      value={formData.brand}
                      onChange={(e) => setFormData({ ...formData, brand: e.target.value })}
                      className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 focus:border-[#6C4DFF] outline-none text-sm"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-bold uppercase tracking-wider text-white/60">Category</label>
                    <select
                      value={formData.category_id}
                      onChange={(e) => setFormData({ ...formData, category_id: e.target.value })}
                      className="w-full px-4 py-3 rounded-xl bg-[#141424] border border-white/10 focus:border-[#6C4DFF] outline-none text-sm"
                    >
                      {categories.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.name}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold uppercase tracking-wider text-white/60">Description</label>
                  <textarea
                    rows={4}
                    placeholder="Detailed luxury product description..."
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 focus:border-[#6C4DFF] outline-none text-sm resize-none"
                  />
                </div>
              </motion.div>
            )}

            {currentStep === 2 && (
              <motion.div
                key="step2"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-4"
              >
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-xs font-bold uppercase tracking-wider text-white/60">Regular Price ($)</label>
                    <input
                      type="number"
                      step="0.01"
                      required
                      placeholder="398.00"
                      value={formData.price}
                      onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                      className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 focus:border-[#6C4DFF] outline-none text-sm"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-bold uppercase tracking-wider text-white/60">Compare Old Price ($)</label>
                    <input
                      type="number"
                      step="0.01"
                      placeholder="449.00"
                      value={formData.old_price}
                      onChange={(e) => setFormData({ ...formData, old_price: e.target.value })}
                      className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 focus:border-[#6C4DFF] outline-none text-sm"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-xs font-bold uppercase tracking-wider text-white/60">Tax Rate (%)</label>
                    <input
                      type="number"
                      placeholder="0"
                      value={formData.tax}
                      onChange={(e) => setFormData({ ...formData, tax: e.target.value })}
                      className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 focus:border-[#6C4DFF] outline-none text-sm"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-bold uppercase tracking-wider text-white/60">Discount (%)</label>
                    <input
                      type="number"
                      placeholder="0"
                      value={formData.discount}
                      onChange={(e) => setFormData({ ...formData, discount: e.target.value })}
                      className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 focus:border-[#6C4DFF] outline-none text-sm"
                    />
                  </div>
                </div>
              </motion.div>
            )}

            {currentStep === 3 && (
              <motion.div
                key="step3"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-4"
              >
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-xs font-bold uppercase tracking-wider text-white/60">SKU Code</label>
                    <input
                      type="text"
                      placeholder="SKU-SONY-XM5"
                      value={formData.sku}
                      onChange={(e) => setFormData({ ...formData, sku: e.target.value })}
                      className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 focus:border-[#6C4DFF] outline-none text-sm"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-bold uppercase tracking-wider text-white/60">Stock Quantity</label>
                    <input
                      type="number"
                      required
                      placeholder="15"
                      value={formData.stock}
                      onChange={(e) => setFormData({ ...formData, stock: e.target.value })}
                      className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 focus:border-[#6C4DFF] outline-none text-sm"
                    />
                  </div>
                </div>
              </motion.div>
            )}

            {currentStep === 4 && (
              <motion.div
                key="step4"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-5"
              >
                {/* ═══════════════════════════════════════════════════════════
                    MAIN PRODUCT IMAGE
                    ═══════════════════════════════════════════════════════════ */}
                <div className="space-y-3 p-4 rounded-2xl bg-white/5 border border-white/10">
                  <h4 className="text-xs font-black uppercase tracking-widest text-[#6C4DFF]">Main Product Image</h4>
                  
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold uppercase tracking-wider text-white/50">Main Image URL</label>
                    <input
                      type="url"
                      placeholder="https://images.unsplash.com/... or upload local image below"
                      value={formData.image}
                      onChange={(e) => setFormData({ ...formData, image: e.target.value })}
                      className="w-full px-4 py-2.5 rounded-xl bg-white/5 border border-white/10 focus:border-[#6C4DFF] outline-none text-xs text-white"
                    />
                  </div>

                  <input
                    type="file"
                    id="local-product-image-input"
                    accept="image/*"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) {
                        const reader = new FileReader();
                        reader.onload = (event) => {
                          setFormData({ ...formData, image: event.target?.result });
                        };
                        reader.readAsDataURL(file);
                      }
                    }}
                    className="hidden"
                  />

                  <div
                    onClick={() => document.getElementById("local-product-image-input")?.click()}
                    onDragOver={(e) => e.preventDefault()}
                    onDrop={(e) => {
                      e.preventDefault();
                      const file = e.dataTransfer.files?.[0];
                      if (file) {
                        const reader = new FileReader();
                        reader.onload = (event) => {
                          setFormData({ ...formData, image: event.target?.result });
                        };
                        reader.readAsDataURL(file);
                      }
                    }}
                    className="p-5 border border-dashed border-white/20 hover:border-[#6C4DFF] hover:bg-[#6C4DFF]/5 rounded-xl flex flex-col items-center justify-center text-center cursor-pointer bg-white/5 transition-all group"
                  >
                    {formData.image ? (
                      <div className="space-y-2 flex flex-col items-center">
                        <img
                          src={formData.image}
                          alt="Main Preview"
                          className="w-24 h-24 rounded-lg object-cover border border-[#6C4DFF] shadow-lg"
                        />
                        <span className="text-[10px] font-bold text-emerald-400 flex items-center gap-1">
                          <FiCheck size={12} /> Click to change main image
                        </span>
                      </div>
                    ) : (
                      <>
                        <FiUploadCloud size={20} className="text-[#6C4DFF] mb-1.5" />
                        <p className="text-[11px] font-bold text-white">Select main image from device</p>
                        <p className="text-[9px] text-white/40">PNG, JPG, WEBP</p>
                      </>
                    )}
                  </div>
                </div>

                {/* ═══════════════════════════════════════════════════════════
                    PRODUCT GALLERY (MULTIPLE IMAGES)
                    ═══════════════════════════════════════════════════════════ */}
                <div className="space-y-4 p-4 rounded-2xl bg-white/5 border border-white/10">
                  <div className="flex items-center justify-between">
                    <h4 className="text-xs font-black uppercase tracking-widest text-[#6C4DFF]">Product Gallery Images</h4>
                    <button
                      type="button"
                      onClick={() => document.getElementById("local-product-gallery-input")?.click()}
                      className="text-[10px] font-extrabold uppercase tracking-widest text-[#FFD166] hover:underline flex items-center gap-1"
                    >
                      + Upload Files
                    </button>
                  </div>

                  <input
                    type="file"
                    id="local-product-gallery-input"
                    accept="image/*"
                    multiple
                    onChange={(e) => {
                      const files = Array.from(e.target.files || []);
                      files.forEach(file => {
                        const reader = new FileReader();
                        reader.onload = (event) => {
                          if (event.target?.result) {
                            setFormData(prev => ({
                              ...prev,
                              gallery: [...(prev.gallery || []), event.target.result]
                            }));
                          }
                        };
                        reader.readAsDataURL(file);
                      });
                    }}
                    className="hidden"
                  />

                  {/* Thumbnails grid */}
                  <div className="grid grid-cols-4 gap-3">
                    {(formData.gallery || []).map((imgUrl, index) => (
                      <div key={index} className="relative aspect-square rounded-xl overflow-hidden border border-white/10 bg-white/5 group">
                        <img src={imgUrl} alt={`Gallery item ${index}`} className="w-full h-full object-cover" />
                        
                        {/* Overlay actions on hover */}
                        <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col items-center justify-center gap-1.5 p-1">
                          <button
                            type="button"
                            onClick={() => setAsMainImage(index)}
                            className="w-full py-1 rounded bg-[#6C4DFF] hover:bg-[#6C4DFF]/80 text-[8px] font-black uppercase text-white shadow transition-all active:scale-95 text-center"
                            title="Set as main image"
                          >
                            Set Main
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setFormData(prev => ({
                                ...prev,
                                gallery: prev.gallery.filter((_, i) => i !== index)
                              }));
                            }}
                            className="w-full py-1 rounded bg-red-500/80 hover:bg-red-500 text-[8px] font-black uppercase text-white shadow transition-all active:scale-95 text-center"
                            title="Remove image"
                          >
                            Remove
                          </button>
                        </div>
                      </div>
                    ))}

                    <div
                      onClick={() => document.getElementById("local-product-gallery-input")?.click()}
                      className="border border-dashed border-white/20 hover:border-[#6C4DFF] hover:bg-[#6C4DFF]/5 rounded-xl flex flex-col items-center justify-center text-center cursor-pointer aspect-square bg-white/5 transition-all text-white/40 hover:text-white group"
                    >
                      <FiUploadCloud size={18} className="mb-1 text-white/30 group-hover:text-white" />
                      <span className="text-[9px] font-bold">Add Images</span>
                    </div>
                  </div>

                  {/* Add URL directly */}
                  <div className="flex gap-2">
                    <input
                      type="url"
                      id="new-gallery-url-input"
                      placeholder="Or paste direct image URL here..."
                      className="flex-1 px-3 py-2 rounded-xl bg-white/5 border border-white/10 focus:border-[#6C4DFF] outline-none text-xs text-white"
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          const val = e.currentTarget.value.trim();
                          if (val) {
                            setFormData(prev => ({ ...prev, gallery: [...(prev.gallery || []), val] }));
                            e.currentTarget.value = "";
                          }
                        }
                      }}
                    />
                    <button
                      type="button"
                      onClick={() => {
                        const inputEl = document.getElementById("new-gallery-url-input");
                        const val = inputEl?.value.trim();
                        if (val) {
                          setFormData(prev => ({ ...prev, gallery: [...(prev.gallery || []), val] }));
                          inputEl.value = "";
                        }
                      }}
                      className="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-bold transition-all border border-white/5 active:scale-95"
                    >
                      Add
                    </button>
                  </div>
                </div>
              </motion.div>
            )}

            {currentStep === 5 && (
              <motion.div
                key="step5"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-4"
              >
                <div className="space-y-1">
                  <label className="text-xs font-bold uppercase tracking-wider text-white/60">Meta Title</label>
                  <input
                    type="text"
                    placeholder="SEO Optimized Title..."
                    value={formData.meta_title}
                    onChange={(e) => setFormData({ ...formData, meta_title: e.target.value })}
                    className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 focus:border-[#6C4DFF] outline-none text-sm"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold uppercase tracking-wider text-white/60">Meta Description</label>
                  <textarea
                    rows={3}
                    placeholder="Meta search engine description..."
                    value={formData.meta_description}
                    onChange={(e) => setFormData({ ...formData, meta_description: e.target.value })}
                    className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 focus:border-[#6C4DFF] outline-none text-sm resize-none"
                  />
                </div>
              </motion.div>
            )}

            {currentStep === 6 && (
              <motion.div
                key="step6"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-4"
              >
                <div className="p-4 rounded-2xl bg-white/5 border border-white/10 space-y-3">
                  <span className="text-xs font-bold uppercase tracking-wider text-[#6C4DFF]">Visibility & Badges</span>
                  
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-medium">Featured Product</span>
                    <input
                      type="checkbox"
                      checked={formData.is_featured}
                      onChange={(e) => setFormData({ ...formData, is_featured: e.target.checked })}
                      className="w-4 h-4 accent-[#6C4DFF] cursor-pointer"
                    />
                  </div>

                  <div className="flex items-center justify-between">
                    <span className="text-xs font-medium">Bestseller Badge</span>
                    <input
                      type="checkbox"
                      checked={formData.is_best_seller}
                      onChange={(e) => setFormData({ ...formData, is_best_seller: e.target.checked })}
                      className="w-4 h-4 accent-[#6C4DFF] cursor-pointer"
                    />
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </form>

        {/* Drawer Footer Controls */}
        <div className="p-6 border-t border-white/10 bg-[#141424] flex items-center justify-between">
          <button
            type="button"
            onClick={handlePrev}
            disabled={currentStep === 1}
            className="flex items-center gap-2 px-4 py-2.5 rounded-full bg-white/5 hover:bg-white/10 disabled:opacity-30 disabled:pointer-events-none text-xs font-bold uppercase tracking-wider"
          >
            <FiArrowLeft size={14} /> Back
          </button>

          {currentStep < 6 ? (
            <button
              type="button"
              onClick={handleNext}
              className="flex items-center gap-2 px-6 py-2.5 rounded-full bg-gradient-to-r from-[#6C4DFF] to-[#A855F7] text-white font-extrabold text-xs uppercase tracking-wider shadow-lg hover:opacity-90 transition-opacity"
            >
              Next <FiArrowRight size={14} />
            </button>
          ) : (
            <button
              type="submit"
              form="add-product-form"
              className="flex items-center gap-2 px-6 py-2.5 rounded-full bg-gradient-to-r from-emerald-500 to-teal-500 text-white font-extrabold text-xs uppercase tracking-wider shadow-lg hover:opacity-90 transition-opacity"
            >
              <FiCheck size={14} /> Publish Product
            </button>
          )}
        </div>
      </motion.div>
    </div>
  );
}
