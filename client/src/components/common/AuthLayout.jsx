function AuthLayout({ title, subtitle, children }) {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <h1 className="text-2xl font-bold text-brand-600">PostComposer</h1>
          <p className="mt-1 text-sm text-gray-500">Plan, compose, and schedule — everywhere.</p>
        </div>
        <div className="bg-white rounded-xl shadow-card border border-gray-100 p-8">
          <h2 className="text-lg font-semibold text-gray-900">{title}</h2>
          {subtitle && <p className="mt-1 text-sm text-gray-500">{subtitle}</p>}
          <div className="mt-6">{children}</div>
        </div>
      </div>
    </div>
  );
}

export default AuthLayout;
