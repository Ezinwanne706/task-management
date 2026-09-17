import React from 'react';
import { Loader2, LucideIcon } from 'lucide-react';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline' | 'danger';
  size?: 'sm' | 'md' | 'lg';
  isLoading?: boolean;
  loadingText?: string;
  icon?: LucideIcon;
  iconPosition?: 'left' | 'right';
  children: React.ReactNode;
  fullWidth?: boolean;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      variant = 'primary',
      size = 'md',
      isLoading = false,
      loadingText,
      icon: Icon,
      iconPosition = 'right',
      children,
      disabled,
      fullWidth = false,
      className = '',
      ...props
    },
    ref
  ) => {
    const baseStyles = 'font-bold rounded-2xl flex items-center justify-center gap-2 transition-all active:scale-95 disabled:opacity-60';

    const variants = {
      primary: 'bg-black text-white hover:bg-gray-800 disabled:bg-gray-400',
      secondary: 'bg-gray-100 text-gray-900 hover:bg-gray-200 disabled:bg-gray-200',
      outline: 'border border-gray-200 text-gray-600 hover:bg-gray-50 disabled:bg-gray-100',
      danger: 'bg-red-600 text-white hover:bg-red-700 disabled:bg-red-400',
    };

    const sizes = {
      sm: 'px-4 py-2 text-sm',
      md: 'px-8 py-3 text-base',
      lg: 'px-10 py-4 text-lg',
    };

    const widthClass = fullWidth ? 'w-full' : '';
    const combinedClassName = `${baseStyles} ${variants[variant]} ${sizes[size]} ${widthClass} ${className}`;

    return (
      <button
        ref={ref}
        disabled={disabled || isLoading}
        className={combinedClassName}
        {...props}
      >
        {isLoading ? (
          <>
            <Loader2 className="animate-spin h-4 w-4" />
            <span>{loadingText || 'Loading...'}</span>
          </>
        ) : (
          <>
            {Icon && iconPosition === 'left' && <Icon size={16} strokeWidth={2} />}
            <span>{children}</span>
            {Icon && iconPosition === 'right' && <Icon size={16} strokeWidth={3} />}
          </>
        )}
      </button>
    );
  }
);

Button.displayName = 'Button';

export default Button;