import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { deleteListing, getListings, updateListingStatus } from "../../utils/marketplaceApi";

const fallbackListings = [
  { id: 1, title: "Data Structures & Algorithms — Cormen", category: "Books", condition: "Good", price: 1500, status: "Available", emoji: "📚", bg: "from-blue-100 to-indigo-100", timeAgo: "2 hrs ago", views: 38 },
  { id: 2, title: "Casio FX-991EX Scientific Calculator", category: "Stationery", condition: "Brand New", price: 4200, status: "Reserved", emoji: "✏️", bg: "from-emerald-100 to-green-100", timeAgo: "1 day ago", views: 21 },
  { id: 3, title: "Samsonite Laptop Backpack 20L", category: "Bags", condition: "Good", price: 3800, status: "Sold", emoji: "🎒", bg: "from-yellow-100 to-amber-100", timeAgo: "3 days ago", views: 56 },
  { id: 4, title: "Operating Systems — Silberschatz 10th Ed", category: "Books", condition: "Good", price: 2200, status: "Available", emoji: "📖", bg: "from-sky-100 to-blue-100", timeAgo: "6 hrs ago", views: 14 },
];

const statusStyles = {
  Available: "bg-green-100 text-green-700",
  Reserved: "bg-amber-100 text-amber-700",
  Sold: "bg-red-100 text-red-600",
};

const statusOptions = ["Available", "Reserved", "Sold"];

