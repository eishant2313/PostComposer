import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { LuSearch, LuPlus, LuInbox } from 'react-icons/lu';
import { useAppDispatch, useAppSelector } from '../app/hooks';
import {
  fetchDrafts,
  setSearchTerm,
  setPage,
  selectDraftItems,
  selectDraftsStatus,
  selectSearchTerm,
  selectDraftsPagination,
} from '../features/drafts/draftsSlice';
import DraftCard from '../components/drafts/DraftCard';
import Button from '../components/ui/Button';
import Spinner from '../components/ui/Spinner';

function DraftsPage() {
  const dispatch = useAppDispatch();
  const drafts = useAppSelector(selectDraftItems);
  const status = useAppSelector(selectDraftsStatus);
  const searchTerm = useAppSelector(selectSearchTerm);
  const { page, pages, total } = useAppSelector(selectDraftsPagination);

  const [searchInput, setSearchInput] = useState(searchTerm);
  const isLoading = status === 'loading';

  // Debounce: only commit the search term (and refetch) 400ms after typing stops.
  useEffect(() => {
    const handle = setTimeout(() => {
      if (searchInput !== searchTerm) dispatch(setSearchTerm(searchInput));
    }, 400);
    return () => clearTimeout(handle);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchInput]);

  // Refetch whenever the committed search term or page changes.
  useEffect(() => {
    dispatch(fetchDrafts());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchTerm, page]);

  return (
    <div className="max-w-6xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
        <div>
          <h2 className="text-xl font-bold text-gray-900">Drafts</h2>
          <p className="mt-1 text-sm text-gray-500">
            {total} draft{total === 1 ? '' : 's'} saved
          </p>
        </div>
        <Link to="/composer">
          <Button>
            <LuPlus size={16} className="mr-1.5" />
            New post
          </Button>
        </Link>
      </div>

      <div className="relative mb-6 max-w-sm">
        <LuSearch size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
        <input
          type="text"
          value={searchInput}
          onChange={(e) => setSearchInput(e.target.value)}
          placeholder="Search drafts by title or content..."
          className="w-full rounded-lg border border-gray-300 pl-9 pr-3 py-2 text-sm shadow-sm outline-none
            focus:ring-2 focus:ring-brand-500 focus:border-brand-500"
        />
      </div>

      {isLoading && drafts.length === 0 && (
        <div className="flex justify-center py-16 text-brand-600">
          <Spinner size="lg" />
        </div>
      )}

      {!isLoading && drafts.length === 0 && (
        <div className="flex flex-col items-center justify-center py-16 text-center">
          <LuInbox size={40} className="text-gray-300 mb-3" />
          <p className="text-gray-500 font-medium">
            {searchTerm ? 'No drafts match your search' : 'No drafts yet'}
          </p>
          <p className="text-sm text-gray-400 mt-1">
            {searchTerm ? 'Try a different search term.' : 'Start composing to create your first draft.'}
          </p>
        </div>
      )}

      {drafts.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {drafts.map((draft) => (
            <DraftCard key={draft._id} draft={draft} />
          ))}
        </div>
      )}

      {pages > 1 && (
        <div className="flex items-center justify-center gap-3 mt-8">
          <Button
            variant="secondary"
            disabled={page <= 1}
            onClick={() => dispatch(setPage(page - 1))}
          >
            Previous
          </Button>
          <span className="text-sm text-gray-500">
            Page {page} of {pages}
          </span>
          <Button
            variant="secondary"
            disabled={page >= pages}
            onClick={() => dispatch(setPage(page + 1))}
          >
            Next
          </Button>
        </div>
      )}
    </div>
  );
}

export default DraftsPage;
