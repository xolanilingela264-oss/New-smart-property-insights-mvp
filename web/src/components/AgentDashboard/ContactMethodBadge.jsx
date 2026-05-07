export function ContactMethodBadge({ method }) {
  if (method === "whatsapp")
    return (
      <span className="text-xs bg-green-100 text-green-700 px-2 py-0.5 rounded-full font-medium">
        📱 WhatsApp
      </span>
    );
  if (method === "email")
    return (
      <span className="text-xs bg-blue-100 text-blue-700 px-2 py-0.5 rounded-full font-medium">
        ✉️ Email
      </span>
    );
  return (
    <span className="text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full font-medium">
      📋 Form
    </span>
  );
}
