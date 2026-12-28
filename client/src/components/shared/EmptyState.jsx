export const EmptyState = ({ icon, title, text, children }) => (
  <div className="py-16 px-6 text-center">
    <div className="mb-4 flex justify-center text-gray-300">{icon}</div>
    <h2 className="text-xl font-bold text-gray-900">{title}</h2>
    {text && <p className="mt-2 text-gray-600">{text}</p>}
    {children && <div className="mt-6">{children}</div>}
  </div>
);
