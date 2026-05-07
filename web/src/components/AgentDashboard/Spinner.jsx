export function Spinner({ size = 8 }) {
  return (
    <>
      <div
        className={`inline-block w-${size} h-${size} border-4 border-gray-200 border-t-blue-600 rounded-full`}
        style={{ animation: "spin 0.9s linear infinite" }}
      />
      <style
        jsx
        global
      >{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </>
  );
}
