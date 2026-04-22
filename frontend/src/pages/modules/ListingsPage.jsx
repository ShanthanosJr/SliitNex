import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { motion } from "framer-motion";
import { getListings } from "../../utils/marketplaceApi";
import {
  setListings,
  setLoading,
  setError,
  clearError,
  selectListings,
  selectLoading,
  selectError,
} from "../../redux/slices/marketplaceSlice";

const fallbackListings = [];

const categories = ["All", "Books", "Electronics", "Stationery", "Clothing", "Bags", "Gaming", "Other"];

const statusStyles = {
  Available: "bg-green-100 text-green-700",
  Reserved: "bg-amber-100 text-amber-700",
  Sold: "bg-red-100 text-red-600",
};

const trustStyles = {
  Gold: "bg-yellow-100 text-yellow-700",
  Silver: "bg-soft-surface text-text-secondary",
};

const fadeUp = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0, transition: { duration: 0.5, ease: "easeOut" } },
};

const cardVariants = {
  hidden: { opacity: 0, y: 24 },
  show: (i) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.45, ease: "easeOut", delay: i * 0.06 },
  }),
};

export default function ListingsPage() {
  const navigate = useNavigate();
  const dispatch = useDispatch();

  // Redux state
  const listings = useSelector(selectListings);
  const loading = useSelector(selectLoading);
  const error = useSelector(selectError);

  // Local UI state
  const [activeCategory, setActiveCategory] = useState("All");
  const [search, setSearch] = useState("");
  const [sortBy, setSortBy] = useState("Newest");
  const [condition, setCondition] = useState("Condition");
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [saved, setSaved] = useState([]);

  const toggleSave = (id) => {
    setSaved((prev) => prev.includes(id) ? prev.filter((s) => s !== id) : [...prev, id]);
  };

  const refetchListings = async () => {
    try {
      dispatch(setLoading(true));
      dispatch(clearError());
      const data = await getListings();
      dispatch(setListings(data));
    } catch (err) {
      console.error("Refetch error:", err);
      dispatch(setError(err.response?.data?.message || "Failed to refresh listings"));
    } finally {
      dispatch(setLoading(false));
    }
  };

  useEffect(() => {
    // Only fetch if listings are empty
    if (listings.length === 0) {
      refetchListings();
    }
  }, []);
  // Removed 30-second auto-refresh timer - was causing stale data display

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

  return (
    <div className="min-h-screen bg-background relative overflow-x-clip" onClick={() => setDropdownOpen(false)}>
      <div className="pointer-events-none absolute -top-16 right-[-80px] h-56 w-56 rounded-full bg-soft-surface opacity-70 blur-2xl" />
      <div className="pointer-events-none absolute top-[240px] left-[-60px] h-44 w-44 rounded-full bg-soft-surface opacity-60 blur-2xl" />

      <motion.main
        className="max-w-7xl mx-auto px-6 py-10"
        initial="hidden"
        animate="show"
        variants={fadeUp}
      >

        {/* PAGE HEADER */}
        <motion.div className="flex items-start justify-between mb-10" variants={fadeUp}>
          <div>
              <h1 className="font-serif text-4xl font-bold text-text tracking-tight mb-2">
                🏷️ Campus Marketplace
              </h1>
              <p className="text-text-secondary text-base mt-1 max-w-2xl">Buy & sell within the verified SLIIT community</p>
          </div>
            <button onClick={() => navigate('/marketplace/create')} className="flex items-center gap-2 bg-primary text-white font-semibold text-sm px-5 py-3 rounded-xl hover:-translate-y-0.5 transition-all border border-primary">
            ＋ Post an Item
          </button>
        </motion.div>

        <div className="mb-6 flex flex-wrap items-center gap-2">
          <button type="button" className="px-4 py-2 rounded-lg text-xs font-semibold bg-primary text-white shadow-sm tracking-wide uppercase">Browse Listings</button>
          <button type="button" onClick={() => navigate('/marketplace/create')} className="px-4 py-2 rounded-lg text-xs font-semibold bg-surface border border-border text-text-secondary hover:border-primary hover:text-primary transition-all tracking-wide uppercase">Create Listing</button>
          <button type="button" onClick={() => navigate('/marketplace/my-listings')} className="px-4 py-2 rounded-lg text-xs font-semibold bg-surface border border-border text-text-secondary hover:border-primary hover:text-primary transition-all tracking-wide uppercase">My Listings</button>
          <button type="button" onClick={refetchListings} className="px-4 py-2 rounded-lg text-xs font-semibold bg-surface border border-border text-text-secondary hover:border-primary hover:text-primary transition-all tracking-wide uppercase">🔄 Refresh</button>
        </div>

        {error && (
          <div className="mb-5 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-700">
            {error}
          </div>
        )}

        {/* STATS */}
        <div className="mb-6 rounded-2xl border border-border bg-surface px-4 py-3.5">
          <div className="flex flex-wrap items-center gap-4 text-sm text-text-secondary">
            <span><strong className="text-text">{stats.available}</strong> available</span>
            <span><strong className="text-text">{stats.reserved}</strong> reserved</span>
            <span><strong className="text-text">{stats.total}</strong> total</span>
            <span>⭐ <strong className="text-text">{stats.avgTrust}</strong> avg trust</span>
          </div>
        </div>

        {/* SEARCH + FILTERS */}
        <div className="flex gap-3 mb-4 flex-wrap bg-surface border border-border rounded-2xl p-3">
          <div className="flex-1 min-w-52 relative">
            <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-text-muted text-base">🔍</span>
            <input
              type="text"
              placeholder="Search items, textbooks, electronics..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-3 border border-border rounded-xl bg-surface text-sm text-text outline-none focus:border-primary shadow-sm placeholder:text-text-muted transition-all"
            />
          </div>
          <select value={condition} onChange={(e) => setCondition(e.target.value)} className="px-4 py-3 border border-border rounded-xl bg-surface text-sm text-text-secondary outline-none shadow-sm cursor-pointer">
            <option>Condition</option>
            <option>Brand New</option>
            <option>Good</option>
            <option>Fair</option>
          </select>
          <select value={sortBy} onChange={(e) => setSortBy(e.target.value)} className="px-4 py-3 border border-border rounded-xl bg-surface text-sm text-text-secondary outline-none shadow-sm cursor-pointer">
            <option>Newest</option>
            <option>Price: Low to High</option>
            <option>Price: High to Low</option>
            <option>Trust Score</option>
          </select>
        </div>

        {/* CATEGORY CHIPS */}
        <div className="flex gap-2 flex-wrap mb-6">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-medium border transition-all ${activeCategory === cat ? "bg-soft-surface border-primary text-primary font-semibold" : "bg-surface border-border text-text-muted hover:border-primary hover:text-primary"}`}
            >
              {cat === "Books" && "📚"} {cat === "Electronics" && "💻"} {cat === "Stationery" && "✏️"} {cat === "Clothing" && "👕"} {cat === "Bags" && "🎒"} {cat === "Gaming" && "🎮"} {cat === "Other" && "📦"} {cat === "All" && "🛒"}
              {cat}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <h2 className="font-serif text-2xl text-text">Listings</h2>
          <p className="text-xs text-text-muted">
            Showing {filtered.length} of {stats.total} items
          </p>
        </div>

        {/* LISTINGS GRID */}
        {loading && listings.length === 0 && (
          <div className="text-center py-16 text-text-muted">
            <p className="font-semibold text-text-secondary">Loading listings...</p>
          </div>
        )}

        {!loading && listings.length === 0 && (
          <div className="text-center py-16 text-text-muted">
            <p className="font-semibold text-text-secondary">No listings available</p>
            <p className="text-sm mt-2">Be the first to post something!</p>
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {filtered.map((item, index) => (
            <motion.div
              key={item.id}
              custom={index}
              variants={cardVariants}
              onClick={() => navigate(`/marketplace/item/${item.id}`)}
              whileHover={{ y: -6 }}
              className="bg-surface rounded-2xl border border-border overflow-hidden shadow-sm hover:shadow-lg transition-all duration-300 cursor-pointer relative group"
            >

              {/* Image area */}
              <div className={`h-40 bg-gradient-to-br ${item.bg} flex items-center justify-center text-4xl overflow-hidden relative`}>
                {item.images && item.images[0] ? (
                  <img 
                    src={item.images[0]} 
                    alt={item.title}
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      e.target.style.display = 'none';
                    }}
                  />
                ) : (
                  <span>{item.emoji}</span>
                )}
              </div>

              {/* Status badge */}
              <span className={`absolute top-3 left-3 text-[10px] font-bold px-3 py-1 rounded-full uppercase tracking-wide ${statusStyles[item.status]}`}>
                {item.status}
              </span>

              {/* Save button */}
              <button
                onClick={(e) => { e.stopPropagation(); toggleSave(item.id); }}
                className="absolute top-3 right-3 w-7 h-7 rounded-md bg-surface/90 backdrop-blur-sm border-none flex items-center justify-center text-sm shadow-sm hover:scale-110 transition-all"
              >
                {saved.includes(item.id) ? "❤️" : "🤍"}
              </button>

              {/* Card body */}
              <div className="p-4.5">
                <p className="text-[10px] font-semibold text-primary uppercase tracking-wider mb-1">{item.category}</p>
                <h3 className="font-semibold text-text text-base leading-snug mb-1.5 truncate">{item.title}</h3>
                <p className="text-[11px] text-text-muted mb-3">{item.condition} · {item.timeAgo}</p>

                <div className="flex items-center justify-between border-t border-border pt-3">
                  <div>
                    <span className={`text-xl font-bold ${item.status === "Sold" ? "text-text-muted line-through" : "text-primary"}`}>
                      Rs. {item.price.toLocaleString()}
                    </span>
                    {item.negotiable && <span className="text-[11px] text-text-muted ml-1">negotiable</span>}
                  </div>
                  <div className="flex items-center gap-1.5">
                    <div className={`w-6 h-6 rounded-lg bg-gradient-to-br ${item.avatarColor} flex items-center justify-center text-white text-[10px] font-bold`}>
                      {item.initials}
                    </div>
                    <span className="text-[11px] text-text-muted font-medium">{item.seller}</span>
                  </div>
                </div>

                {/* Trust score */}
                <div className="flex items-center gap-1.5 mt-2.5">
                  <span className="text-[11px] text-text-muted">Trust</span>
                  <span className={`text-[11px] font-semibold px-2 py-0.5 rounded-md ${trustStyles[item.trustTier]}`}>
                    {item.trustTier === "Gold" ? "⭐" : "🥈"} {item.trustScore}
                  </span>
                </div>

                {/* Contact button */}
                <button
                  onClick={(e) => { e.stopPropagation(); navigate(`/marketplace/item/${item.id}`); }}
                  disabled={item.status !== "Available"}
                  className={`w-full mt-3 py-2.5 rounded-xl text-xs font-semibold tracking-wide uppercase border transition-all ${
                    item.status === "Available"
                      ? "border-primary bg-soft-surface text-primary hover:bg-primary hover:text-white"
                      : item.status === "Reserved"
                      ? "border-border bg-soft-surface text-text-muted cursor-not-allowed"
                      : "border-border bg-surface text-text-muted cursor-not-allowed"
                  }`}
                >
                  {item.status === "Available" ? "Buy / View Details" : item.status === "Reserved" ? "Currently Reserved" : "Item Sold"}
                </button>
              </div>
            </motion.div>
          ))}
        </div>

        {/* EMPTY STATE */}
        {filtered.length === 0 && (
          <div className="text-center py-20 text-text-muted">
            <div className="text-5xl mb-4">🔍</div>
            <p className="font-semibold text-text-secondary">No listings found</p>
            <p className="text-sm mt-1">Try a different search or category</p>
          </div>
        )}

        {/* PAGINATION */}
        <div className="flex justify-center items-center gap-2 mt-14">
          {["←", "1", "2", "3", "…", "8", "→"].map((p, i) => (
            <button key={i} className={`w-9 h-9 rounded-xl text-sm font-medium border transition-all flex items-center justify-center ${p === "1" ? "bg-primary text-white border-primary" : "bg-surface text-text-muted border-border hover:border-primary hover:text-primary"}`}>
              {p}
            </button>
          ))}
        </div>

      </motion.main>
    </div>
  );
}