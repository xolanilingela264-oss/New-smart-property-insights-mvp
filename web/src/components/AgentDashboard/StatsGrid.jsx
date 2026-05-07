export function StatsGrid({ listings }) {
  const activeListings = listings.filter(
    (l) => l.availability_status === "active",
  );
  const soldListings = listings.filter((l) => l.availability_status === "sold");
  const rentedListings = listings.filter(
    (l) => l.availability_status === "rented",
  );
  const totalViews = listings.reduce((sum, l) => sum + (l.views || 0), 0);

  const stats = [
    { label: "Total Listings", value: listings.length, icon: "🏠" },
    {
      label: "Active",
      value: activeListings.length,
      icon: "✅",
      color: "text-green-600",
    },
    { label: "Sold", value: soldListings.length, icon: "🏷️" },
    { label: "Rented", value: rentedListings.length, icon: "🔑" },
    {
      label: "Total Views",
      value: totalViews,
      icon: "👁️",
      color: "text-blue-600",
    },
  ];

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
      {stats.map(({ label, value, icon, color }) => (
        <div
          key={label}
          className="bg-white border border-gray-200 rounded-2xl p-4 text-center"
        >
          <p className="text-2xl mb-1">{icon}</p>
          <p className={`text-2xl font-bold ${color || "text-gray-900"}`}>
            {value}
          </p>
          <p className="text-xs text-gray-500 font-medium mt-0.5">{label}</p>
        </div>
      ))}
    </div>
  );
}
