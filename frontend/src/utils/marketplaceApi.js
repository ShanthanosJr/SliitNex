import axios from "axios";

const api = axios.create({
  baseURL: "/api/marketplace",
});

const categoryEmoji = {
  Books: "📚",
  Electronics: "💻",
  Stationery: "✏️",
  Clothing: "👕",
  Bags: "🎒",
  Gaming: "🎮",
  Other: "📦",
};

const categoryBg = {
  Books: "from-blue-100 to-indigo-100",
  Electronics: "from-pink-100 to-purple-100",
  Stationery: "from-emerald-100 to-green-100",
  Clothing: "from-violet-100 to-fuchsia-100",
  Bags: "from-yellow-100 to-amber-100",
  Gaming: "from-sky-100 to-cyan-100",
  Other: "from-slate-100 to-zinc-100",
};

const sellerColorPalette = [
  "from-teal-400 to-violet-400",
  "from-amber-400 to-red-400",
  "from-emerald-400 to-blue-400",
  "from-violet-400 to-pink-400",
  "from-indigo-400 to-purple-400",
  "from-teal-400 to-cyan-400",
];

const toTitleStatus = (status) => {
  if (!status) return "Available";
  const s = String(status).toLowerCase();
  if (s === "reserved") return "Reserved";
  if (s === "sold") return "Sold";
  return "Available";
};

const toApiStatus = (status) => String(status || "available").toLowerCase();

const formatTimeAgo = (dateStr) => {
  if (!dateStr) return "just now";
  const created = new Date(dateStr).getTime();
  if (Number.isNaN(created)) return "just now";
  const diffMs = Date.now() - created;
  const mins = Math.floor(diffMs / 60000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins} min${mins > 1 ? "s" : ""} ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours} hr${hours > 1 ? "s" : ""} ago`;
  const days = Math.floor(hours / 24);
  return `${days} day${days > 1 ? "s" : ""} ago`;
};

const mapReviewsToUI = (reviews = []) => {
  return reviews
    .slice()
    .sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0))
    .map((review) => ({
      name: review.reviewerName || "SLIIT Student",
      initials: initialsFromName(review.reviewerName || "SLIIT Student"),
      rating: Number(review.rating || 0),
      comment: review.comment || "",
      time: formatTimeAgo(review.createdAt),
    }));
};

const mapPurchaseRequestsToUI = (requests = []) => {
  return requests
    .slice()
    .sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0))
    .map((request) => ({
      id: request._id,
      buyerKey: request.buyerKey || "",
      buyerName: request.buyerName || "SLIIT Student",
      scheduledAt: request.scheduledAt,
      scheduledLabel: request.scheduledAt ? new Date(request.scheduledAt).toLocaleString() : "",
      place: request.place || "",
      status: request.status || "pending",
      note: request.note || "",
      createdAt: request.createdAt,
      respondedAt: request.respondedAt,
    }));
};

const initialsFromName = (name) => {
  const safe = (name || "SLIIT Student").trim();
  const parts = safe.split(/\s+/).filter(Boolean);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0] || "S"}${parts[1][0] || "N"}`.toUpperCase();
};

const mapListingToUI = (listing, index = 0) => {
  const sellerName = listing.sellerName
    || (listing.seller ? `${listing.seller.firstName || ""} ${listing.seller.lastName || ""}`.trim() : "")
    || "SLIIT Student";

  const trustScoreRaw = listing.sellerTrustScore ?? listing.seller?.reputationScore;
  const trustScore = typeof trustScoreRaw === "number"
    ? Number((Math.max(0, Math.min(100, trustScoreRaw)) / 20).toFixed(1))
    : 4.5;

  const trustTier = trustScore >= 4.6 ? "Gold" : "Silver";

  return {
    id: listing._id,
    title: listing.title,
    category: listing.category || "Other",
    condition: listing.condition || "Good",
    price: Number(listing.price || 0),
    negotiable: Boolean(listing.negotiable),
    status: toTitleStatus(listing.status),
    emoji: categoryEmoji[listing.category] || "📦",
    bg: categoryBg[listing.category] || "from-slate-100 to-zinc-100",
    seller: sellerName,
    initials: initialsFromName(sellerName),
    avatarColor: sellerColorPalette[index % sellerColorPalette.length],
    trustScore,
    trustTier,
    timeAgo: formatTimeAgo(listing.createdAt),
    description: listing.description || "",
    images: listing.images || [],
    views: listing.views || 0,
    reviews: mapReviewsToUI(listing.reviews),
    purchaseRequests: mapPurchaseRequestsToUI(listing.purchaseRequests),
    reviewCount: Number(listing.reviewCount || listing.reviews?.length || 0),
    sellerTrustScore: typeof trustScoreRaw === "number" ? trustScoreRaw : 90,
    createdAt: listing.createdAt,
    ownerKey: listing.ownerKey || "demo-rk",
    soldToKey: listing.soldToKey || "",
    soldToName: listing.soldToName || "",
    soldAt: listing.soldAt || null,
  };
};

export async function getListings(params = {}) {
  const { data } = await api.get("/listings", { params });
  const listings = (data.listings || []).map((item, idx) => mapListingToUI(item, idx));
  return listings;
}

export async function getListingById(id) {
  const { data } = await api.get(`/listings/${id}`);
  return mapListingToUI(data.listing);
}

export async function createListing(payload) {
  const { data } = await api.post("/listings", {
    ...payload,
    status: toApiStatus(payload.status || "available"),
    ownerKey: payload.ownerKey || "demo-rk",
    sellerName: payload.sellerName || "Ravishan K.",
  });
  return mapListingToUI(data.listing);
}

export async function updateListing(id, payload) {
  const { data } = await api.put(`/listings/${id}`, {
    ...payload,
    status: toApiStatus(payload.status || "available"),
  });
  return mapListingToUI(data.listing);
}

export async function updateListingStatus(id, status, extra = {}) {
  const { data } = await api.patch(`/listings/${id}/status`, {
    status: toApiStatus(status),
    ...extra,
  });
  return mapListingToUI(data.listing);
}

export async function submitListingReview(id, payload) {
  const { data } = await api.post(`/listings/${id}/reviews`, payload);
  return mapListingToUI(data.listing);
}

export async function createPurchaseRequest(id, payload) {
  const { data } = await api.post(`/listings/${id}/purchase-requests`, payload);
  return mapListingToUI(data.listing);
}

export async function respondToPurchaseRequest(id, requestId, decision) {
  const { data } = await api.patch(`/listings/${id}/purchase-requests/${requestId}`, { decision });
  return mapListingToUI(data.listing);
}

export async function deleteListing(id) {
  await api.delete(`/listings/${id}`);
}

export function toBase64(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}
