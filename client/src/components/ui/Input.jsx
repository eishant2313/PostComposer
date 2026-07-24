import { forwardRef } from 'react';

/**
 * Controlled/uncontrolled-agnostic input styled for use with
 * react-hook-form's `register()` (via forwardRef). Displays a field-level
 * error message when `error` is provided.
 */
const Input = forwardRef(({ label, id, error, className = '', ...rest }, ref) => {
  return (
    <div className="flex flex-col gap-1">
      {label && (
        <label htmlFor={id} className="text-sm font-medium text-gray-700">
          {label}
        </label>
      )}
      <input
        id={id}
        ref={ref}
        className={`rounded-lg border px-3 py-2 text-sm shadow-sm outline-none transition-colors
          focus:ring-2 focus:ring-brand-500 focus:border-brand-500
          ${error ? 'border-red-400' : 'border-gray-300'} ${className}`}
        aria-invalid={Boolean(error)}
        {...rest}
      />
      {error && <p className="text-xs text-red-600">{error}</p>}
    </div>
  );
});

Input.displayName = 'Input';

export default Input;
