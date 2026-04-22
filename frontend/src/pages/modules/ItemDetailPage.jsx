import { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import { useNavigate, useParams } from "react-router-dom";
import { motion } from "framer-motion";
import { createPurchaseRequest, getListingById, submitListingReview } from "../../utils/marketplaceApi";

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

const fadeUp = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0, transition: { duration: 0.5, ease: "easeOut" } },
};

const meetupPlaces = [
  "New Canteen",
  "Engineering Building",
  "IT Faculty",
  "Library",
  "Main Gate",
  "Student Center",
];

const minScheduleDate = new Date().toISOString().slice(0, 10);

export default function ItemDetailPage() {
  const navigate = useNavigate();
  const currentUser = useSelector((state) => state.auth.user);
  const buyerKey = currentUser?.sliitId || currentUser?._id || currentUser?.username || "demo-buyer";
  const buyerName = currentUser ? `${currentUser.firstName || ""} ${currentUser.lastName || ""}`.trim() || currentUser?.username || "SLIIT Student" : "Demo Buyer";
  const { id } = useParams();
  const [item, setItem] = useState(fallbackItem);
  const [status, setStatus] = useState(fallbackItem.status);
  const [loading, setLoading] = useState(true);
  const [pageError, setPageError] = useState("");
  const [formError, setFormError] = useState("");
  const [notice, setNotice] = useState("");
  const [saved, setSaved] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [showReviewModal, setShowReviewModal] = useState(false);
  const [reviewSubmitting, setReviewSubmitting] = useState(false);
  const [reviewForm, setReviewForm] = useState({ rating: 5, comment: "" });
  const [purchaseSubmitting, setPurchaseSubmitting] = useState(false);
  const [scheduleForm, setScheduleForm] = useState({
    scheduledAt: "",
    place: "",
    note: "",
  });
  const [dropdownOpen, setDropdownOpen] = useState(false);

  useEffect(() => {
    let active = true;
    const fetchListing = async () => {
      try {
        setLoading(true);
        setPageError("");
        setNotice("");
        const data = await getListingById(id);
        if (active) {
          setItem(data);
          setStatus(data.status);
          localStorage.setItem("marketplaceLastId", data.id);
        }
      } catch (err) {
        if (active) {
          setPageError(err.response?.data?.message || "Could not load listing details.");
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

  const handleSubmitPurchaseRequest = async (e) => {
    e.preventDefault();

    if (!scheduleForm.scheduledAt) {
      setFormError("Please pick a schedule date.");
      return;
    }

    if (!scheduleForm.place) {
      setFormError("Please select a meetup place.");
      return;
    }

    try {
      setPurchaseSubmitting(true);
      setFormError("");
      setNotice("");
      const updated = await createPurchaseRequest(id, {
        buyerKey,
        buyerName,
        scheduledAt: scheduleForm.scheduledAt,
        place: scheduleForm.place,
        note: scheduleForm.note,
      });
      setStatus(updated.status);
      setItem(updated);
      setShowConfirm(false);
      setScheduleForm({ scheduledAt: "", place: "", note: "" });
      setNotice("Campus Exchange notice: Your request was sent for seller review.");
    } catch (err) {
      setFormError(err.response?.data?.message || "Could not submit purchase request.");
    } finally {
      setPurchaseSubmitting(false);
    }
  };

  const handleSubmitReview = async (e) => {
    e.preventDefault();
    const comment = reviewForm.comment.trim();
    if (comment.length < 5) {
      setFormError("Review comment must be at least 5 characters.");
      return;
    }

    try {
      setReviewSubmitting(true);
      setFormError("");
      const updated = await submitListingReview(id, {
        reviewerKey: buyerKey,
        reviewerName: buyerName,
        rating: reviewForm.rating,
        comment,
      });
      setItem(updated);
      setStatus(updated.status);
      setShowReviewModal(false);
      setReviewForm({ rating: 5, comment: "" });
    } catch (err) {
      setFormError(err.response?.data?.message || "Could not submit feedback.");
    } finally {
      setReviewSubmitting(false);
    }
  };

  return (
    <motion.div
      className="min-h-screen bg-background"
      onClick={() => setDropdownOpen(false)}
      initial="hidden"
      animate="show"
      variants={fadeUp}
    >

      <main className="max-w-5xl mx-auto px-6 py-9">

        {/* BREADCRUMB */}
        <div className="flex items-center gap-2 text-sm text-text-muted mb-6">
          <button type="button" onClick={() => navigate('/marketplace')} className="hover:text-primary transition-colors text-text-muted border-none bg-transparent p-0">Marketplace</button>
          <span>›</span>
          <button type="button" onClick={() => navigate('/marketplace')} className="hover:text-primary transition-colors text-text-muted border-none bg-transparent p-0">{item.category}</button>
          <span>›</span>
          <span className="text-text-secondary font-medium truncate max-w-xs">{item.title}</span>
        </div>

        <motion.div className="mb-6 flex flex-wrap items-center gap-2" variants={fadeUp}>
          <button type="button" onClick={() => navigate('/marketplace')} className="px-4 py-2 rounded-lg text-sm font-semibold bg-surface border border-border text-text-secondary hover:border-primary hover:text-primary transition-all">Browse Listings</button>
          <button type="button" onClick={() => navigate('/marketplace/create')} className="px-4 py-2 rounded-lg text-sm font-semibold bg-surface border border-border text-text-secondary hover:border-primary hover:text-primary transition-all">Create Listing</button>
          <button type="button" onClick={() => navigate('/marketplace/my-listings')} className="px-4 py-2 rounded-lg text-sm font-semibold bg-surface border border-border text-text-secondary hover:border-primary hover:text-primary transition-all">My Listings</button>
          <button type="button" onClick={() => navigate(`/marketplace/edit/${item.id}`)} className="px-4 py-2 rounded-lg text-sm font-semibold bg-primary text-white shadow-sm">Edit This Listing</button>
        </motion.div>

        {pageError && (
          <div className="mb-5 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-700">
            {pageError}
          </div>
        )}

        {notice && (
          <div className="mb-5 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
            {notice}
          </div>
        )}

        {loading && (
          <div className="text-center py-14 text-text-secondary font-semibold">Loading item details...</div>
        )}

        {!loading && (
        <>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">

          {/* LEFT — Image */}
          <div>
            <div className={`w-full h-80 bg-gradient-to-br ${item.bg} rounded-2xl flex items-center justify-center text-8xl shadow-sm border border-border relative overflow-hidden`}>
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
              <span className={`absolute top-4 left-4 text-[11px] font-bold px-3 py-1 rounded-full uppercase tracking-wide ${statusStyles[status]}`}>
                {status}
              </span>
              <button
                onClick={() => setSaved(!saved)}
                className="absolute top-4 right-4 w-9 h-9 rounded-xl bg-surface/90 backdrop-blur-sm border-none flex items-center justify-center text-lg shadow hover:scale-110 transition-all"
              >
                {saved ? "❤️" : "🤍"}
              </button>
            </div>

            {/* Stats row */}
            <div className="flex gap-3 mt-4">
              <div className="flex-1 bg-surface rounded-xl border border-border p-3 text-center shadow-sm">
                <p className="text-lg font-bold text-text">👁 {item.views}</p>
                <p className="text-xs text-text-muted mt-0.5">Views</p>
              </div>
              <div className="flex-1 bg-surface rounded-xl border border-border p-3 text-center shadow-sm">
                <p className="text-lg font-bold text-text">🕐 {item.timeAgo}</p>
                <p className="text-xs text-text-muted mt-0.5">Posted</p>
              </div>
              <div className="flex-1 bg-surface rounded-xl border border-border p-3 text-center shadow-sm">
                <p className="text-lg font-bold text-text">📦 {item.condition}</p>
                <p className="text-xs text-text-muted mt-0.5">Condition</p>
              </div>
            </div>
          </div>

          {/* RIGHT — Details */}
          <div className="flex flex-col gap-5">

            {/* Title & price */}
            <div>
              <p className="text-[11px] font-bold text-primary uppercase tracking-widest mb-1">{item.category}</p>
              <h1 className="text-2xl font-bold text-text leading-tight mb-3">{item.title}</h1>
              <div className="flex items-baseline gap-2">
                <span className="text-3xl font-bold text-primary">Rs. {item.price.toLocaleString()}</span>
                {item.negotiable && (
                  <span className="text-sm bg-soft-surface text-primary px-2 py-0.5 rounded-lg font-medium">Negotiable</span>
                )}
              </div>
            </div>

            {/* Description */}
            <div className="bg-soft-surface rounded-xl p-4 border border-border">
              <p className="text-sm font-semibold text-text-secondary mb-2">📝 Description</p>
              <p className="text-sm text-text-secondary leading-relaxed">{item.description}</p>
            </div>

            {/* Seller card */}
            <div className="bg-surface rounded-xl border border-border p-4 shadow-sm">
              <p className="text-xs font-semibold text-text-muted uppercase tracking-wide mb-3">Seller</p>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className={`w-11 h-11 rounded-xl bg-gradient-to-br ${item.avatarColor} flex items-center justify-center text-white font-bold text-sm`}>
                    {item.initials}
                  </div>
                  <div>
                    <p className="font-semibold text-text text-sm">{item.seller}</p>
                    <p className="text-xs text-text-muted">Member since {item.memberSince}</p>
                    <span className="inline-flex items-center gap-1 bg-green-100 text-green-700 text-[10px] font-bold px-2 py-0.5 rounded-full mt-1">
                      ✓ SLIIT Verified
                    </span>
                  </div>
                </div>
                <div className="text-right">
                  <div className="flex items-center gap-1 justify-end">
                    <span className="text-yellow-400 text-sm">⭐</span>
                    <span className="font-bold text-text text-sm">{item.trustScore}</span>
                  </div>
                  <span className="text-[11px] font-semibold bg-yellow-100 text-yellow-700 px-2 py-0.5 rounded-md">
                    Gold Badge
                  </span>
                  <p className="text-xs text-text-muted mt-1">{item.totalSales} completed sales</p>
                </div>
              </div>
            </div>

            {/* Action buttons */}
            <div className="flex flex-col gap-3">
              {status === "Available" && item.ownerKey !== buyerKey && (
                <>
                  <button
                    onClick={() => {
                      setFormError("");
                      setShowConfirm(true);
                    }}
                    className="w-full py-3.5 bg-primary text-white font-semibold rounded-xl shadow-lg hover:-translate-y-0.5 transition-all text-sm"
                  >
                    🛒 Buy With Schedule
                  </button>
                  <button className="w-full py-3.5 border-2 border-primary bg-soft-surface text-primary font-semibold rounded-xl hover:bg-soft-surface transition-all text-sm">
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
                  {item.soldToKey && item.soldToKey === buyerKey && (
                    <button
                      onClick={() => {
                        setFormError("");
                        setShowReviewModal(true);
                      }}
                      className="w-full py-3.5 border-2 border-emerald-300 bg-emerald-50 text-emerald-700 font-semibold rounded-xl hover:bg-emerald-100 transition-all text-sm"
                    >
                      ⭐ Leave Feedback as Buyer
                    </button>
                  )}
                </>
              )}
            </div>

          </div>
        </div>

        {/* RESERVE CONFIRM MODAL */}
        {showConfirm && (
          <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center px-4">
            <form onSubmit={handleSubmitPurchaseRequest} className="bg-surface rounded-2xl shadow-2xl p-6 w-full max-w-md">
              <div className="text-4xl text-center mb-3">🔒</div>
              <h3 className="text-lg font-bold text-text text-center mb-1">Send purchase request</h3>
              <p className="text-sm text-text-muted text-center mb-5">
                Pick your preferred date and location, then send it to the seller for approval.
              </p>
              <p className="text-xs text-text-muted text-center mb-4">
                Campus Exchange only: once sent, this request will appear in seller review.
              </p>

              {formError && (
                <div className="mb-4 rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-700">
                  {formError}
                </div>
              )}

              <label className="block text-sm font-semibold text-text mb-2">Preferred Date</label>
              <input
                type="date"
                required
                min={minScheduleDate}
                value={scheduleForm.scheduledAt}
                onChange={(e) => setScheduleForm((prev) => ({ ...prev, scheduledAt: e.target.value }))}
                className="w-full px-4 py-3 rounded-xl border border-border text-sm text-text outline-none focus:border-primary mb-4"
              />

              <label className="block text-sm font-semibold text-text mb-2">Meetup Place</label>
              <select
                required
                value={scheduleForm.place}
                onChange={(e) => setScheduleForm((prev) => ({ ...prev, place: e.target.value }))}
                className="w-full px-4 py-3 rounded-xl border border-border text-sm text-text outline-none focus:border-primary mb-4 bg-surface"
              >
                <option value="">Select place</option>
                {meetupPlaces.map((place) => (
                  <option key={place} value={place}>{place}</option>
                ))}
              </select>

              <label className="block text-sm font-semibold text-text mb-2">Note (optional)</label>
              <textarea
                rows={3}
                value={scheduleForm.note}
                onChange={(e) => setScheduleForm((prev) => ({ ...prev, note: e.target.value }))}
                placeholder="Example: Can meet near Faculty of Computing gate"
                className="w-full px-4 py-3 rounded-xl border border-border text-sm text-text outline-none focus:border-primary resize-none mb-5"
              />

              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setFormError("");
                    setShowConfirm(false);
                  }}
                  className="flex-1 py-2.5 border border-border text-text-secondary rounded-xl font-semibold text-sm hover:bg-soft-surface transition-all"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={purchaseSubmitting}
                  className="flex-1 py-2.5 bg-primary text-white rounded-xl font-semibold text-sm hover:opacity-90 transition-all"
                >
                  {purchaseSubmitting ? "Sending..." : "Send Request"}
                </button>
              </div>
            </form>
          </div>
        )}

        {showReviewModal && (
          <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center px-4">
            <form onSubmit={handleSubmitReview} className="bg-surface rounded-2xl shadow-2xl p-6 w-full max-w-md">
              <h3 className="text-lg font-bold text-text mb-2">Leave Feedback</h3>
              <p className="text-sm text-text-muted mb-4">Rate this seller based on your completed transaction.</p>

              {formError && (
                <div className="mb-4 rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-700">
                  {formError}
                </div>
              )}

              <label className="block text-sm font-semibold text-text mb-2">Rating</label>
              <div className="flex gap-2 mb-4">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    type="button"
                    key={star}
                    onClick={() => setReviewForm((prev) => ({ ...prev, rating: star }))}
                    className={`w-10 h-10 rounded-lg border text-lg transition-all ${reviewForm.rating >= star ? "bg-yellow-50 border-yellow-300 text-yellow-500" : "bg-surface border-border text-text-muted"}`}
                  >
                    ★
                  </button>
                ))}
              </div>

              <label className="block text-sm font-semibold text-text mb-2">Comment</label>
              <textarea
                value={reviewForm.comment}
                onChange={(e) => setReviewForm((prev) => ({ ...prev, comment: e.target.value }))}
                rows={4}
                placeholder="Share your experience with this seller"
                className="w-full px-4 py-3 rounded-xl border border-border text-sm text-text outline-none focus:border-primary resize-none"
              />

              <div className="flex gap-3 mt-5">
                <button
                  type="button"
                  onClick={() => {
                    setFormError("");
                    setShowReviewModal(false);
                  }}
                  className="flex-1 py-2.5 border border-border text-text-secondary rounded-xl font-semibold text-sm hover:bg-soft-surface transition-all"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={reviewSubmitting}
                  className="flex-1 py-2.5 bg-primary text-white rounded-xl font-semibold text-sm disabled:opacity-60"
                >
                  {reviewSubmitting ? "Submitting..." : "Submit Feedback"}
                </button>
              </div>
            </form>
          </div>
        )}

        {/* REVIEWS SECTION */}
        <div className="mt-10">
          <h2 className="text-lg font-bold text-text mb-5">⭐ Seller Reviews ({item.reviewCount || item.reviews?.length || 0})</h2>
          <div className="flex flex-col gap-4">
            {(item.reviews || []).length === 0 && (
              <div className="bg-surface rounded-xl border border-border p-5 text-sm text-text-muted">
                No feedback yet. Once a buyer marks this as sold and submits a review, it will appear here.
              </div>
            )}
            {(item.reviews || []).map((r, i) => (
              <div key={i} className="bg-surface rounded-xl border border-border p-4 shadow-sm flex gap-4">
                <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${reviewColors[i % reviewColors.length]} flex items-center justify-center text-white font-bold text-xs flex-shrink-0`}>
                  {r.initials}
                </div>
                <div className="flex-1">
                  <div className="flex items-center justify-between mb-1">
                    <p className="font-semibold text-text text-sm">{r.name}</p>
                    <p className="text-xs text-text-muted">{r.time}</p>
                  </div>
                  <div className="flex gap-0.5 mb-1.5">
                    {Array.from({ length: 5 }).map((_, j) => (
                      <span key={j} className={`text-sm ${j < r.rating ? "text-yellow-400" : "text-slate-200"}`}>★</span>
                    ))}
                  </div>
                  <p className="text-sm text-text-secondary">{r.comment}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
        </>
        )}

      </main>
    </motion.div>
  );
}