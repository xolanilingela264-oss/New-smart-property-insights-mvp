export function ListingCard({ listing, onEdit, onDelete, onUpdateStatus }) {
  const imgs = listing.images
    ? typeof listing.images === "string"
      ? JSON.parse(listing.images)
      : listing.images
    : [];

  return (
    <div className="bg-white border border-gray-200 rounded-2xl overflow-hidden hover:shadow-md transition-shadow">
      <div className="h-44 bg-gray-100 relative">
        {listing.image_url ? (
          <img
            src={listing.image_url}
            alt={listing.title}
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-4xl">
            🏠
          </div>
        )}
        {imgs.length > 1 && (
          <div className="absolute bottom-2 right-2 bg-gray-900/70 text-white text-xs px-2 py-0.5 rounded-full">
            {imgs.length} photos
          </div>
        )}
        {(listing.views || 0) > 0 && (
          <div className="absolute top-2 right-2 bg-gray-900/70 text-white text-xs px-2 py-0.5 rounded-full flex items-center gap-1">
            <svg
              className="w-3 h-3"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
              />
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"
              />
            </svg>
            {listing.views}
          </div>
        )}
      </div>
      <div className="p-5">
        <div className="flex items-center gap-2 mb-2 flex-wrap">
          <span className="text-xs bg-blue-50 text-blue-700 px-2.5 py-0.5 rounded-full font-medium">
            {listing.listing_type}
          </span>
          <span
            className={`text-xs px-2.5 py-0.5 rounded-full font-medium ${listing.availability_status === "active" ? "bg-green-100 text-green-700" : "bg-gray-100 text-gray-600"}`}
          >
            {listing.availability_status}
          </span>
        </div>
        <h3 className="font-bold text-gray-900 mb-1 text-sm leading-snug line-clamp-2">
          {listing.title}
        </h3>
        <p className="text-xs text-gray-500 mb-1">{listing.location}</p>
        <p className="text-base font-bold text-gray-900 mb-4">
          R {Number(listing.price).toLocaleString()}
        </p>
        <div className="flex gap-2 mb-2">
          <button
            onClick={() => onEdit(listing)}
            className="flex-1 bg-white border border-gray-200 text-gray-700 px-3 py-2 rounded-xl text-xs font-semibold hover:bg-gray-50 transition-colors"
          >
            ✏️ Edit
          </button>
          <a
            href={`/properties/${listing.id}`}
            target="_blank"
            rel="noopener noreferrer"
            className="flex-1 bg-white border border-gray-200 text-blue-600 px-3 py-2 rounded-xl text-xs font-semibold hover:bg-blue-50 transition-colors text-center"
          >
            👁 View
          </a>
          <button
            onClick={() => onDelete(listing.id)}
            className="px-3 py-2 rounded-xl border border-gray-200 text-red-500 text-xs font-semibold hover:bg-red-50 transition-colors"
          >
            🗑
          </button>
        </div>
        {listing.availability_status === "active" && (
          <div className="flex gap-2">
            <button
              onClick={() => onUpdateStatus(listing.id, "sold")}
              className="flex-1 bg-gray-50 border border-gray-200 text-gray-600 px-3 py-1.5 rounded-xl text-xs font-medium hover:bg-gray-100 transition-colors"
            >
              ✓ Mark Sold
            </button>
            <button
              onClick={() => onUpdateStatus(listing.id, "rented")}
              className="flex-1 bg-gray-50 border border-gray-200 text-gray-600 px-3 py-1.5 rounded-xl text-xs font-medium hover:bg-gray-100 transition-colors"
            >
              ✓ Mark Rented
            </button>
          </div>
        )}
        {listing.availability_status !== "active" && (
          <button
            onClick={() => onUpdateStatus(listing.id, "active")}
            className="w-full bg-gray-50 border border-gray-200 text-gray-600 px-3 py-1.5 rounded-xl text-xs font-medium hover:bg-gray-100 transition-colors"
          >
            ↩ Mark Active
          </button>
        )}
      </div>
    </div>
  );
}
