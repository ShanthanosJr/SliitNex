import { useState } from "react";
import { useSelector, useDispatch } from "react-redux";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { createListing, toBase64, getListings } from "../../utils/marketplaceApi";
import { setListings, setLoading, setError } from "../../redux/slices/marketplaceSlice";

const categories = ["Books", "Electronics", "Stationery", "Clothing", "Bags", "Gaming", "Other"];
const conditions = ["Brand New", "Good", "Fair"];

const fadeUp = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0, transition: { duration: 0.5, ease: "easeOut" } },
};

export default function CreateListingPage() {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const currentUser = useSelector((state) => state.auth.user);
  const ownerKey = currentUser?.sliitId || currentUser?._id || currentUser?.username || "demo-rk";
  const sellerName = currentUser ? `${currentUser.firstName || ""} ${currentUser.lastName || ""}`.trim() || currentUser?.username || "SLIIT Student" : "SLIIT Student";
  const [form, setForm] = useState({
    title: "", category: "", condition: "", price: "", negotiable: false, description: "", image: null,
  });
  const [errors, setErrors] = useState({});
  const [preview, setPreview] = useState(null);
  const [submitted, setSubmitted] = useState(false);
  const [createdListingId, setCreatedListingId] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [dropdownOpen, setDropdownOpen] = useState(false);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm((prev) => ({ ...prev, [name]: type === "checkbox" ? checked : value }));
    setErrors((prev) => ({ ...prev, [name]: "" }));
  };

  const handleImage = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      setErrors((prev) => ({ ...prev, image: "Image must be under 5MB" }));
      return;
    }
    setForm((prev) => ({ ...prev, image: file }));
    setPreview(URL.createObjectURL(file));
    setErrors((prev) => ({ ...prev, image: "" }));
  };

  const validate = () => {
    const newErrors = {};
    if (!form.title.trim()) newErrors.title = "Title is required";
    else if (form.title.trim().length < 5) newErrors.title = "Title must be at least 5 characters";
    if (!form.category) newErrors.category = "Please select a category";
    if (!form.condition) newErrors.condition = "Please select a condition";
    if (!form.price) newErrors.price = "Price is required";
    else if (isNaN(form.price) || Number(form.price) <= 0) newErrors.price = "Enter a valid price";
    else if (Number(form.price) > 500000) newErrors.price = "Price cannot exceed Rs. 500,000";
    if (!form.description.trim()) newErrors.description = "Description is required";
    else if (form.description.trim().length < 20) newErrors.description = "Description must be at least 20 characters";
    if (!form.image) newErrors.image = "Please upload an image";
    return newErrors;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const newErrors = validate();
    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    (async () => {
      try {
        setSubmitting(true);
        setSubmitError("");
        const imageBase64 = form.image ? await toBase64(form.image) : "";
        const created = await createListing({
          title: form.title,
          category: form.category,
          condition: form.condition,
          price: Number(form.price),
          negotiable: form.negotiable,
          description: form.description,
          imageBase64,
          ownerKey,
          sellerName,
        });
        localStorage.setItem("marketplaceLastId", created.id);
        setCreatedListingId(created.id);
        
        // Refresh marketplace listings in Redux after successful post
        try {
          dispatch(setLoading(true));
          const updatedListings = await getListings();
          dispatch(setListings(updatedListings));
        } catch (refreshErr) {
          console.error("Failed to refresh marketplace listings:", refreshErr);
        } finally {
          dispatch(setLoading(false));
        }
        
        setSubmitted(true);
      } catch (err) {
        setSubmitError(err.response?.data?.message || "Failed to post listing. Please try again.");
      } finally {
        setSubmitting(false);
      }
    })();
  };

  const handleReset = () => {
    setForm({ title: "", category: "", condition: "", price: "", negotiable: false, description: "", image: null });
    setErrors({});
    setPreview(null);
    setSubmitted(false);
    setCreatedListingId("");
    setSubmitError("");
  };

  if (submitted) {
    return (
      <motion.div
        className="min-h-screen bg-soft-surface flex items-center justify-center px-4"
        initial="hidden"
        animate="show"
        variants={fadeUp}
      >
        <motion.div className="bg-surface rounded-2xl shadow-xl p-10 max-w-md w-full text-center border border-border" variants={fadeUp}>
          <div className="text-6xl mb-4">🎉</div>
          <h2 className="text-2xl font-bold text-text mb-2">Listing Posted!</h2>
          <p className="text-text-muted text-sm mb-6">Your item <strong className="text-text-secondary">"{form.title}"</strong> has been listed on the Campus Marketplace.</p>
          <div className="bg-soft-surface rounded-xl p-4 mb-6 text-left">
            <p className="text-xs font-bold text-primary uppercase tracking-wide mb-2">Listing Summary</p>
            <p className="text-sm text-text-secondary"><span className="font-medium">Title:</span> {form.title}</p>
            <p className="text-sm text-text-secondary"><span className="font-medium">Category:</span> {form.category}</p>
            <p className="text-sm text-text-secondary"><span className="font-medium">Condition:</span> {form.condition}</p>
            <p className="text-sm text-text-secondary"><span className="font-medium">Price:</span> Rs. {Number(form.price).toLocaleString()} {form.negotiable && "(Negotiable)"}</p>
          </div>
          <div className="flex gap-3">
            <button onClick={handleReset} className="flex-1 py-3 border border-border text-text-secondary rounded-xl font-semibold text-sm hover:bg-soft-surface transition-all">
              Post Another
            </button>
            <button onClick={() => navigate(createdListingId ? `/marketplace/item/${createdListingId}` : '/marketplace')} className="flex-1 py-3 bg-primary text-white rounded-xl font-semibold text-sm hover:opacity-90 transition-all">
              View Marketplace
            </button>
          </div>
        </motion.div>
      </motion.div>
    );
  }

  return (
    <motion.div
      className="min-h-screen bg-background"
      onClick={() => setDropdownOpen(false)}
      initial="hidden"
      animate="show"
      variants={fadeUp}
    >

      <main className="max-w-2xl mx-auto px-6 py-9">

        {/* HEADER */}
        <motion.div className="mb-8" variants={fadeUp}>
          <div className="flex items-center gap-2 text-sm text-text-muted mb-3">
            <button type="button" onClick={() => navigate('/marketplace')} className="hover:text-primary text-text-muted transition-colors border-none bg-transparent p-0">Marketplace</button>
            <span>›</span>
            <span className="text-text-secondary font-medium">Post an Item</span>
          </div>
          <h1 className="font-serif text-3xl font-bold text-text">📝 Post an Item</h1>
          <p className="text-text-muted text-sm mt-1">Fill in the details below to list your item</p>
        </motion.div>

        <div className="mb-6 flex flex-wrap items-center gap-2">
          <button type="button" onClick={() => navigate('/marketplace')} className="px-4 py-2 rounded-lg text-sm font-semibold bg-surface border border-border text-text-secondary hover:border-primary hover:text-primary transition-all">Browse Listings</button>
          <button type="button" className="px-4 py-2 rounded-lg text-sm font-semibold bg-primary text-white shadow-sm">Create Listing</button>
          <button type="button" onClick={() => navigate('/marketplace/my-listings')} className="px-4 py-2 rounded-lg text-sm font-semibold bg-surface border border-border text-text-secondary hover:border-primary hover:text-primary transition-all">My Listings</button>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-5" noValidate>

          {submitError && (
            <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">
              {submitError}
            </div>
          )}

          {/* IMAGE UPLOAD */}
          <div className="bg-surface rounded-2xl border border-border p-5 shadow-sm">
            <label className="block text-sm font-semibold text-text mb-3">📷 Item Photo <span className="text-red-400">*</span></label>
            {preview ? (
              <div className="relative">
                <img src={preview} alt="Preview" className="w-full h-52 object-cover rounded-xl border border-border"/>
                <button type="button" onClick={() => { setPreview(null); setForm((p) => ({ ...p, image: null })); }}
                  className="absolute top-2 right-2 w-8 h-8 bg-surface rounded-lg shadow flex items-center justify-center text-text-secondary hover:text-red-400 border border-border transition-all text-sm">
                  ✕
                </button>
              </div>
            ) : (
              <label className={`flex flex-col items-center justify-center h-44 border-2 border-dashed rounded-xl cursor-pointer transition-all ${errors.image ? "border-red-300 bg-red-50" : "border-border bg-soft-surface hover:border-primary hover:bg-soft-surface"}`}>
                <span className="text-3xl mb-2">📁</span>
                <p className="text-sm font-medium text-text-secondary">Click to upload image</p>
                <p className="text-xs text-text-muted mt-1">PNG, JPG up to 5MB</p>
                <input type="file" accept="image/*" onChange={handleImage} className="hidden"/>
              </label>
            )}
            {errors.image && <p className="text-red-400 text-xs mt-2 flex items-center gap-1">⚠️ {errors.image}</p>}
          </div>

          {/* TITLE */}
          <div className="bg-surface rounded-2xl border border-border p-5 shadow-sm">
            <label className="block text-sm font-semibold text-text mb-2">📝 Item Title <span className="text-red-400">*</span></label>
            <input
              type="text" name="title" value={form.title} onChange={handleChange}
              placeholder="e.g. Data Structures Textbook — Cormen 4th Ed"
              className={`w-full px-4 py-3 rounded-xl border text-sm text-text outline-none transition-all placeholder:text-text-muted ${errors.title ? "border-red-300 bg-soft-surface focus:border-red-400" : "border-border focus:border-primary"}`}
            />
            <div className="flex justify-between mt-1.5">
              {errors.title ? <p className="text-red-400 text-xs flex items-center gap-1">⚠️ {errors.title}</p> : <span/>}
              <p className={`text-xs ml-auto ${form.title.length > 80 ? "text-red-400" : "text-text-muted"}`}>{form.title.length}/100</p>
            </div>
          </div>

          {/* CATEGORY + CONDITION */}
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-surface rounded-2xl border border-border p-5 shadow-sm">
              <label className="block text-sm font-semibold text-text mb-2">🏷️ Category <span className="text-red-400">*</span></label>
              <select name="category" value={form.category} onChange={handleChange}
                className={`w-full px-4 py-3 rounded-xl border text-sm outline-none cursor-pointer transition-all ${errors.category ? "border-red-300 bg-red-50 text-text-muted" : "border-border text-text-secondary focus:border-primary"}`}>
                <option value="">Select category</option>
                {categories.map((c) => <option key={c}>{c}</option>)}
              </select>
              {errors.category && <p className="text-red-400 text-xs mt-1.5 flex items-center gap-1">⚠️ {errors.category}</p>}
            </div>
            <div className="bg-surface rounded-2xl border border-border p-5 shadow-sm">
              <label className="block text-sm font-semibold text-text mb-2">📦 Condition <span className="text-red-400">*</span></label>
              <select name="condition" value={form.condition} onChange={handleChange}
                className={`w-full px-4 py-3 rounded-xl border text-sm outline-none cursor-pointer transition-all ${errors.condition ? "border-red-300 bg-red-50 text-text-muted" : "border-border text-text-secondary focus:border-primary"}`}>
                <option value="">Select condition</option>
                {conditions.map((c) => <option key={c}>{c}</option>)}
              </select>
              {errors.condition && <p className="text-red-400 text-xs mt-1.5 flex items-center gap-1">⚠️ {errors.condition}</p>}
            </div>
          </div>

          {/* PRICE */}
          <div className="bg-surface rounded-2xl border border-border p-5 shadow-sm">
            <label className="block text-sm font-semibold text-text mb-2">💰 Price (Rs.) <span className="text-red-400">*</span></label>
            <div className="relative">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-text-muted font-semibold text-sm">Rs.</span>
              <input
                type="number" name="price" value={form.price} onChange={handleChange}
                placeholder="0" min="0" max="500000"
                onKeyDown={(e) => ["-", "+", "e", "E"].includes(e.key) && e.preventDefault()}
                className={`w-full pl-12 pr-4 py-3 rounded-xl border text-sm text-text outline-none transition-all placeholder:text-text-muted ${errors.price ? "border-red-300 bg-soft-surface focus:border-red-400" : "border-border focus:border-primary"}`}
              />
            </div>
            {errors.price && <p className="text-red-400 text-xs mt-1.5 flex items-center gap-1">⚠️ {errors.price}</p>}
            <label className="flex items-center gap-2 mt-3 cursor-pointer">
              <div className="relative">
                <input type="checkbox" name="negotiable" checked={form.negotiable} onChange={handleChange} className="sr-only peer"/>
                <div className="w-10 h-5 bg-border rounded-full peer-checked:bg-primary transition-colors"></div>
                <div className="absolute top-0.5 left-0.5 w-4 h-4 bg-surface rounded-full shadow transition-transform peer-checked:translate-x-5"></div>
              </div>
              <span className="text-sm text-text-secondary">Price is negotiable</span>
            </label>
          </div>

          {/* DESCRIPTION */}
          <div className="bg-surface rounded-2xl border border-border p-5 shadow-sm">
            <label className="block text-sm font-semibold text-text mb-2">📄 Description <span className="text-red-400">*</span></label>
            <textarea
              name="description" value={form.description} onChange={handleChange} rows={4}
              placeholder="Describe your item — condition details, reason for selling, what's included, etc."
              className={`w-full px-4 py-3 rounded-xl border text-sm text-text outline-none transition-all resize-none placeholder:text-text-muted ${errors.description ? "border-red-300 bg-soft-surface focus:border-red-400" : "border-border focus:border-primary"}`}
            />
            <div className="flex justify-between mt-1">
              {errors.description ? <p className="text-red-400 text-xs flex items-center gap-1">⚠️ {errors.description}</p> : <span className="text-xs text-text-muted">Minimum 20 characters</span>}
              <p className={`text-xs ${form.description.length < 20 && form.description.length > 0 ? "text-red-400" : "text-text-muted"}`}>{form.description.length} chars</p>
            </div>
          </div>

          {/* SUBMIT */}
          <div className="flex gap-3 pb-6">
            <button type="button" onClick={handleReset}
              className="flex-1 py-3.5 border border-border text-text-secondary rounded-xl font-semibold text-sm hover:bg-soft-surface transition-all">
              Clear Form
            </button>
            <button type="submit"
              disabled={submitting}
              className="flex-1 py-3.5 bg-primary text-white font-semibold rounded-xl shadow-lg hover:-translate-y-0.5 transition-all text-sm disabled:opacity-60 disabled:cursor-not-allowed">
              {submitting ? "Posting..." : "＋ Post Listing"}
            </button>
          </div>

        </form>
      </main>
    </motion.div>
  );
}