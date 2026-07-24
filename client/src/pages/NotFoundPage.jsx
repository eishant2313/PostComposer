import { Link } from 'react-router-dom';

function NotFoundPage() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center text-center px-4">
      <h1 className="text-5xl font-bold text-gray-300">404</h1>
      <p className="mt-2 text-lg font-medium text-gray-800">Page not found</p>
      <Link to="/" className="mt-6 text-sm font-medium text-brand-600 hover:text-brand-700">
        &larr; Back home
      </Link>
    </div>
  );
}

export default NotFoundPage;
