import { Link } from 'react-router-dom';

function UnauthorizedPage() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center text-center px-4">
      <h1 className="text-5xl font-bold text-gray-300">403</h1>
      <p className="mt-2 text-lg font-medium text-gray-800">You don&apos;t have access to this page</p>
      <p className="mt-1 text-sm text-gray-500">
        Your role doesn&apos;t include the permissions required here.
      </p>
      <Link
        to="/dashboard"
        className="mt-6 text-sm font-medium text-brand-600 hover:text-brand-700"
      >
        &larr; Back to dashboard
      </Link>
    </div>
  );
}

export default UnauthorizedPage;
