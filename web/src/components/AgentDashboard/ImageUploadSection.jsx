export function ImageUploadSection({
  selectedImages,
  onSelect,
  onRemove,
  onSetMain,
  onMove,
}) {
  const handleFileChange = (e) => {
    const files = Array.from(e.target.files || []);
    if (selectedImages.length + files.length > 15) {
      alert("Maximum 15 images allowed.");
      return;
    }
    const promises = files
      .filter((f) => f.type.startsWith("image/") && f.size <= 10 * 1024 * 1024)
      .map(
        (f) =>
          new Promise((resolve) => {
            const reader = new FileReader();
            reader.onloadend = () =>
              resolve({
                file: f,
                preview: reader.result,
                isMain: selectedImages.length === 0,
              });
            reader.readAsDataURL(f);
          }),
      );
    Promise.all(promises).then(onSelect);
  };

  return (
    <div>
      <label className="block text-sm font-medium text-gray-700 mb-2">
        Property Photos <span className="text-gray-400">(up to 15)</span>
      </label>
      <div
        className="border-2 border-dashed border-gray-200 rounded-xl p-6 text-center hover:border-blue-400 transition-colors cursor-pointer mb-4"
        onClick={() => document.getElementById("img-upload").click()}
      >
        <svg
          className="w-8 h-8 text-gray-400 mx-auto mb-2"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={1.5}
            d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
          />
        </svg>
        <p className="text-sm text-gray-500">Click to upload photos</p>
        <p className="text-xs text-gray-400 mt-1">
          JPG, PNG, WEBP • Max 10MB each • Up to 15 photos
        </p>
        <input
          id="img-upload"
          type="file"
          accept="image/*"
          multiple
          onChange={handleFileChange}
          className="hidden"
        />
      </div>
      {selectedImages.length > 0 && (
        <div className="grid grid-cols-3 sm:grid-cols-5 gap-3">
          {selectedImages.map((img, idx) => (
            <div
              key={idx}
              className={`relative group rounded-xl overflow-hidden border-2 ${img.isMain ? "border-blue-500" : "border-gray-200"}`}
            >
              <img
                src={img.preview || img.url}
                alt=""
                className="w-full h-20 object-cover"
              />
              {img.isMain && (
                <div className="absolute top-1 left-1 bg-blue-600 text-white text-xs px-1.5 py-0.5 rounded font-semibold">
                  Main
                </div>
              )}
              <div className="absolute inset-0 bg-black bg-opacity-40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-1">
                {!img.isMain && (
                  <button
                    type="button"
                    onClick={() => onSetMain(idx)}
                    className="bg-blue-600 text-white text-xs px-2 py-1 rounded font-medium"
                  >
                    ★
                  </button>
                )}
                {idx > 0 && (
                  <button
                    type="button"
                    onClick={() => onMove(idx, "left")}
                    className="bg-white text-gray-700 text-xs px-1.5 py-1 rounded"
                  >
                    ←
                  </button>
                )}
                {idx < selectedImages.length - 1 && (
                  <button
                    type="button"
                    onClick={() => onMove(idx, "right")}
                    className="bg-white text-gray-700 text-xs px-1.5 py-1 rounded"
                  >
                    →
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => onRemove(idx)}
                  className="bg-red-500 text-white text-xs px-1.5 py-1 rounded"
                >
                  ✕
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
