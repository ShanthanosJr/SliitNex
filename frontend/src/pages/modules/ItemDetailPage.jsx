import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { getListingById, submitListingReview, updateListingStatus } from "../../utils/marketplaceApi";

const fallbackItem = {
  id: 1,
  title: "Data Structures & Algorithms — Cormen",
  category: "Books",
  condition: "Good",
  price: 1500,
  negotiable: true,
  status: "Available",
  emoji: "📚",
  bg: "from-blue-100 to-indigo-100",
  description: "4th edition of the classic CLRS textbook. Used for one semester only. All pages intact, minimal highlighting on chapters 1–5 only. Perfect for anyone studying algorithms or preparing for technical interviews.",
  seller: "Ashan K.",
  initials: "AK",
  avatarColor: "from-teal-400 to-violet-400",
  trustScore: 4.9,
  trustTier: "Gold",
  totalSales: 12,
  memberSince: "Jan 2023",
  timeAgo: "2 hrs ago",
  views: 38,
  reviews: [],
  reviewCount: 0,
};

const statusStyles = {
  Available: "bg-green-100 text-green-700",
  Reserved: "bg-amber-100 text-amber-700",
  Sold: "bg-red-100 text-red-600",
};

const reviewColors = [
  "from-pink-400 to-rose-400",
  "from-indigo-400 to-blue-400",
  "from-amber-400 to-orange-400",
  "from-emerald-400 to-teal-400",
  "from-violet-400 to-fuchsia-400",
];

