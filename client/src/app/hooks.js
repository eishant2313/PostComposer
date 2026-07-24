import { useDispatch, useSelector } from 'react-redux';

/**
 * Thin wrappers around react-redux hooks. Keeping a single import point
 * makes it trivial to add typing (TS) or middleware-aware dispatch typing
 * later without touching every call site.
 */
export const useAppDispatch = () => useDispatch();
export const useAppSelector = useSelector;
