import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { getListings } from "../../utils/marketplaceApi";

const fallbackListings = [
  { id: 1, title: "Data Structures & Algorithms — Cormen", category: "Books", condition: "Good", price: 1500, negotiable: true, status: "Available", emoji: "📚", bg: "from-blue-100 to-indigo-100", seller: "Ashan K.", initials: "AK", avatarColor: "from-teal-400 to-violet-400", trustScore: 4.9, trustTier: "Gold", timeAgo: "2 hrs ago" },
  { id: 2, title: "HP Pavilion 15 Laptop — i5 11th Gen", category: "Electronics", condition: "Good", price: 85000, negotiable: false, status: "Reserved", emoji: "💻", bg: "from-pink-100 to-purple-100", seller: "Dilsara G.", initials: "DG", avatarColor: "from-amber-400 to-red-400", trustScore: 4.3, trustTier: "Silver", timeAgo: "1 day ago" },
  { id: 3, title: "Casio FX-991EX Scientific Calculator", category: "Stationery", condition: "Brand New", price: 4200, negotiable: false, status: "Available", emoji: "✏️", bg: "from-emerald-100 to-green-100", seller: "Lahiru P.", initials: "LP", avatarColor: "from-emerald-400 to-blue-400", trustScore: 5.0, trustTier: "Gold", timeAgo: "3 hrs ago" },
  { id: 4, title: "Samsonite Laptop Backpack 20L — Black", category: "Bags", condition: "Good", price: 3800, negotiable: true, status: "Available", emoji: "🎒", bg: "from-yellow-100 to-amber-100", seller: "Piranavan P.", initials: "PP", avatarColor: "from-violet-400 to-pink-400", trustScore: 4.1, trustTier: "Silver", timeAgo: "5 hrs ago" },
  { id: 5, title: "Samsung Galaxy A52 — 128GB Blue", category: "Electronics", condition: "Fair", price: 42000, negotiable: false, status: "Sold", emoji: "📱", bg: "from-red-100 to-rose-100", seller: "Nimal K.", initials: "NK", avatarColor: "from-indigo-400 to-purple-400", trustScore: 4.7, trustTier: "Gold", timeAgo: "2 days ago" },
  { id: 6, title: "Operating Systems — Silberschatz (10th Ed)", category: "Books", condition: "Good", price: 2200, negotiable: false, status: "Available", emoji: "📖", bg: "from-sky-100 to-blue-100", seller: "Sahan R.", initials: "SR", avatarColor: "from-teal-400 to-cyan-400", trustScore: 4.8, trustTier: "Gold", timeAgo: "6 hrs ago" },
];

const categories = ["All", "Books", "Electronics", "Stationery", "Clothing", "Bags", "Gaming", "Other"];

const statusStyles = {
  Available: "bg-green-100 text-green-700",
  Reserved: "bg-amber-100 text-amber-700",
  Sold: "bg-red-100 text-red-600",
};

const trustStyles = {
  Gold: "bg-yellow-100 text-yellow-700",
  Silver: "bg-slate-100 text-slate-600",
};

