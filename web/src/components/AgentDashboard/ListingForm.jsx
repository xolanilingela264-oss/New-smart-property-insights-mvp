import { ImageUploadSection } from "./ImageUploadSection";

export function ListingForm({
  form,
  onFormChange,
  selectedImages,
  onImagesSelect,
  onImageRemove,
  onImageSetMain,
  onImageMove,
  onSubmit,
  onCancel,
  submitting,
  uploading,
  formError,
  editingListing,
}) {
  const f = (key) => (e) => onFormChange(key, e.target.value);
  const inp =
    "w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500";

  return (
    <div className="bg-white border border-gray-200 rounded-2xl p-6 lg:p-8">
      <div className="flex justify-between items-center mb-6">
        <h3 className="text-xl font-bold text-gray-900">
          {editingListing ? "Edit Listing" : "Add New Listing"}
        </h3>
        <button
          onClick={onCancel}
          className="text-gray-400 hover:text-gray-600"
        >
          <svg
            className="w-6 h-6"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M6 18L18 6M6 6l12 12"
            />
          </svg>
        </button>
      </div>
      <form onSubmit={onSubmit} className="space-y-5">
        <div className="grid md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Property Title *
            </label>
            <input
              required
              type="text"
              value={form.title}
              onChange={f("title")}
              placeholder="e.g. Modern 3-Bed House in Sandton"
              className={inp}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Price (R) *
            </label>
            <input
              required
              type="text"
              inputMode="numeric"
              value={form.price}
              onChange={f("price")}
              placeholder="e.g. 2500000"
              className={inp}
            />
          </div>
        </div>
        <div className="grid md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Location *
            </label>
            <input
              required
              type="text"
              value={form.location}
              onChange={f("location")}
              placeholder="e.g. Sandton, Johannesburg"
              className={inp}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Property Type *
            </label>
            <select
              value={form.propertyType}
              onChange={f("propertyType")}
              className={inp}
            >
              {[
                "House",
                "Apartment",
                "Townhouse",
                "Land",
                "Commercial",
                "Cluster",
              ].map((t) => (
                <option key={t}>{t}</option>
              ))}
            </select>
          </div>
        </div>
        <div className="grid grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Bedrooms
            </label>
            <input
              type="text"
              inputMode="numeric"
              value={form.bedrooms}
              onChange={f("bedrooms")}
              min="0"
              className={inp}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Bathrooms
            </label>
            <input
              type="text"
              inputMode="numeric"
              value={form.bathrooms}
              onChange={f("bathrooms")}
              min="0"
              className={inp}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Parking
            </label>
            <input
              type="text"
              inputMode="numeric"
              value={form.parking}
              onChange={f("parking")}
              min="0"
              className={inp}
            />
          </div>
        </div>
        <div className="grid md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Listing Type
            </label>
            <select
              value={form.listingType}
              onChange={f("listingType")}
              className={inp}
            >
              <option>For Sale</option>
              <option>For Rent</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Status
            </label>
            <select
              value={form.availabilityStatus}
              onChange={f("availabilityStatus")}
              className={inp}
            >
              <option value="active">Active</option>
              <option value="sold">Sold</option>
              <option value="rented">Rented</option>
            </select>
          </div>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Short Description
          </label>
          <input
            type="text"
            value={form.shortDescription}
            onChange={f("shortDescription")}
            placeholder="Brief summary shown on listing cards"
            className={inp}
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Full Description
          </label>
          <textarea
            rows={4}
            value={form.fullDescription}
            onChange={f("fullDescription")}
            placeholder="Detailed property description..."
            className={`${inp} resize-none`}
          />
        </div>
        <ImageUploadSection
          selectedImages={selectedImages}
          onSelect={onImagesSelect}
          onRemove={onImageRemove}
          onSetMain={onImageSetMain}
          onMove={onImageMove}
        />
        {formError && (
          <div className="bg-red-50 border border-red-200 rounded-xl px-4 py-3 text-sm text-red-700">
            {formError}
          </div>
        )}
        <button
          type="submit"
          disabled={submitting || uploading}
          className="w-full bg-blue-600 text-white py-3.5 rounded-xl font-bold hover:bg-blue-700 transition-colors disabled:opacity-50"
        >
          {submitting || uploading
            ? "Saving…"
            : editingListing
              ? "Update Listing"
              : "Add Listing"}
        </button>
      </form>
    </div>
  );
}
