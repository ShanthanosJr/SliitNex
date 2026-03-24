import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { createListing, toBase64 } from "../../utils/marketplaceApi";

const categories = ["Books", "Electronics", "Stationery", "Clothing", "Bags", "Gaming", "Other"];
const conditions = ["Brand New", "Good", "Fair"];

export default function CreateListingPage() {
  const navigate = useNavigate();
  const quickId = localStorage.getItem("marketplaceLastId");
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
          ownerKey: "demo-rk",
          sellerName: "Ravishan K.",
        });
        localStorage.setItem("marketplaceLastId", created.id);
        setCreatedListingId(created.id);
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
      <div className="min-h-screen bg-slate-50 flex items-center justify-center px-4">
        <div className="bg-white rounded-2xl shadow-xl p-10 max-w-md w-full text-center border border-slate-100">
          <div className="text-6xl mb-4">🎉</div>
          <h2 className="text-2xl font-bold text-slate-800 mb-2">Listing Posted!</h2>
          <p className="text-slate-400 text-sm mb-6">Your item <strong className="text-slate-600">"{form.title}"</strong> has been listed on the Campus Marketplace.</p>
          <div className="bg-indigo-50 rounded-xl p-4 mb-6 text-left">
            <p className="text-xs font-bold text-indigo-400 uppercase tracking-wide mb-2">Listing Summary</p>
            <p className="text-sm text-slate-600"><span className="font-medium">Title:</span> {form.title}</p>
            <p className="text-sm text-slate-600"><span className="font-medium">Category:</span> {form.category}</p>
            <p className="text-sm text-slate-600"><span className="font-medium">Condition:</span> {form.condition}</p>
            <p className="text-sm text-slate-600"><span className="font-medium">Price:</span> Rs. {Number(form.price).toLocaleString()} {form.negotiable && "(Negotiable)"}</p>
          </div>
          <div className="flex gap-3">
            <button onClick={handleReset} className="flex-1 py-3 border border-slate-200 text-slate-500 rounded-xl font-semibold text-sm hover:bg-slate-50 transition-all">
              Post Another
            </button>
            <button onClick={() => navigate(createdListingId ? `/dev/marketplace/item/${createdListingId}` : '/dev/marketplace')} className="flex-1 py-3 bg-gradient-to-r from-indigo-500 to-violet-500 text-white rounded-xl font-semibold text-sm hover:opacity-90 transition-all">
              View Marketplace
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50" onClick={() => setDropdownOpen(false)}>

      {/* NAV */}
      <nav className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-slate-200 px-8 h-16 flex items-center justify-between">
        <span className="font-bold text-xl bg-gradient-to-r from-indigo-500 to-violet-500 bg-clip-text text-transparent tracking-tight">SLIITNEX</span>
        <ul className="flex gap-1 list-none">
          {["Home", "Marketplace", "Uni-Mart", "Dev-Finder", "Soul-Sync"].map((link) => (
            <li key={link}>
              <a href="#" className={`text-sm font-medium px-3 py-1.5 rounded-lg transition-all no-underline ${link === "Marketplace" ? "bg-indigo-50 text-indigo-600" : "text-slate-500 hover:text-indigo-600 hover:bg-indigo-50"}`}>{link}</a>
            </li>
          ))}
        </ul>
        <div className="flex items-center gap-3">
          <div className="relative w-9 h-9 rounded-xl border border-slate-200 bg-white flex items-center justify-center cursor-pointer text-base">
            🔔<span className="absolute top-1.5 right-1.5 w-2 h-2 bg-violet-400 rounded-full border-2 border-white"></span>
          </div>
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-500 to-violet-500 flex items-center justify-center text-white font-bold text-sm cursor-pointer">RK</div>
        </div>
      </nav>

      <main className="max-w-2xl mx-auto px-6 py-9">

        {/* HEADER */}
        <div className="mb-8">
          <div className="flex items-center gap-2 text-sm text-slate-400 mb-3">
            <a href="#" onClick={() => navigate('/dev/marketplace')} className="hover:text-indigo-500 no-underline text-slate-400 transition-colors">Marketplace</a>
            <span>›</span>
            <span className="text-slate-600 font-medium">Post an Item</span>
          </div>
          <h1 className="text-2xl font-bold text-slate-800">Post an Item</h1>
          <p className="text-slate-400 text-sm mt-1">Fill in the details below to list your item</p>
        </div>

        <div className="bg-white border border-indigo-100 rounded-2xl p-4 mb-6 shadow-sm">
          <p className="text-xs font-bold text-indigo-500 uppercase tracking-wider mb-3">Demo Quick Navigation</p>
          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={() => navigate('/dev/marketplace')} className="px-3 py-2 rounded-lg text-xs font-semibold bg-indigo-50 text-indigo-600 hover:bg-indigo-100 transition-all">Marketplace</button>
            <button type="button" onClick={() => navigate('/dev/marketplace/create')} className="px-3 py-2 rounded-lg text-xs font-semibold bg-violet-50 text-violet-600 hover:bg-violet-100 transition-all">Create Listing</button>
            <button type="button" onClick={() => navigate('/dev/marketplace/my-listings')} className="px-3 py-2 rounded-lg text-xs font-semibold bg-sky-50 text-sky-600 hover:bg-sky-100 transition-all">My Listings</button>
            <button type="button" onClick={() => quickId && navigate(`/dev/marketplace/item/${quickId}`)} className="px-3 py-2 rounded-lg text-xs font-semibold bg-emerald-50 text-emerald-600 hover:bg-emerald-100 transition-all">Item Detail</button>
            <button type="button" onClick={() => quickId && navigate(`/dev/marketplace/edit/${quickId}`)} className="px-3 py-2 rounded-lg text-xs font-semibold bg-amber-50 text-amber-700 hover:bg-amber-100 transition-all">Edit Listing</button>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-5" noValidate>

          {submitError && (
            <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">
              {submitError}
            </div>
          )}

          {/* IMAGE UPLOAD */}
          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
            <label className="block text-sm font-semibold text-slate-700 mb-3">📷 Item Photo <span className="text-red-400">*</span></label>
            {preview ? (
              <div className="relative">
                <img src={preview} alt="Preview" className="w-full h-52 object-cover rounded-xl border border-slate-100"/>
                <button type="button" onClick={() => { setPreview(null); setForm((p) => ({ ...p, image: null })); }}
                  className="absolute top-2 right-2 w-8 h-8 bg-white rounded-lg shadow flex items-center justify-center text-slate-500 hover:text-red-400 border border-slate-100 transition-all text-sm">
                  ✕
                </button>
              </div>
            ) : (
              <label className={`flex flex-col items-center justify-center h-44 border-2 border-dashed rounded-xl cursor-pointer transition-all ${errors.image ? "border-red-300 bg-red-50" : "border-slate-200 bg-slate-50 hover:border-indigo-300 hover:bg-indigo-50"}`}>
                <span className="text-3xl mb-2">📁</span>
                <p className="text-sm font-medium text-slate-500">Click to upload image</p>
                <p className="text-xs text-slate-400 mt-1">PNG, JPG up to 5MB</p>
                <input type="file" accept="image/*" onChange={handleImage} className="hidden"/>
              </label>
            )}
            {errors.image && <p className="text-red-400 text-xs mt-2 flex items-center gap-1">⚠️ {errors.image}</p>}
          </div>

          {/* TITLE */}
          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
            <label className="block text-sm font-semibold text-slate-700 mb-2">📝 Item Title <span className="text-red-400">*</span></label>
            <input
              type="text" name="title" value={form.title} onChange={handleChange}
              placeholder="e.g. Data Structures Textbook — Cormen 4th Ed"
              className={`w-full px-4 py-3 rounded-xl border text-sm text-slate-700 outline-none transition-all placeholder:text-slate-400 ${errors.title ? "border-red-300 bg-red-50 focus:border-red-400" : "border-slate-200 focus:border-indigo-400"}`}
            />
            <div className="flex justify-between mt-1.5">
              {errors.title ? <p className="text-red-400 text-xs flex items-center gap-1">⚠️ {errors.title}</p> : <span/>}
              <p className={`text-xs ml-auto ${form.title.length > 80 ? "text-red-400" : "text-slate-400"}`}>{form.title.length}/100</p>
            </div>
          </div>

          {/* CATEGORY + CONDITION */}
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
              <label className="block text-sm font-semibold text-slate-700 mb-2">🏷️ Category <span className="text-red-400">*</span></label>
              <select name="category" value={form.category} onChange={handleChange}
                className={`w-full px-4 py-3 rounded-xl border text-sm outline-none cursor-pointer transition-all ${errors.category ? "border-red-300 bg-red-50 text-slate-400" : "border-slate-200 text-slate-600 focus:border-indigo-400"}`}>
                <option value="">Select category</option>
                {categories.map((c) => <option key={c}>{c}</option>)}
              </select>
              {errors.category && <p className="text-red-400 text-xs mt-1.5 flex items-center gap-1">⚠️ {errors.category}</p>}
            </div>
            <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
              <label className="block text-sm font-semibold text-slate-700 mb-2">📦 Condition <span className="text-red-400">*</span></label>
              <select name="condition" value={form.condition} onChange={handleChange}
                className={`w-full px-4 py-3 rounded-xl border text-sm outline-none cursor-pointer transition-all ${errors.condition ? "border-red-300 bg-red-50 text-slate-400" : "border-slate-200 text-slate-600 focus:border-indigo-400"}`}>
                <option value="">Select condition</option>
                {conditions.map((c) => <option key={c}>{c}</option>)}
              </select>
              {errors.condition && <p className="text-red-400 text-xs mt-1.5 flex items-center gap-1">⚠️ {errors.condition}</p>}
            </div>
          </div>

          {/* PRICE */}
          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
            <label className="block text-sm font-semibold text-slate-700 mb-2">💰 Price (Rs.) <span className="text-red-400">*</span></label>
            <div className="relative">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 font-semibold text-sm">Rs.</span>
              <input
                type="number" name="price" value={form.price} onChange={handleChange}
                placeholder="0" min="0" max="500000"
                onKeyDown={(e) => ["-", "+", "e", "E"].includes(e.key) && e.preventDefault()}
                className={`w-full pl-12 pr-4 py-3 rounded-xl border text-sm text-slate-700 outline-none transition-all placeholder:text-slate-400 ${errors.price ? "border-red-300 bg-red-50 focus:border-red-400" : "border-slate-200 focus:border-indigo-400"}`}
              />
            </div>
            {errors.price && <p className="text-red-400 text-xs mt-1.5 flex items-center gap-1">⚠️ {errors.price}</p>}
            <label className="flex items-center gap-2 mt-3 cursor-pointer">
              <div className="relative">
                <input type="checkbox" name="negotiable" checked={form.negotiable} onChange={handleChange} className="sr-only peer"/>
                <div className="w-10 h-5 bg-slate-200 rounded-full peer-checked:bg-indigo-500 transition-colors"></div>
                <div className="absolute top-0.5 left-0.5 w-4 h-4 bg-white rounded-full shadow transition-transform peer-checked:translate-x-5"></div>
              </div>
              <span className="text-sm text-slate-500">Price is negotiable</span>
            </label>
          </div>

          {/* DESCRIPTION */}
          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
            <label className="block text-sm font-semibold text-slate-700 mb-2">📄 Description <span className="text-red-400">*</span></label>
            <textarea
              name="description" value={form.description} onChange={handleChange} rows={4}
              placeholder="Describe your item — condition details, reason for selling, what's included, etc."
              className={`w-full px-4 py-3 rounded-xl border text-sm text-slate-700 outline-none transition-all resize-none placeholder:text-slate-400 ${errors.description ? "border-red-300 bg-red-50 focus:border-red-400" : "border-slate-200 focus:border-indigo-400"}`}
            />
            <div className="flex justify-between mt-1">
              {errors.description ? <p className="text-red-400 text-xs flex items-center gap-1">⚠️ {errors.description}</p> : <span className="text-xs text-slate-400">Minimum 20 characters</span>}
              <p className={`text-xs ${form.description.length < 20 && form.description.length > 0 ? "text-red-400" : "text-slate-400"}`}>{form.description.length} chars</p>
            </div>
          </div>

          {/* SUBMIT */}
          <div className="flex gap-3 pb-6">
            <button type="button" onClick={handleReset}
              className="flex-1 py-3.5 border border-slate-200 text-slate-500 rounded-xl font-semibold text-sm hover:bg-slate-50 transition-all">
              Clear Form
            </button>
            <button type="submit"
              disabled={submitting}
              className="flex-1 py-3.5 bg-gradient-to-r from-indigo-500 to-violet-500 text-white font-semibold rounded-xl shadow-lg shadow-indigo-200 hover:shadow-indigo-300 hover:-translate-y-0.5 transition-all text-sm disabled:opacity-60 disabled:cursor-not-allowed">
              {submitting ? "Posting..." : "＋ Post Listing"}
            </button>
          </div>

        </form>
      </main>
    </div>
  );
}