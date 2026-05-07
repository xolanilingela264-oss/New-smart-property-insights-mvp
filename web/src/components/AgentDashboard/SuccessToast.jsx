export function SuccessToast({ message }) {
  if (!message) return null;

  return (
    <div className="fixed top-6 right-6 bg-green-600 text-white px-5 py-3 rounded-xl shadow-xl font-semibold text-sm z-50">
      ✅ {message}
    </div>
  );
}