export default function ListingsPage() {
  const navigate = useNavigate();
  const [listings, setListings] = useState(fallbackListings);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [activeCategory, setActiveCategory] = useState("All");
  const [search, setSearch] = useState("");
  const [sortBy, setSortBy] = useState("Newest");
  const [condition, setCondition] = useState("Condition");
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [saved, setSaved] = useState([]);

  const toggleSave = (id) => {
    setSaved((prev) => prev.includes(id) ? prev.filter((s) => s !== id) : [...prev, id]);
  };

  useEffect(() => {
    let active = true;
    const fetchListings = async () => {
      try {
        setLoading(true);
        const data = await getListings();
        if (active && data.length > 0) {
          setListings(data);
          localStorage.setItem("marketplaceLastId", data[0].id);
        }
      } catch (err) {
        if (active) {
          setError(err.response?.data?.message || "Could not load marketplace data. Showing demo data.");
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    fetchListings();
    return () => {
      active = false;
    };
  }, []);

  const filtered = useMemo(() => {
    const filteredItems = listings.filter((l) => {
      const matchCat = activeCategory === "All" || l.category === activeCategory;
      const matchSearch = l.title.toLowerCase().includes(search.toLowerCase());
      const matchCond = condition === "Condition" || l.condition === condition;
      return matchCat && matchSearch && matchCond;
    });

    if (sortBy === "Price: Low to High") {
      return [...filteredItems].sort((a, b) => a.price - b.price);
    }
    if (sortBy === "Price: High to Low") {
      return [...filteredItems].sort((a, b) => b.price - a.price);
    }
    if (sortBy === "Trust Score") {
      return [...filteredItems].sort((a, b) => b.trustScore - a.trustScore);
    }
    return [...filteredItems].sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0));
  }, [listings, activeCategory, search, condition, sortBy]);

  const stats = {
    available: listings.filter((l) => l.status === "Available").length,
    reserved: listings.filter((l) => l.status === "Reserved").length,
    total: listings.length,
    avgTrust: listings.length ? (listings.reduce((sum, l) => sum + l.trustScore, 0) / listings.length).toFixed(1) : "0.0",
  };

  const quickId = listings[0]?.id;

  return (
    <div className="min-h-screen bg-slate-50" onClick={() => setDropdownOpen(false)}>

      {/* NAV */}
      <nav className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-slate-200 px-8 h-16 flex items-center justify-between">
        <span className="font-bold text-xl bg-gradient-to-r from-indigo-500 to-violet-500 bg-clip-text text-transparent tracking-tight">
          SLIITNEX
        </span>

        <ul className="flex gap-1 list-none">
          {["Home", "Marketplace", "Uni-Mart", "Dev-Finder", "Soul-Sync"].map((link) => (
            <li key={link}>
              <a href="#" className={`text-sm font-medium px-3 py-1.5 rounded-lg transition-all no-underline ${link === "Marketplace" ? "bg-indigo-50 text-indigo-600" : "text-slate-500 hover:text-indigo-600 hover:bg-indigo-50"}`}>
                {link}
              </a>
            </li>
          ))}
        </ul>

        <div className="flex items-center gap-3 relative" onClick={(e) => e.stopPropagation()}>
          {/* Notification */}
          <div className="relative w-9 h-9 rounded-xl border border-slate-200 bg-white flex items-center justify-center cursor-pointer text-base hover:border-indigo-300 transition-all">
            🔔
            <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-violet-400 rounded-full border-2 border-white"></span>
          </div>

          {/* Avatar */}
          <div className="relative">
            <div
              onClick={() => setDropdownOpen(!dropdownOpen)}
              className={`w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-500 to-violet-500 flex items-center justify-center text-white font-bold text-sm cursor-pointer transition-all border-2 ${dropdownOpen ? "border-indigo-400 shadow-lg shadow-indigo-100" : "border-transparent hover:border-indigo-300"}`}
            >
              RK
            </div>

            {/* Dropdown */}
            {dropdownOpen && (
              <div className="absolute right-0 top-12 w-60 bg-white rounded-2xl shadow-2xl border border-slate-100 overflow-hidden z-50 animate-in fade-in slide-in-from-top-2 duration-200">
                {/* Profile card */}
                <div className="bg-gradient-to-br from-indigo-50 to-violet-50 px-4 py-3 border-b border-slate-100 flex items-center gap-3">
                  <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-indigo-500 to-violet-500 flex items-center justify-center text-white font-bold text-base flex-shrink-0">
                    RK
                  </div>
                  <div>
                    <p className="font-semibold text-slate-800 text-sm">Ravishan K.</p>
                    <p className="text-xs text-slate-400">IT21234568</p>
                    <span className="inline-flex items-center gap-1 bg-green-100 text-green-700 text-[10px] font-bold px-2 py-0.5 rounded-full mt-1">
                      ✓ SLIIT Verified
                    </span>
                  </div>
                </div>

                {/* Menu items */}
                <div className="p-2">
                  {[
                    { icon: "🏠", label: "Marketplace", desc: "Browse all listings", active: true, path: "/dev/marketplace" },
                    { icon: "📦", label: "My Listings", desc: "Manage your posted items", path: "/dev/marketplace/my-listings" },
                    { icon: "🤍", label: "Saved Items", desc: "Items you bookmarked", path: null },
                    { icon: "⭐", label: "Trust Score", desc: "4.9 · Gold Badge", path: null },
                    { icon: "⚙️", label: "Settings", desc: "Privacy & preferences", path: null },
                  ].map((item) => (
                    <a key={item.label} onClick={() => item.path && navigate(item.path)} href="#" className={`flex items-center gap-3 px-3 py-2.5 rounded-xl no-underline transition-all group ${item.active ? "bg-indigo-50" : "hover:bg-indigo-50"}`}>
                      <div className={`w-8 h-8 rounded-lg flex items-center justify-center text-sm transition-all ${item.active ? "bg-indigo-100" : "bg-slate-100 group-hover:bg-indigo-100"}`}>
                        {item.icon}
                      </div>
                      <div>
                        <p className={`text-sm font-medium ${item.active ? "text-indigo-600" : "text-slate-700"}`}>{item.label}</p>
                        {item.desc && <p className="text-[11px] text-slate-400">{item.desc}</p>}
                      </div>
                    </a>
                  ))}

                  <div className="h-px bg-slate-100 my-1 mx-1"></div>

                  <a href="#" className="flex items-center gap-3 px-3 py-2.5 rounded-xl no-underline hover:bg-red-50 group transition-all">
                    <div className="w-8 h-8 rounded-lg bg-red-50 flex items-center justify-center text-sm group-hover:bg-red-100 transition-all">🚪</div>
                    <p className="text-sm font-medium text-red-500">Logout</p>
                  </a>
                </div>
              </div>
            )}
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-6 py-9">

        {/* PAGE HEADER */}
        <div className="flex items-start justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-slate-800 tracking-tight">
              Campus <span className="bg-gradient-to-r from-indigo-500 to-violet-500 bg-clip-text text-transparent">Marketplace</span>
            </h1>
            <p className="text-slate-400 text-sm mt-1">Buy & sell within the verified SLIIT community</p>
          </div>
          <button onClick={() => navigate('/dev/marketplace/create')} className="flex items-center gap-2 bg-gradient-to-r from-indigo-500 to-violet-500 text-white font-semibold text-sm px-5 py-3 rounded-xl shadow-lg shadow-indigo-200 hover:shadow-indigo-300 hover:-translate-y-0.5 transition-all">
            ＋ Post an Item
          </button>
        </div>

        <div className="bg-white border border-indigo-100 rounded-2xl p-4 mb-7 shadow-sm">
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

        {/* STATS */}
        <div className="flex gap-3 mb-7 flex-wrap">
          {[
            { dot: "bg-green-400", count: stats.available, label: "Available" },
            { dot: "bg-amber-400", count: stats.reserved, label: "Reserved" },
            { dot: "bg-indigo-400", count: stats.total, label: "Total Listings" },
            { label: `⭐ ${stats.avgTrust} Avg Trust Score` },
          ].map((s, i) => (
            <div key={i} className="flex items-center gap-2 bg-white border border-slate-200 rounded-xl px-4 py-2.5 text-sm text-slate-400 shadow-sm">
              {s.dot && <span className={`w-2 h-2 rounded-full ${s.dot}`}></span>}
              {s.count && <strong className="text-slate-700 font-semibold text-base">{s.count}</strong>}
              <span>{s.label}</span>
            </div>
          ))}
        </div>

        {/* SEARCH + FILTERS */}
        <div className="flex gap-3 mb-7 flex-wrap">
          <div className="flex-1 min-w-52 relative">
            <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 text-base">🔍</span>
            <input
              type="text"
              placeholder="Search items, textbooks, electronics..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-3 border border-slate-200 rounded-xl bg-white text-sm text-slate-700 outline-none focus:border-indigo-400 shadow-sm placeholder:text-slate-400 transition-all"
            />
          </div>
          <select value={condition} onChange={(e) => setCondition(e.target.value)} className="px-4 py-3 border border-slate-200 rounded-xl bg-white text-sm text-slate-600 outline-none shadow-sm cursor-pointer">
            <option>Condition</option>
            <option>Brand New</option>
            <option>Good</option>
            <option>Fair</option>
          </select>
          <select value={sortBy} onChange={(e) => setSortBy(e.target.value)} className="px-4 py-3 border border-slate-200 rounded-xl bg-white text-sm text-slate-600 outline-none shadow-sm cursor-pointer">
            <option>Newest</option>
            <option>Price: Low to High</option>
            <option>Price: High to Low</option>
            <option>Trust Score</option>
          </select>
        </div>

        {/* CATEGORY CHIPS */}
        <div className="flex gap-2 flex-wrap mb-7">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              className={`flex items-center gap-1.5 px-4 py-1.5 rounded-full text-sm font-medium border transition-all ${activeCategory === cat ? "bg-indigo-50 border-indigo-400 text-indigo-600 font-semibold" : "bg-white border-slate-200 text-slate-400 hover:border-indigo-300 hover:text-indigo-500"}`}
            >
              {cat === "Books" && "📚"} {cat === "Electronics" && "💻"} {cat === "Stationery" && "✏️"} {cat === "Clothing" && "👕"} {cat === "Bags" && "🎒"} {cat === "Gaming" && "🎮"} {cat === "Other" && "📦"} {cat === "All" && "🛒"}
              {cat}
            </button>
          ))}
        </div>

        {/* LISTINGS GRID */}
        {loading && (
          <div className="text-center py-16 text-slate-400">
            <p className="font-semibold text-slate-500">Loading listings...</p>
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {filtered.map((item) => (
            <div key={item.id} onClick={() => navigate(`/dev/marketplace/item/${item.id}`)} className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm hover:shadow-xl hover:shadow-indigo-100 hover:-translate-y-1.5 transition-all duration-300 cursor-pointer relative group">

              {/* Image area */}
              <div className={`h-44 bg-gradient-to-br ${item.bg} flex items-center justify-center text-5xl`}>
                {item.emoji}
              </div>

              {/* Status badge */}
              <span className={`absolute top-3 left-3 text-[10px] font-bold px-3 py-1 rounded-full uppercase tracking-wide ${statusStyles[item.status]}`}>
                {item.status}
              </span>

              {/* Save button */}
              <button
                onClick={(e) => { e.stopPropagation(); toggleSave(item.id); }}
                className="absolute top-3 right-3 w-8 h-8 rounded-lg bg-white/90 backdrop-blur-sm border-none flex items-center justify-center text-base shadow-sm hover:scale-110 transition-all"
              >
                {saved.includes(item.id) ? "❤️" : "🤍"}
              </button>

              {/* Card body */}
              <div className="p-4">
                <p className="text-[10px] font-bold text-indigo-500 uppercase tracking-widest mb-1">{item.category}</p>
                <h3 className="font-semibold text-slate-800 text-sm leading-snug mb-1.5 truncate">{item.title}</h3>
                <p className="text-xs text-slate-400 mb-3">📦 {item.condition} · {item.timeAgo}</p>

                <div className="flex items-center justify-between border-t border-slate-100 pt-3">
                  <div>
                    <span className={`text-lg font-bold ${item.status === "Sold" ? "text-slate-300 line-through" : "text-indigo-500"}`}>
                      Rs. {item.price.toLocaleString()}
                    </span>
                    {item.negotiable && <span className="text-xs text-slate-400 ml-1">/neg.</span>}
                  </div>
                  <div className="flex items-center gap-1.5">
                    <div className={`w-6 h-6 rounded-lg bg-gradient-to-br ${item.avatarColor} flex items-center justify-center text-white text-[10px] font-bold`}>
                      {item.initials}
                    </div>
                    <span className="text-xs text-slate-400 font-medium">{item.seller}</span>
                  </div>
                </div>

                {/* Trust score */}
                <div className="flex items-center gap-1.5 mt-2">
                  <span className="text-xs text-slate-400">Trust Score:</span>
                  <span className={`text-[11px] font-semibold px-2 py-0.5 rounded-md ${trustStyles[item.trustTier]}`}>
                    {item.trustTier === "Gold" ? "⭐" : "🥈"} {item.trustScore} · {item.trustTier}
                  </span>
                </div>

                {/* Contact button */}
                <button
                  onClick={(e) => { e.stopPropagation(); navigate(`/dev/marketplace/item/${item.id}`); }}
                  disabled={item.status !== "Available"}
                  className={`w-full mt-3 py-2.5 rounded-xl text-sm font-semibold border transition-all ${
                    item.status === "Available"
                      ? "border-indigo-400 bg-indigo-50 text-indigo-600 hover:bg-indigo-500 hover:text-white"
                      : item.status === "Reserved"
                      ? "border-slate-200 bg-slate-50 text-slate-400 cursor-not-allowed"
                      : "border-slate-200 bg-white text-slate-300 cursor-not-allowed"
                  }`}
                >
                  {item.status === "Available" ? "Contact Seller" : item.status === "Reserved" ? "Currently Reserved" : "Item Sold"}
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* EMPTY STATE */}
        {filtered.length === 0 && (
          <div className="text-center py-20 text-slate-400">
            <div className="text-5xl mb-4">🔍</div>
            <p className="font-semibold text-slate-500">No listings found</p>
            <p className="text-sm mt-1">Try a different search or category</p>
          </div>
        )}

        {/* PAGINATION */}
        <div className="flex justify-center items-center gap-2 mt-14">
          {["←", "1", "2", "3", "…", "8", "→"].map((p, i) => (
            <button key={i} className={`w-9 h-9 rounded-xl text-sm font-medium border transition-all flex items-center justify-center ${p === "1" ? "bg-indigo-500 text-white border-indigo-500 shadow-lg shadow-indigo-200" : "bg-white text-slate-400 border-slate-200 hover:border-indigo-300 hover:text-indigo-500"}`}>
              {p}
            </button>
          ))}
        </div>

      </main>
    </div>
  );
}