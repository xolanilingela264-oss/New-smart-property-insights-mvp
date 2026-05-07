import { Spinner } from "./Spinner";
import { ListingForm } from "./ListingForm";
import { ListingCard } from "./ListingCard";

export function ListingsTab({
  listings,
  loading,
  showForm,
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
  onAddNew,
  onEdit,
  onDelete,
  onUpdateStatus,
}) {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold text-gray-900">My Listings</h2>
        {!showForm && (
          <button
            onClick={onAddNew}
            className="bg-blue-600 text-white px-5 py-2.5 rounded-xl text-sm font-semibold hover:bg-blue-700 transition-colors"
          >
            + Add New Listing
          </button>
        )}
      </div>

      {showForm && (
        <ListingForm
          form={form}
          onFormChange={onFormChange}
          selectedImages={selectedImages}
          onImagesSelect={onImagesSelect}
          onImageRemove={onImageRemove}
          onImageSetMain={onImageSetMain}
          onImageMove={onImageMove}
          onSubmit={onSubmit}
          onCancel={onCancel}
          submitting={submitting}
          uploading={uploading}
          formError={formError}
          editingListing={editingListing}
        />
      )}

      {loading ? (
        <div className="text-center py-16">
          <Spinner size={10} />
          <p className="text-gray-500 mt-4">Loading listings…</p>
        </div>
      ) : listings.length === 0 ? (
        <div className="bg-white border border-gray-200 rounded-2xl p-16 text-center">
          <p className="text-gray-500">
            No listings yet. Click "Add New Listing" to start.
          </p>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
          {listings.map((listing) => (
            <ListingCard
              key={listing.id}
              listing={listing}
              onEdit={onEdit}
              onDelete={onDelete}
              onUpdateStatus={onUpdateStatus}
            />
          ))}
        </div>
      )}
    </div>
  );
}