export default function MyListingsPage() {
  const navigate = useNavigate();
  const [listings, setListings] = useState(fallbackListings);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [filterStatus, setFilterStatus] = useState("All");
  const [deleteId, setDeleteId] = useState(null);
  const [dropdownOpen, setDropdownOpen] = useState(false);

  useEffect(() => {
    let active = true;
    const fetchMyListings = async () => {
      try {
        setLoading(true);
        setError("");
        const data = await getListings({ mine: true, ownerKey: "demo-rk" });
        if (active) {
          setListings(data);
          if (data[0]?.id) localStorage.setItem("marketplaceLastId", data[0].id);
        }
      } catch (err) {
        if (active) {
          setError(err.response?.data?.message || "Could not load your listings.");
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    fetchMyListings();
    return () => {
      active = false;
    };
  }, []);

  const filtered = filterStatus === "All" ? listings : listings.filter((l) => l.status === filterStatus);

  const handleStatusChange = async (id, newStatus) => {
    try {
      const updated = await updateListingStatus(id, newStatus);
      setListings((prev) => prev.map((l) => l.id === id ? { ...l, status: updated.status } : l));
    } catch (err) {
      setError(err.response?.data?.message || "Could not update listing status.");
    }
  };

  const handleDelete = async (id) => {
    try {
      await deleteListing(id);
      setListings((prev) => prev.filter((l) => l.id !== id));
      setDeleteId(null);
    } catch (err) {
      setError(err.response?.data?.message || "Could not delete listing.");
      setDeleteId(null);
    }
  };

  const stats = {
    total: listings.length,
    available: listings.filter((l) => l.status === "Available").length,
    reserved: listings.filter((l) => l.status === "Reserved").length,
    sold: listings.filter((l) => l.status === "Sold").length,
  };

  const quickId = listings[0]?.id || localStorage.getItem("marketplaceLastId");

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

      <main className="max-w-4xl mx-auto px-6 py-9">

        {/* HEADER */}
        <div className="flex items-start justify-between mb-8">
          <div>
            <div className="flex items-center gap-2 text-sm text-slate-400 mb-2">
              <a href="#" onClick={() => navigate('/dev/marketplace')} className="hover:text-indigo-500 no-underline text-slate-400 transition-colors">Marketplace</a>
              <span>›</span>
              <span className="text-slate-600 font-medium">My Listings</span>
            </div>
            <h1 className="text-2xl font-bold text-slate-800">My Listings</h1>
            <p className="text-slate-400 text-sm mt-1">Manage all your posted items</p>
          </div>
          <button onClick={() => navigate('/dev/marketplace/create')} className="flex items-center gap-2 bg-gradient-to-r from-indigo-500 to-violet-500 text-white font-semibold text-sm px-5 py-3 rounded-xl shadow-lg shadow-indigo-200 hover:shadow-indigo-300 hover:-translate-y-0.5 transition-all whitespace-nowrap">
            ＋ Post New Item
          </button>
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

        {error && (
          <div className="mb-5 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-700">
            {error}
          </div>
        )}

        {/* SELLER PROFILE CARD */}
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm mb-6 flex items-center justify-between flex-wrap gap-4">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-indigo-500 to-violet-500 flex items-center justify-center text-white font-bold text-xl">RK</div>
            <div>
              <div className="flex items-center gap-2">
                <p className="font-bold text-slate-800">Ravishan K.</p>
                <span className="bg-green-100 text-green-700 text-[10px] font-bold px-2 py-0.5 rounded-full">✓ Verified</span>
              </div>
              <p className="text-sm text-slate-400">IT21234568 · Member since Jan 2023</p>
              <div className="flex items-center gap-1 mt-1">
                <span className="text-yellow-400 text-sm">⭐⭐⭐⭐⭐</span>
                <span className="text-sm font-semibold text-slate-600">4.9</span>
                <span className="text-xs bg-yellow-100 text-yellow-700 font-bold px-2 py-0.5 rounded-md ml-1">Gold Badge</span>
              </div>
            </div>
          </div>
          <div className="flex gap-4">
            {[
              { label: "Total", count: stats.total, color: "text-indigo-500" },
              { label: "Available", count: stats.available, color: "text-green-500" },
              { label: "Reserved", count: stats.reserved, color: "text-amber-500" },
              { label: "Sold", count: stats.sold, color: "text-red-400" },
            ].map((s) => (
              <div key={s.label} className="text-center">
                <p className={`text-2xl font-bold ${s.color}`}>{s.count}</p>
                <p className="text-xs text-slate-400">{s.label}</p>
              </div>
            ))}
          </div>
        </div>

        {/* FILTER TABS */}
        <div className="flex gap-2 mb-5 flex-wrap">
          {["All", "Available", "Reserved", "Sold"].map((tab) => (
            <button
              key={tab}
              onClick={() => setFilterStatus(tab)}
              className={`px-4 py-2 rounded-xl text-sm font-semibold border transition-all ${filterStatus === tab ? "bg-indigo-50 border-indigo-400 text-indigo-600" : "bg-white border-slate-200 text-slate-400 hover:border-indigo-300 hover:text-indigo-500"}`}
            >
              {tab} {tab === "All" ? `(${stats.total})` : tab === "Available" ? `(${stats.available})` : tab === "Reserved" ? `(${stats.reserved})` : `(${stats.sold})`}
            </button>
          ))}
        </div>

        {/* LISTINGS */}
        <div className="flex flex-col gap-4">
          {loading && (
            <div className="text-center py-10 text-slate-500 font-semibold">Loading your listings...</div>
          )}

          {filtered.length === 0 && (
            <div className="text-center py-16 text-slate-400">
              <div className="text-4xl mb-3">📭</div>
              <p className="font-semibold text-slate-500">No listings here</p>
              <p className="text-sm mt-1">Post a new item to get started</p>
            </div>
          )}

          {filtered.map((item) => (
            <div key={item.id} className="bg-white rounded-2xl border border-slate-200 shadow-sm hover:shadow-md transition-all overflow-hidden">
              <div className="flex items-center gap-4 p-4">

                {/* Emoji thumbnail */}
                <div className={`w-20 h-20 rounded-xl bg-gradient-to-br ${item.bg} flex items-center justify-center text-4xl flex-shrink-0`}>
                  {item.emoji}
                </div>

                {/* Info */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2 flex-wrap">
                    <div>
                      <p className="text-[10px] font-bold text-indigo-400 uppercase tracking-widest mb-0.5">{item.category}</p>
                      <h3 className="font-semibold text-slate-800 text-sm leading-snug truncate max-w-xs">{item.title}</h3>
                      <p className="text-xs text-slate-400 mt-0.5">📦 {item.condition} · Posted {item.timeAgo} · 👁 {item.views} views</p>
                    </div>
                    <p className="text-lg font-bold text-indigo-500 flex-shrink-0">Rs. {item.price.toLocaleString()}</p>
                  </div>

                  {/* Status changer + actions */}
                  <div className="flex items-center gap-3 mt-3 flex-wrap">
                    <select
                      value={item.status}
                      onChange={(e) => handleStatusChange(item.id, e.target.value)}
                      className={`text-xs font-bold px-3 py-1.5 rounded-lg border-none outline-none cursor-pointer ${statusStyles[item.status]}`}
                    >
                      {statusOptions.map((s) => <option key={s}>{s}</option>)}
                    </select>

                    <div className="flex gap-2 ml-auto">
                      <a onClick={() => navigate(`/dev/marketplace/item/${item.id}`)} href="#" className="flex items-center gap-1.5 px-3 py-1.5 bg-indigo-50 text-indigo-600 rounded-lg text-xs font-semibold hover:bg-indigo-100 transition-all no-underline">
                        👁 View
                      </a>
                      <a onClick={() => navigate(`/dev/marketplace/edit/${item.id}`)} href="#" className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-50 text-slate-600 rounded-lg text-xs font-semibold hover:bg-slate-100 transition-all no-underline">
                        ✏️ Edit
                      </a>
                      <button
                        onClick={() => setDeleteId(item.id)}
                        className="flex items-center gap-1.5 px-3 py-1.5 bg-red-50 text-red-400 rounded-lg text-xs font-semibold hover:bg-red-100 transition-all border-none cursor-pointer"
                      >
                        🗑️ Delete
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

      </main>

      {/* DELETE CONFIRM MODAL */}
      {deleteId && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center px-4">
          <div className="bg-white rounded-2xl shadow-2xl p-6 w-full max-w-sm">
            <div className="text-4xl text-center mb-3">🗑️</div>
            <h3 className="text-lg font-bold text-slate-800 text-center mb-1">Delete this listing?</h3>
            <p className="text-sm text-slate-400 text-center mb-5">This action cannot be undone. The listing will be permanently removed.</p>
            <div className="flex gap-3">
              <button onClick={() => setDeleteId(null)} className="flex-1 py-2.5 border border-slate-200 text-slate-500 rounded-xl font-semibold text-sm hover:bg-slate-50 transition-all">
                Cancel
              </button>
              <button onClick={() => handleDelete(deleteId)} className="flex-1 py-2.5 bg-red-500 text-white rounded-xl font-semibold text-sm hover:bg-red-600 transition-all">
                Yes, Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}