import React, { useId } from 'react';
import { ChevronDown } from 'lucide-react';

interface FieldWrapperProps {
  id: string;
  label?: string;
  error?: string;
  hint?: string;
  children: React.ReactNode;
  className?: string;
}

const FieldWrapper: React.FC<FieldWrapperProps> = ({
  id,
  label,
  error,
  hint,
  children,
  className = '',
}) => (
  <div className={`flex flex-col gap-1.5 ${className}`}>
    {label && (
      <label
        htmlFor={id}
        className="text-xs font-medium tracking-wide text-secondary"
      >
        {label}
      </label>
    )}
    {children}
    {error ? (
      <p role="alert" className="text-xs font-medium text-danger">
        {error}
      </p>
    ) : hint ? (
      <p className="text-xs text-muted">{hint}</p>
    ) : null}
  </div>
);

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  hint?: string;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  wrapperClassName?: string;
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  (
    {
      label,
      error,
      hint,
      leftIcon,
      rightIcon,
      id,
      className = '',
      wrapperClassName = '',
      ...props
    },
    ref
  ) => {
    const generatedId = useId();
    const fieldId = id ?? generatedId;

    return (
      <FieldWrapper
        id={fieldId}
        label={label}
        error={error}
        hint={hint}
        className={wrapperClassName}
      >
        <div className="relative flex items-center">
          {leftIcon && (
            <span className="pointer-events-none absolute left-3 inline-flex items-center text-muted">
              {leftIcon}
            </span>
          )}
          <input
            ref={ref}
            id={fieldId}
            aria-invalid={Boolean(error)}
            className={`h-10 w-full rounded-lg border bg-elevated text-sm text-foreground placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary disabled:cursor-not-allowed disabled:opacity-55 ${
              error ? 'border-danger focus:ring-danger/35 focus:border-danger' : 'border-border'
            } ${leftIcon ? 'pl-9.5' : 'pl-3.5'} ${
              rightIcon ? 'pr-9.5' : 'pr-3.5'
            } ${className}`}
            {...props}
          />
          {rightIcon && (
            <span className="absolute right-3 inline-flex items-center text-muted">
              {rightIcon}
            </span>
          )}
        </div>
      </FieldWrapper>
    );
  }
);
Input.displayName = 'Input';

export interface TextareaProps
  extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  error?: string;
  hint?: string;
  wrapperClassName?: string;
}

export const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(
  (
    { label, error, hint, id, className = '', wrapperClassName = '', rows = 4, ...props },
    ref
  ) => {
    const generatedId = useId();
    const fieldId = id ?? generatedId;

    return (
      <FieldWrapper
        id={fieldId}
        label={label}
        error={error}
        hint={hint}
        className={wrapperClassName}
      >
        <textarea
          ref={ref}
          id={fieldId}
          rows={rows}
          aria-invalid={Boolean(error)}
          className={`w-full rounded-lg border bg-elevated px-3.5 py-2.5 text-sm text-foreground placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary disabled:cursor-not-allowed disabled:opacity-55 ${
            error ? 'border-danger focus:ring-danger/35 focus:border-danger' : 'border-border'
          } ${className}`}
          {...props}
        />
      </FieldWrapper>
    );
  }
);
Textarea.displayName = 'Textarea';

export interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  error?: string;
  hint?: string;
  wrapperClassName?: string;
}

export const Select = React.forwardRef<HTMLSelectElement, SelectProps>(
  (
    { label, error, hint, id, className = '', wrapperClassName = '', children, ...props },
    ref
  ) => {
    const generatedId = useId();
    const fieldId = id ?? generatedId;

    return (
      <FieldWrapper
        id={fieldId}
        label={label}
        error={error}
        hint={hint}
        className={wrapperClassName}
      >
        <div className="relative flex items-center">
          <select
            ref={ref}
            id={fieldId}
            aria-invalid={Boolean(error)}
            className={`h-10 w-full appearance-none rounded-lg border bg-elevated pl-3.5 pr-9 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary disabled:cursor-not-allowed disabled:opacity-55 ${
              error ? 'border-danger focus:ring-danger/35 focus:border-danger' : 'border-border'
            } ${className}`}
            {...props}
          >
            {children}
          </select>
          <ChevronDown
            className="pointer-events-none absolute right-3 h-4 w-4 text-muted"
            aria-hidden="true"
          />
        </div>
      </FieldWrapper>
    );
  }
);
Select.displayName = 'Select';
