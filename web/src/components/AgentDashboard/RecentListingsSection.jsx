export function RecentListingsSection({ listings, onAddListing, onViewAll }) {
  return (
    <div className="bg-white border border-gray-200 rounded-2xl p-6">
      <div className="flex items-center justify-between mb-5">
        <h2 className="text-lg font-bold text-gray-900">Recent Listings</h2>
        <button
          onClick={onAddListing}
          className="bg-blue-600 text-white px-4 py-2 rounded-xl text-sm font-semibold hover:bg-blue-700 transition-colors"
        >
          + Add Listing
        </button>
      </div>
      {listings.length === 0 ? (
        <div className="text-center py-10">
          <p className="text-gray-500 mb-4">No listings yet</p>
          <button
            onClick={onAddListing}
            className="bg-blue-600 text-white px-6 py-2.5 rounded-xl text-sm font-semibold hover:bg-blue-700"
          >
            Add Your First Listing →
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          {listings.slice(0, 5).map((l) => (
            <div
              key={l.id}
              className="flex items-center gap-4 py-3 border-b border-gray-100 last:border-0"
            >
              <div className="w-14 h-14 bg-gray-100 rounded-xl flex-shrink-0 overflow-hidden">
                {l.image_url ? (
                  <img
                    src={l.image_url}
                    alt={l.title}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-gray-300 text-xl">
                    🏠
                  </div>
                )}
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-semibold text-gray-900 text-sm truncate">
                  {l.title}
                </p>
                <p className="text-xs text-gray-500">{l.location}</p>
                <p className="text-sm font-bold text-gray-900 mt-0.5">
                  R {Number(l.price).toLocaleString()}
                </p>
              </div>
              <div className="text-right flex-shrink-0">
                <span
                  className={`block text-xs px-2.5 py-1 rounded-full font-medium mb-1 ${l.availability_status === "active" ? "bg-green-100 text-green-700" : "bg-gray-100 text-gray-600"}`}
                >
                  {l.availability_status}
                </span>
                {(l.views || 0) > 0 && (
                  <span className="text-xs text-gray-400">
                    👁 {l.views} views
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
