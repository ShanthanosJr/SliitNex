import { useEffect, useState } from "react";
import { useSelector, useDispatch } from "react-redux";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { deleteListing, getListings, respondToPurchaseRequest, updateListingStatus } from "../../utils/marketplaceApi";
import { setListings, setLoading, setError, clearError, selectListings, selectLoading, selectError } from "../../redux/slices/marketplaceSlice";

const fallbackListings = [];

const statusStyles = {
  Available: "bg-green-100 text-green-700",
  Reserved: "bg-amber-100 text-amber-700",
  Sold: "bg-red-100 text-red-600",
};

const statusOptions = ["Available", "Reserved"];

const fadeUp = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0, transition: { duration: 0.5, ease: "easeOut" } },
};

const listItem = {
  hidden: { opacity: 0, y: 20 },
  show: (i) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.4, ease: "easeOut", delay: i * 0.05 },
  }),
};

export default function MyListingsPage() {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const currentUser = useSelector((state) => state.auth.user);
  const ownerKey = currentUser?.sliitId || currentUser?._id || currentUser?.username || "";
  
  // Redux state
  const allListings = useSelector(selectListings);
  const loading = useSelector(selectLoading);
  const error = useSelector(selectError);
  
  // Filter to show only user's listings
  const listings = allListings.filter(l => l.ownerKey === ownerKey || (ownerKey && allListings.length === 0));
  
  // Local UI state
  const [filterStatus, setFilterStatus] = useState("All");
  const [deleteId, setDeleteId] = useState(null);
  const [decisionLoadingKey, setDecisionLoadingKey] = useState("");
  const [soldLoadingId, setSoldLoadingId] = useState("");
  const [dropdownOpen, setDropdownOpen] = useState(false);

  const refetchListings = async () => {
    if (!ownerKey) return;
    try {
      dispatch(setLoading(true));
      dispatch(clearError());
      const data = await getListings({ mine: true, ownerKey });
      dispatch(setListings(data));
    } catch (err) {
      console.error("Refetch error:", err);
      dispatch(setError(err.response?.data?.message || "Failed to refresh listings"));
    } finally {
      dispatch(setLoading(false));
    }
  };

  useEffect(() => {
    if (ownerKey && listings.length === 0 && !loading) {
      refetchListings();
    }
  }, [ownerKey]);

  const filtered = filterStatus === "All" ? listings : listings.filter((l) => l.status === filterStatus);

  const handleStatusChange = async (id, newStatus) => {
    try {
      const updated = await updateListingStatus(id, newStatus);
      setListings((prev) => prev.map((l) => l.id === id ? updated : l));
    } catch (err) {
      setError(err.response?.data?.message || "Could not update listing status.");
    }
  };

  const handleMarkAsSold = async (listingId, request) => {
    try {
      setSoldLoadingId(listingId);
      const updated = await updateListingStatus(listingId, "Sold", {
        soldToKey: request?.buyerKey || "",
        soldToName: request?.buyerName || "",
      });
      dispatch(setListings(allListings.map((l) => (l.id === listingId ? updated : l))));
    } catch (err) {
      dispatch(setError(err.response?.data?.message || "Could not mark listing as sold."));
    } finally {
      setSoldLoadingId("");
    }
  };

  const handleDelete = async (id) => {
    try {
      await deleteListing(id);
      dispatch(setListings(allListings.filter((l) => l.id !== id)));
      setDeleteId(null);
      await refetchListings(); // Refetch after delete
    } catch (err) {
      dispatch(setError(err.response?.data?.message || "Could not delete listing."));
      setDeleteId(null);
    }
  };

  const handleRequestDecision = async (listingId, requestId, decision) => {
    const key = `${listingId}:${requestId}:${decision}`;
    try {
      setDecisionLoadingKey(key);
      const updated = await respondToPurchaseRequest(listingId, requestId, decision);
      dispatch(setListings(allListings.map((l) => (l.id === listingId ? updated : l))));
    } catch (err) {
      dispatch(setError(err.response?.data?.message || "Could not update purchase request."));
    } finally {
      setDecisionLoadingKey("");
    }
  };

  const stats = {
    total: listings.length,
    available: listings.filter((l) => l.status === "Available").length,
    reserved: listings.filter((l) => l.status === "Reserved").length,
    sold: listings.filter((l) => l.status === "Sold").length,
  };

  return (
    <motion.div
      className="min-h-screen bg-background"
      onClick={() => setDropdownOpen(false)}
      initial="hidden"
      animate="show"
      variants={fadeUp}
    >

      <main className="max-w-4xl mx-auto px-6 py-9">

        {/* HEADER */}
        <motion.div className="flex items-start justify-between mb-8" variants={fadeUp}>
          <div>
            <div className="flex items-center gap-2 text-sm text-text-muted mb-2">
              <button type="button" onClick={() => navigate('/marketplace')} className="hover:text-primary text-text-muted transition-colors border-none bg-transparent p-0">Marketplace</button>
              <span>›</span>
              <span className="text-text-secondary font-medium">My Listings</span>
            </div>
            <h1 className="font-serif text-3xl font-bold text-text">📦 My Listings</h1>
            <p className="text-text-muted text-sm mt-1">Manage all your posted items</p>
          </div>
          <button onClick={() => navigate('/marketplace/create')} className="flex items-center gap-2 bg-primary text-white font-semibold text-sm px-5 py-3 rounded-xl shadow-lg hover:-translate-y-0.5 transition-all whitespace-nowrap">
            ＋ Post New Item
          </button>
        </motion.div>

        <div className="mb-6 flex flex-wrap items-center gap-2">
          <button type="button" onClick={() => navigate('/marketplace')} className="px-4 py-2 rounded-lg text-sm font-semibold bg-surface border border-border text-text-secondary hover:border-primary hover:text-primary transition-all">Browse Listings</button>
          <button type="button" onClick={() => navigate('/marketplace/create')} className="px-4 py-2 rounded-lg text-sm font-semibold bg-surface border border-border text-text-secondary hover:border-primary hover:text-primary transition-all">Create Listing</button>
          <button type="button" className="px-4 py-2 rounded-lg text-sm font-semibold bg-primary text-white shadow-sm">My Listings</button>
          <button type="button" onClick={refetchListings} className="px-4 py-2 rounded-lg text-sm font-semibold bg-surface border border-border text-text-secondary hover:border-primary hover:text-primary transition-all">🔄 Refresh</button>
        </div>

        {error && (
          <div className="mb-5 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-700">
            {error}
          </div>
        )}

        {/* SELLER PROFILE CARD */}
        <div className="bg-surface rounded-2xl border border-border p-5 shadow-sm mb-6 flex items-center justify-between flex-wrap gap-4">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-indigo-500 to-violet-500 flex items-center justify-center text-white font-bold text-xl">RK</div>
            <div>
              <div className="flex items-center gap-2">
                <p className="font-bold text-text">Ravishan K.</p>
                <span className="bg-green-100 text-green-700 text-[10px] font-bold px-2 py-0.5 rounded-full">✓ Verified</span>
              </div>
              <p className="text-sm text-text-muted">IT21234568 · Member since Jan 2023</p>
              <div className="flex items-center gap-1 mt-1">
                <span className="text-yellow-400 text-sm">⭐⭐⭐⭐⭐</span>
                <span className="text-sm font-semibold text-text-secondary">4.9</span>
                <span className="text-xs bg-yellow-100 text-yellow-700 font-bold px-2 py-0.5 rounded-md ml-1">Gold Badge</span>
              </div>
            </div>
          </div>
          <div className="flex gap-4">
            {[
              { label: "Total", count: stats.total, color: "text-primary" },
              { label: "Available", count: stats.available, color: "text-green-500" },
              { label: "Reserved", count: stats.reserved, color: "text-amber-500" },
              { label: "Sold", count: stats.sold, color: "text-red-400" },
            ].map((s) => (
              <div key={s.label} className="text-center">
                <p className={`text-2xl font-bold ${s.color}`}>{s.count}</p>
                <p className="text-xs text-text-muted">{s.label}</p>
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
              className={`px-4 py-2 rounded-xl text-sm font-semibold border transition-all ${filterStatus === tab ? "bg-soft-surface border-primary text-primary" : "bg-surface border-border text-text-muted hover:border-primary hover:text-primary"}`}
            >
              {tab} {tab === "All" ? `(${stats.total})` : tab === "Available" ? `(${stats.available})` : tab === "Reserved" ? `(${stats.reserved})` : `(${stats.sold})`}
            </button>
          ))}
        </div>

        {/* LISTINGS */}
        <div className="flex flex-col gap-4">
          {loading && (
            <div className="text-center py-10 text-text-secondary font-semibold">Loading your listings...</div>
          )}

          {filtered.length === 0 && (
            <div className="text-center py-16 text-text-muted">
              <div className="text-4xl mb-3">📭</div>
              <p className="font-semibold text-text-secondary">No listings match this filter</p>
              <p className="text-sm mt-1">Try another status, or create your first listing.</p>
            </div>
          )}

          {filtered.map((item, index) => (
            <motion.div
              key={item.id}
              custom={index}
              variants={listItem}
              whileHover={{ y: -4 }}
              className="bg-surface rounded-2xl border border-border shadow-sm hover:shadow-md transition-all overflow-hidden"
            >
              <div className="flex items-center gap-4 p-4">

                {/* Emoji thumbnail */}
                <div className={`w-20 h-20 rounded-xl bg-gradient-to-br ${item.bg} flex items-center justify-center text-4xl flex-shrink-0 overflow-hidden`}>
                  {item.images && item.images[0] ? (
                    <img src={item.images[0]} alt={item.title} className="w-full h-full object-cover"/>
                  ) : (
                    <span>{item.emoji}</span>
                  )}
                </div>

                {/* Info */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2 flex-wrap">
                    <div>
                      <p className="text-[10px] font-bold text-primary uppercase tracking-widest mb-0.5">{item.category}</p>
                      <h3 className="font-semibold text-text text-sm leading-snug truncate max-w-xs">{item.title}</h3>
                      <p className="text-xs text-text-muted mt-0.5">📦 {item.condition} · Posted {item.timeAgo} · 👁 {item.views} views</p>
                    </div>
                    <p className="text-lg font-bold text-primary flex-shrink-0">Rs. {item.price.toLocaleString()}</p>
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
                      <button type="button" onClick={() => navigate(`/marketplace/item/${item.id}`)} className="flex items-center gap-1.5 px-3 py-1.5 bg-soft-surface text-primary rounded-lg text-xs font-semibold hover:bg-soft-surface transition-all border-none">
                        👁 View
                      </button>
                      <button type="button" onClick={() => navigate(`/marketplace/edit/${item.id}`)} className="flex items-center gap-1.5 px-3 py-1.5 bg-soft-surface text-text-secondary rounded-lg text-xs font-semibold hover:bg-soft-surface transition-all border-none">
                        ✏️ Edit
                      </button>
                      <button
                        onClick={() => setDeleteId(item.id)}
                        className="flex items-center gap-1.5 px-3 py-1.5 bg-red-50 text-red-400 rounded-lg text-xs font-semibold hover:bg-red-100 transition-all border-none cursor-pointer"
                      >
                        🗑️ Delete
                      </button>
                    </div>
                  </div>

                  {(item.purchaseRequests || []).length > 0 && (
                    <div className="mt-4 rounded-xl border border-border bg-soft-surface p-3">
                      <p className="text-xs font-semibold text-text-secondary mb-2">Purchase Requests</p>
                      <div className="space-y-2">
                        {(item.purchaseRequests || []).map((request) => {
                          const pending = request.status === "pending";
                          const accepted = request.status === "accepted";
                          const acceptKey = `${item.id}:${request.id}:accepted`;
                          const rejectKey = `${item.id}:${request.id}:rejected`;

                          return (
                            <div key={request.id} className="rounded-lg border border-border bg-surface px-3 py-2">
                              <div className="flex items-center justify-between gap-2">
                                <p className="text-xs font-semibold text-text">{request.buyerName}</p>
                                <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase ${request.status === "accepted" ? "bg-green-100 text-green-700" : request.status === "rejected" ? "bg-red-100 text-red-600" : "bg-amber-100 text-amber-700"}`}>
                                  {request.status}
                                </span>
                              </div>
                              <p className="text-[11px] text-text-muted mt-1">🗓 {request.scheduledLabel || "No schedule provided"}</p>
                              {request.place && (
                                <p className="text-[11px] text-text-secondary mt-1">📍 {request.place}</p>
                              )}
                              {request.note && (
                                <p className="text-[11px] text-text-secondary mt-1">Note: {request.note}</p>
                              )}

                              {pending && (
                                <div className="flex gap-2 mt-2">
                                  <button
                                    type="button"
                                    onClick={() => handleRequestDecision(item.id, request.id, "accepted")}
                                    disabled={decisionLoadingKey === acceptKey || decisionLoadingKey === rejectKey}
                                    className="px-3 py-1.5 rounded-lg text-[11px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100 disabled:opacity-60"
                                  >
                                    {decisionLoadingKey === acceptKey ? "Accepting..." : "Accept"}
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => handleRequestDecision(item.id, request.id, "rejected")}
                                    disabled={decisionLoadingKey === acceptKey || decisionLoadingKey === rejectKey}
                                    className="px-3 py-1.5 rounded-lg text-[11px] font-semibold bg-red-50 text-red-600 border border-red-200 hover:bg-red-100 disabled:opacity-60"
                                  >
                                    {decisionLoadingKey === rejectKey ? "Rejecting..." : "Reject"}
                                  </button>
                                </div>
                              )}

                              {accepted && item.status !== "Sold" && (
                                <div className="mt-2">
                                  <button
                                    type="button"
                                    onClick={() => handleMarkAsSold(item.id, request)}
                                    disabled={soldLoadingId === item.id}
                                    className="px-3 py-1.5 rounded-lg text-[11px] font-semibold bg-blue-50 text-blue-700 border border-blue-200 hover:bg-blue-100 disabled:opacity-60"
                                  >
                                    {soldLoadingId === item.id ? "Marking..." : "Mark as Sold"}
                                  </button>
                                </div>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </motion.div>
          ))}
        </div>

      </main>

      {/* DELETE CONFIRM MODAL */}
      {deleteId && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center px-4">
          <div className="bg-surface rounded-2xl shadow-2xl p-6 w-full max-w-sm">
            <div className="text-4xl text-center mb-3">🗑️</div>
            <h3 className="text-lg font-bold text-text text-center mb-1">Delete this listing?</h3>
            <p className="text-sm text-text-muted text-center mb-5">This action cannot be undone. The listing will be permanently removed.</p>
            <div className="flex gap-3">
              <button onClick={() => setDeleteId(null)} className="flex-1 py-2.5 border border-border text-text-secondary rounded-xl font-semibold text-sm hover:bg-soft-surface transition-all">
                Cancel
              </button>
              <button onClick={() => handleDelete(deleteId)} className="flex-1 py-2.5 bg-red-500 text-white rounded-xl font-semibold text-sm hover:bg-red-600 transition-all">
                Yes, Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </motion.div>
  );
}