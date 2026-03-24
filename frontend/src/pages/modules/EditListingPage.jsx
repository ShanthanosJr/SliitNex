import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { getListingById, toBase64, updateListing } from "../../utils/marketplaceApi";

const categories = ["Books", "Electronics", "Stationery", "Clothing", "Bags", "Gaming", "Other"];
const conditions = ["Brand New", "Good", "Fair"];
const statusOptions = ["Available", "Reserved", "Sold"];

const fallbackListing = {
  id: "",
  title: "Data Structures & Algorithms — Cormen",
  category: "Books",
  condition: "Good",
  price: "1500",
  negotiable: true,
  description: "4th edition of the classic CLRS textbook. Used for one semester only. All pages intact, minimal highlighting on chapters 1–5 only. Perfect for anyone studying algorithms or preparing for technical interviews.",
  status: "Available",
};

export default function EditListingPage() {
  const navigate = useNavigate();
  const { id } = useParams();
  const quickId = id || localStorage.getItem("marketplaceLastId");
  const [form, setForm] = useState(fallbackListing);
  const [errors, setErrors] = useState({});
  const [preview, setPreview] = useState(null);
  const [selectedFile, setSelectedFile] = useState(null);
  const [saved, setSaved] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [submitError, setSubmitError] = useState("");

  useEffect(() => {
    let active = true;
    const fetchListing = async () => {
      try {
        setLoading(true);
        setSubmitError("");
        const listing = await getListingById(id);
        if (active) {
          setForm({
            id: listing.id,
            title: listing.title,
            category: listing.category,
            condition: listing.condition,
            price: String(listing.price),
            negotiable: listing.negotiable,
            description: listing.description,
            status: listing.status,
            images: listing.images || [],
          });
        }
      } catch (err) {
        if (active) {
          setSubmitError(err.response?.data?.message || "Could not load listing for editing.");
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    fetchListing();
    return () => {
      active = false;
    };
  }, [id]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm((prev) => ({ ...prev, [name]: type === "checkbox" ? checked : value }));
    setErrors((prev) => ({ ...prev, [name]: "" }));
    setSaved(false);
  };

  const handleImage = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) { setErrors((p) => ({ ...p, image: "Image must be under 5MB" })); return; }
    setSelectedFile(file);
    setPreview(URL.createObjectURL(file));
    setErrors((p) => ({ ...p, image: "" }));
    setSaved(false);
  };

  const validate = () => {
    const e = {};
    if (!form.title.trim()) e.title = "Title is required";
    else if (form.title.trim().length < 5) e.title = "Title must be at least 5 characters";
    if (!form.category) e.category = "Please select a category";
    if (!form.condition) e.condition = "Please select a condition";
    if (!form.price) e.price = "Price is required";
    else if (isNaN(form.price) || Number(form.price) <= 0) e.price = "Enter a valid price";
    else if (Number(form.price) > 500000) e.price = "Price cannot exceed Rs. 500,000";
    if (!form.description.trim()) e.description = "Description is required";
    else if (form.description.trim().length < 20) e.description = "Description must be at least 20 characters";
    return e;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const newErrors = validate();
    if (Object.keys(newErrors).length > 0) { setErrors(newErrors); return; }

    (async () => {
      try {
        setSaving(true);
        setSubmitError("");
        const imageBase64 = selectedFile ? await toBase64(selectedFile) : undefined;
        await updateListing(id, {
          title: form.title,
          category: form.category,
          condition: form.condition,
          price: Number(form.price),
          negotiable: form.negotiable,
          description: form.description,
          status: form.status,
          images: form.images,
          imageBase64,
          ownerKey: "demo-rk",
          sellerName: "Ravishan K.",
        });
        setSaved(true);
      } catch (err) {
        setSubmitError(err.response?.data?.message || "Could not save changes.");
      } finally {
        setSaving(false);
      }
    })();
  };

  return (
    <div className="min-h-screen bg-slate-50">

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
            <a href="#" onClick={() => navigate('/dev/marketplace/my-listings')} className="hover:text-indigo-500 no-underline text-slate-400 transition-colors">My Listings</a>
            <span>›</span>
            <span className="text-slate-600 font-medium">Edit Listing</span>
          </div>
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-slate-800">Edit Listing</h1>
              <p className="text-slate-400 text-sm mt-1">Update your item details below</p>
            </div>
            {saved && (
              <div className="flex items-center gap-2 bg-green-100 text-green-700 text-sm font-semibold px-4 py-2 rounded-xl">
                ✅ Changes saved!
              </div>
            )}
          </div>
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

        {submitError && (
          <div className="mb-5 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-700">
            {submitError}
          </div>
        )}

        {loading && (
          <div className="text-center py-10 text-slate-500 font-semibold">Loading listing...</div>
        )}

        {!loading && (
        <form onSubmit={handleSubmit} className="flex flex-col gap-5" noValidate>

          {/* IMAGE */}
          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
            <label className="block text-sm font-semibold text-slate-700 mb-3">📷 Item Photo</label>
            {preview ? (
              <div className="relative">
                <img src={preview} alt="Preview" className="w-full h-52 object-cover rounded-xl border border-slate-100"/>
                <button type="button" onClick={() => setPreview(null)}
                  className="absolute top-2 right-2 w-8 h-8 bg-white rounded-lg shadow flex items-center justify-center text-slate-500 hover:text-red-400 border border-slate-100 transition-all text-sm">
                  ✕
                </button>
              </div>
            ) : (
              <div className="relative">
                {/* Existing image placeholder */}
                <div className="w-full h-52 bg-gradient-to-br from-blue-100 to-indigo-100 rounded-xl flex items-center justify-center text-7xl border border-slate-100">
                  📚
                </div>
                <label className="absolute inset-0 flex flex-col items-center justify-center bg-black/30 rounded-xl cursor-pointer opacity-0 hover:opacity-100 transition-opacity">
                  <span className="text-white text-sm font-semibold">📷 Change Photo</span>
                  <input type="file" accept="image/*" onChange={handleImage} className="hidden"/>
                </label>
              </div>
            )}
            {errors.image && <p className="text-red-400 text-xs mt-2 flex items-center gap-1">⚠️ {errors.image}</p>}
            <p className="text-xs text-slate-400 mt-2">Hover over the image to change it</p>
          </div>

          {/* TITLE */}
          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
            <label className="block text-sm font-semibold text-slate-700 mb-2">📝 Item Title <span className="text-red-400">*</span></label>
            <input
              type="text" name="title" value={form.title} onChange={handleChange}
              className={`w-full px-4 py-3 rounded-xl border text-sm text-slate-700 outline-none transition-all ${errors.title ? "border-red-300 bg-red-50" : "border-slate-200 focus:border-indigo-400"}`}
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
                className={`w-full px-4 py-3 rounded-xl border text-sm outline-none cursor-pointer transition-all ${errors.category ? "border-red-300 bg-red-50" : "border-slate-200 text-slate-600 focus:border-indigo-400"}`}>
                {categories.map((c) => <option key={c}>{c}</option>)}
              </select>
              {errors.category && <p className="text-red-400 text-xs mt-1.5">⚠️ {errors.category}</p>}
            </div>
            <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
              <label className="block text-sm font-semibold text-slate-700 mb-2">📦 Condition <span className="text-red-400">*</span></label>
              <select name="condition" value={form.condition} onChange={handleChange}
                className={`w-full px-4 py-3 rounded-xl border text-sm outline-none cursor-pointer transition-all ${errors.condition ? "border-red-300 bg-red-50" : "border-slate-200 text-slate-600 focus:border-indigo-400"}`}>
                {conditions.map((c) => <option key={c}>{c}</option>)}
              </select>
              {errors.condition && <p className="text-red-400 text-xs mt-1.5">⚠️ {errors.condition}</p>}
            </div>
          </div>

          {/* STATUS */}
          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
            <label className="block text-sm font-semibold text-slate-700 mb-3">🔄 Listing Status</label>
            <div className="flex gap-3">
              {statusOptions.map((s) => (
                <button
                  key={s} type="button"
                  onClick={() => { setForm((p) => ({ ...p, status: s })); setSaved(false); }}
                  className={`flex-1 py-2.5 rounded-xl text-sm font-semibold border-2 transition-all ${
                    form.status === s
                      ? s === "Available" ? "border-green-400 bg-green-50 text-green-700"
                        : s === "Reserved" ? "border-amber-400 bg-amber-50 text-amber-700"
                        : "border-red-300 bg-red-50 text-red-500"
                      : "border-slate-200 bg-white text-slate-400 hover:border-slate-300"
                  }`}
                >
                  {s === "Available" ? "✅" : s === "Reserved" ? "⏳" : "❌"} {s}
                </button>
              ))}
            </div>
          </div>

          {/* PRICE */}
          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
            <label className="block text-sm font-semibold text-slate-700 mb-2">💰 Price (Rs.) <span className="text-red-400">*</span></label>
            <div className="relative">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 font-semibold text-sm">Rs.</span>
              <input
                type="number" name="price" value={form.price} onChange={handleChange}
                className={`w-full pl-12 pr-4 py-3 rounded-xl border text-sm text-slate-700 outline-none transition-all ${errors.price ? "border-red-300 bg-red-50" : "border-slate-200 focus:border-indigo-400"}`}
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
              className={`w-full px-4 py-3 rounded-xl border text-sm text-slate-700 outline-none transition-all resize-none ${errors.description ? "border-red-300 bg-red-50" : "border-slate-200 focus:border-indigo-400"}`}
            />
            <div className="flex justify-between mt-1">
              {errors.description ? <p className="text-red-400 text-xs flex items-center gap-1">⚠️ {errors.description}</p> : <span className="text-xs text-slate-400">Minimum 20 characters</span>}
              <p className="text-xs text-slate-400">{form.description.length} chars</p>
            </div>
          </div>

          {/* BUTTONS */}
          <div className="flex gap-3 pb-6">
            <a href="#" onClick={() => navigate('/dev/marketplace/my-listings')} className="flex-1 py-3.5 border border-slate-200 text-slate-500 rounded-xl font-semibold text-sm hover:bg-slate-50 transition-all text-center no-underline">
              Cancel
            </a>
            <button type="submit"
              disabled={saving}
              className="flex-1 py-3.5 bg-gradient-to-r from-indigo-500 to-violet-500 text-white font-semibold rounded-xl shadow-lg shadow-indigo-200 hover:shadow-indigo-300 hover:-translate-y-0.5 transition-all text-sm disabled:opacity-60 disabled:cursor-not-allowed">
              {saving ? "Saving..." : "💾 Save Changes"}
            </button>
          </div>

        </form>
        )}
      </main>
    </div>
  );
}