export default function ItemDetailPage() {
  const navigate = useNavigate();
  const { id } = useParams();
  const [item, setItem] = useState(fallbackItem);
  const [status, setStatus] = useState(fallbackItem.status);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [updatingStatus, setUpdatingStatus] = useState(false);
  const [saved, setSaved] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [showReviewModal, setShowReviewModal] = useState(false);
  const [reviewSubmitting, setReviewSubmitting] = useState(false);
  const [reviewForm, setReviewForm] = useState({ rating: 5, comment: "" });
  const [dropdownOpen, setDropdownOpen] = useState(false);

  useEffect(() => {
    let active = true;
    const fetchListing = async () => {
      try {
        setLoading(true);
        setError("");
        const data = await getListingById(id);
        if (active) {
          setItem(data);
          setStatus(data.status);
          localStorage.setItem("marketplaceLastId", data.id);
        }
      } catch (err) {
        if (active) {
          setError(err.response?.data?.message || "Could not load listing details.");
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

  const handleReserve = async () => {
    try {
      setUpdatingStatus(true);
      const updated = await updateListingStatus(id, "Reserved", {
        buyerKey: "demo-buyer",
        buyerName: "Demo Buyer",
      });
      setStatus(updated.status);
      setItem(updated);
      setShowConfirm(false);
    } catch (err) {
      setError(err.response?.data?.message || "Could not reserve item.");
    } finally {
      setUpdatingStatus(false);
    }
  };

  const handleSubmitReview = async (e) => {
    e.preventDefault();
    const comment = reviewForm.comment.trim();
    if (comment.length < 5) {
      setError("Review comment must be at least 5 characters.");
      return;
    }

    try {
      setReviewSubmitting(true);
      setError("");
      const updated = await submitListingReview(id, {
        reviewerKey: "demo-buyer",
        reviewerName: "Demo Buyer",
        rating: reviewForm.rating,
        comment,
      });
      setItem(updated);
      setStatus(updated.status);
      setShowReviewModal(false);
      setReviewForm({ rating: 5, comment: "" });
    } catch (err) {
      setError(err.response?.data?.message || "Could not submit feedback.");
    } finally {
      setReviewSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50" onClick={() => setDropdownOpen(false)}>

      {/* NAV */}
      <nav className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-slate-200 px-8 h-16 flex items-center justify-between">
        <span className="font-bold text-xl bg-gradient-to-r from-indigo-500 to-violet-500 bg-clip-text text-transparent tracking-tight">
          SLIITNEX
        </span>
        <ul className="flex gap-1 list-none">
          {[
            { label: "Home", path: "/" },
            { label: "Marketplace", path: "/dev/marketplace" },
            { label: "Uni-Mart", path: "/unimart" },
            { label: "Dev-Finder", path: "/synergy" },
            { label: "Soul-Sync", path: "/soulsync" },
          ].map((link) => (
            <li key={link.label}>
              <button
                type="button"
                onClick={() => navigate(link.path)}
                className={`text-sm font-medium px-3 py-1.5 rounded-lg transition-all border-none ${link.label === "Marketplace" ? "bg-indigo-50 text-indigo-600" : "text-slate-500 hover:text-indigo-600 hover:bg-indigo-50 bg-transparent"}`}
              >
                {link.label}
              </button>
            </li>
          ))}
        </ul>
        <div className="flex items-center gap-3 relative" onClick={(e) => e.stopPropagation()}>
          <div className="relative w-9 h-9 rounded-xl border border-slate-200 bg-white flex items-center justify-center cursor-pointer text-base">
            🔔
            <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-violet-400 rounded-full border-2 border-white"></span>
          </div>
          <div
            onClick={() => setDropdownOpen(!dropdownOpen)}
            className="w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-500 to-violet-500 flex items-center justify-center text-white font-bold text-sm cursor-pointer border-2 border-transparent hover:border-indigo-300 transition-all"
          >
            RK
          </div>
        </div>
      </nav>

      <main className="max-w-5xl mx-auto px-6 py-9">

        {/* BREADCRUMB */}
        <div className="flex items-center gap-2 text-sm text-slate-400 mb-6">
          <button type="button" onClick={() => navigate('/dev/marketplace')} className="hover:text-indigo-500 transition-colors text-slate-400 border-none bg-transparent p-0">Marketplace</button>
          <span>›</span>
          <button type="button" onClick={() => navigate('/dev/marketplace')} className="hover:text-indigo-500 transition-colors text-slate-400 border-none bg-transparent p-0">{item.category}</button>
          <span>›</span>
          <span className="text-slate-600 font-medium truncate max-w-xs">{item.title}</span>
        </div>

        <div className="mb-6 flex flex-wrap items-center gap-2">
          <button type="button" onClick={() => navigate('/dev/marketplace')} className="px-4 py-2 rounded-lg text-sm font-semibold bg-white border border-slate-200 text-slate-600 hover:border-indigo-300 hover:text-indigo-600 transition-all">Browse Listings</button>
          <button type="button" onClick={() => navigate('/dev/marketplace/create')} className="px-4 py-2 rounded-lg text-sm font-semibold bg-white border border-slate-200 text-slate-600 hover:border-indigo-300 hover:text-indigo-600 transition-all">Create Listing</button>
          <button type="button" onClick={() => navigate('/dev/marketplace/my-listings')} className="px-4 py-2 rounded-lg text-sm font-semibold bg-white border border-slate-200 text-slate-600 hover:border-indigo-300 hover:text-indigo-600 transition-all">My Listings</button>
          <button type="button" onClick={() => navigate(`/dev/marketplace/edit/${item.id}`)} className="px-4 py-2 rounded-lg text-sm font-semibold bg-indigo-600 text-white shadow-sm">Edit This Listing</button>
        </div>

        {error && (
          <div className="mb-5 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-700">
            {error}
          </div>
        )}

        {loading && (
          <div className="text-center py-14 text-slate-500 font-semibold">Loading item details...</div>
        )}

        {!loading && (
        <>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">

          {/* LEFT — Image */}
          <div>
            <div className={`w-full h-80 bg-gradient-to-br ${item.bg} rounded-2xl flex items-center justify-center text-8xl shadow-sm border border-slate-100 relative`}>
              {item.emoji}
              <span className={`absolute top-4 left-4 text-[11px] font-bold px-3 py-1 rounded-full uppercase tracking-wide ${statusStyles[status]}`}>
                {status}
              </span>
              <button
                onClick={() => setSaved(!saved)}
                className="absolute top-4 right-4 w-9 h-9 rounded-xl bg-white/90 backdrop-blur-sm border-none flex items-center justify-center text-lg shadow hover:scale-110 transition-all"
              >
                {saved ? "❤️" : "🤍"}
              </button>
            </div>

            {/* Stats row */}
            <div className="flex gap-3 mt-4">
              <div className="flex-1 bg-white rounded-xl border border-slate-100 p-3 text-center shadow-sm">
                <p className="text-lg font-bold text-slate-700">👁 {item.views}</p>
                <p className="text-xs text-slate-400 mt-0.5">Views</p>
              </div>
              <div className="flex-1 bg-white rounded-xl border border-slate-100 p-3 text-center shadow-sm">
                <p className="text-lg font-bold text-slate-700">🕐 {item.timeAgo}</p>
                <p className="text-xs text-slate-400 mt-0.5">Posted</p>
              </div>
              <div className="flex-1 bg-white rounded-xl border border-slate-100 p-3 text-center shadow-sm">
                <p className="text-lg font-bold text-slate-700">📦 {item.condition}</p>
                <p className="text-xs text-slate-400 mt-0.5">Condition</p>
              </div>
            </div>
          </div>

          {/* RIGHT — Details */}
          <div className="flex flex-col gap-5">

            {/* Title & price */}
            <div>
              <p className="text-[11px] font-bold text-indigo-500 uppercase tracking-widest mb-1">{item.category}</p>
              <h1 className="text-2xl font-bold text-slate-800 leading-tight mb-3">{item.title}</h1>
              <div className="flex items-baseline gap-2">
                <span className="text-3xl font-bold text-indigo-500">Rs. {item.price.toLocaleString()}</span>
                {item.negotiable && (
                  <span className="text-sm bg-indigo-50 text-indigo-400 px-2 py-0.5 rounded-lg font-medium">Negotiable</span>
                )}
              </div>
            </div>

            {/* Description */}
            <div className="bg-slate-50 rounded-xl p-4 border border-slate-100">
              <p className="text-sm font-semibold text-slate-600 mb-2">📝 Description</p>
              <p className="text-sm text-slate-500 leading-relaxed">{item.description}</p>
            </div>

            {/* Seller card */}
            <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm">
              <p className="text-xs font-semibold text-slate-400 uppercase tracking-wide mb-3">Seller</p>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className={`w-11 h-11 rounded-xl bg-gradient-to-br ${item.avatarColor} flex items-center justify-center text-white font-bold text-sm`}>
                    {item.initials}
                  </div>
                  <div>
                    <p className="font-semibold text-slate-700 text-sm">{item.seller}</p>
                    <p className="text-xs text-slate-400">Member since {item.memberSince}</p>
                    <span className="inline-flex items-center gap-1 bg-green-100 text-green-700 text-[10px] font-bold px-2 py-0.5 rounded-full mt-1">
                      ✓ SLIIT Verified
                    </span>
                  </div>
                </div>
                <div className="text-right">
                  <div className="flex items-center gap-1 justify-end">
                    <span className="text-yellow-400 text-sm">⭐</span>
                    <span className="font-bold text-slate-700 text-sm">{item.trustScore}</span>
                  </div>
                  <span className="text-[11px] font-semibold bg-yellow-100 text-yellow-700 px-2 py-0.5 rounded-md">
                    Gold Badge
                  </span>
                  <p className="text-xs text-slate-400 mt-1">{item.totalSales} completed sales</p>
                </div>
              </div>
            </div>

            {/* Action buttons */}
            <div className="flex flex-col gap-3">
              {status === "Available" && (
                <>
                  <button
                    onClick={() => setShowConfirm(true)}
                    className="w-full py-3.5 bg-gradient-to-r from-indigo-500 to-violet-500 text-white font-semibold rounded-xl shadow-lg shadow-indigo-200 hover:shadow-indigo-300 hover:-translate-y-0.5 transition-all text-sm"
                  >
                    🔒 Reserve This Item
                  </button>
                  <button className="w-full py-3.5 border-2 border-indigo-300 bg-indigo-50 text-indigo-600 font-semibold rounded-xl hover:bg-indigo-100 transition-all text-sm">
                    💬 Message Seller
                  </button>
                </>
              )}
              {status === "Reserved" && (
                <div className="w-full py-3.5 bg-amber-50 border-2 border-amber-200 text-amber-600 font-semibold rounded-xl text-center text-sm">
                  ⏳ This item is currently reserved
                </div>
              )}
              {status === "Sold" && (
                <>
                  <div className="w-full py-3.5 bg-red-50 border-2 border-red-200 text-red-400 font-semibold rounded-xl text-center text-sm">
                    ❌ This item has been sold
                  </div>
                  <button
                    onClick={() => setShowReviewModal(true)}
                    className="w-full py-3.5 border-2 border-emerald-300 bg-emerald-50 text-emerald-700 font-semibold rounded-xl hover:bg-emerald-100 transition-all text-sm"
                  >
                    ⭐ Leave Feedback as Buyer
                  </button>
                </>
              )}
            </div>

          </div>
        </div>

        {/* RESERVE CONFIRM MODAL */}
        {showConfirm && (
          <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center px-4">
            <div className="bg-white rounded-2xl shadow-2xl p-6 w-full max-w-sm">
              <div className="text-4xl text-center mb-3">🔒</div>
              <h3 className="text-lg font-bold text-slate-800 text-center mb-1">Reserve this item?</h3>
              <p className="text-sm text-slate-400 text-center mb-5">
                This will mark the item as <strong>Reserved</strong> for you. The seller will be notified.
              </p>
              <div className="flex gap-3">
                <button
                  onClick={() => setShowConfirm(false)}
                  className="flex-1 py-2.5 border border-slate-200 text-slate-500 rounded-xl font-semibold text-sm hover:bg-slate-50 transition-all"
                >
                  Cancel
                </button>
                <button
                  onClick={handleReserve}
                  disabled={updatingStatus}
                  className="flex-1 py-2.5 bg-gradient-to-r from-indigo-500 to-violet-500 text-white rounded-xl font-semibold text-sm hover:opacity-90 transition-all"
                >
                  {updatingStatus ? "Reserving..." : "Yes, Reserve"}
                </button>
              </div>
            </div>
          </div>
        )}

        {showReviewModal && (
          <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center px-4">
            <form onSubmit={handleSubmitReview} className="bg-white rounded-2xl shadow-2xl p-6 w-full max-w-md">
              <h3 className="text-lg font-bold text-slate-800 mb-2">Leave Feedback</h3>
              <p className="text-sm text-slate-400 mb-4">Rate this seller based on your completed transaction.</p>

              <label className="block text-sm font-semibold text-slate-700 mb-2">Rating</label>
              <div className="flex gap-2 mb-4">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    type="button"
                    key={star}
                    onClick={() => setReviewForm((prev) => ({ ...prev, rating: star }))}
                    className={`w-10 h-10 rounded-lg border text-lg transition-all ${reviewForm.rating >= star ? "bg-yellow-50 border-yellow-300 text-yellow-500" : "bg-white border-slate-200 text-slate-300"}`}
                  >
                    ★
                  </button>
                ))}
              </div>

              <label className="block text-sm font-semibold text-slate-700 mb-2">Comment</label>
              <textarea
                value={reviewForm.comment}
                onChange={(e) => setReviewForm((prev) => ({ ...prev, comment: e.target.value }))}
                rows={4}
                placeholder="Share your experience with this seller"
                className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm text-slate-700 outline-none focus:border-indigo-400 resize-none"
              />

              <div className="flex gap-3 mt-5">
                <button
                  type="button"
                  onClick={() => setShowReviewModal(false)}
                  className="flex-1 py-2.5 border border-slate-200 text-slate-500 rounded-xl font-semibold text-sm hover:bg-slate-50 transition-all"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={reviewSubmitting}
                  className="flex-1 py-2.5 bg-gradient-to-r from-indigo-500 to-violet-500 text-white rounded-xl font-semibold text-sm disabled:opacity-60"
                >
                  {reviewSubmitting ? "Submitting..." : "Submit Feedback"}
                </button>
              </div>
            </form>
          </div>
        )}

        {/* REVIEWS SECTION */}
        <div className="mt-10">
          <h2 className="text-lg font-bold text-slate-700 mb-5">⭐ Seller Reviews ({item.reviewCount || item.reviews?.length || 0})</h2>
          <div className="flex flex-col gap-4">
            {(item.reviews || []).length === 0 && (
              <div className="bg-white rounded-xl border border-slate-100 p-5 text-sm text-slate-400">
                No feedback yet. Once a buyer marks this as sold and submits a review, it will appear here.
              </div>
            )}
            {(item.reviews || []).map((r, i) => (
              <div key={i} className="bg-white rounded-xl border border-slate-100 p-4 shadow-sm flex gap-4">
                <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${reviewColors[i % reviewColors.length]} flex items-center justify-center text-white font-bold text-xs flex-shrink-0`}>
                  {r.initials}
                </div>
                <div className="flex-1">
                  <div className="flex items-center justify-between mb-1">
                    <p className="font-semibold text-slate-700 text-sm">{r.name}</p>
                    <p className="text-xs text-slate-400">{r.time}</p>
                  </div>
                  <div className="flex gap-0.5 mb-1.5">
                    {Array.from({ length: 5 }).map((_, j) => (
                      <span key={j} className={`text-sm ${j < r.rating ? "text-yellow-400" : "text-slate-200"}`}>★</span>
                    ))}
                  </div>
                  <p className="text-sm text-slate-500">{r.comment}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
        </>
        )}

      </main>
    </div>
  );
}