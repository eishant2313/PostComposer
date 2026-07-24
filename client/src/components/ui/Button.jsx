import { memo } from 'react';
import Spinner from './Spinner';

const VARIANTS = {
  primary: 'bg-brand-600 text-white hover:bg-brand-700 focus:ring-brand-500',
  secondary:
    'bg-white text-gray-700 border border-gray-300 hover:bg-gray-50 focus:ring-brand-500',
  danger: 'bg-red-600 text-white hover:bg-red-700 focus:ring-red-500',
  ghost: 'bg-transparent text-gray-600 hover:bg-gray-100 focus:ring-gray-300',
};

/**
 * Shared button component. Wrapped in React.memo since it's rendered
 * frequently across lists (draft cards, calendar events, etc.) with
 * otherwise-stable props.
 */
function Button({
  children,
  variant = 'primary',
  isLoading = false,
  type = 'button',
  className = '',
  disabled,
  ...rest
}) {
  return (
    <button
      type={type}
      disabled={disabled || isLoading}
      className={`btn ${VARIANTS[variant]} ${className}`}
      {...rest}
    >
      {isLoading && <Spinner size="sm" className="mr-2" />}
      {children}
    </button>
  );
}

export default memo(Button);
