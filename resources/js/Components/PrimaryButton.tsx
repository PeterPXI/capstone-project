import { ButtonHTMLAttributes } from 'react';

export type ButtonSize = 'sm' | 'md' | 'lg';

export interface PrimaryButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
    size?: ButtonSize;
    loading?: boolean;
}

const sizeClasses: Record<ButtonSize, string> = {
    sm: 'px-4 py-2 text-xs',
    md: 'px-5 py-2.5 text-sm',
    lg: 'px-6 py-3 text-sm',
};

export default function PrimaryButton({
    className = '',
    disabled,
    size = 'md',
    loading = false,
    children,
    ...props
}: PrimaryButtonProps) {
    const isDisabled = disabled || loading;

    return (
        <button
            {...props}
            className={
                `inline-flex items-center justify-center rounded-full border border-transparent bg-[#6330d4] font-semibold text-white transition duration-150 ease-in-out hover:bg-[#5424c3] focus:outline-none focus:ring-2 focus:ring-[#6330d4]/40 focus:ring-offset-2 active:bg-[#4d1fb8] ${sizeClasses[size]} ${
                    isDisabled ? 'cursor-not-allowed opacity-50' : ''
                } ` + className
            }
            disabled={isDisabled}
        >
            {loading && (
                <svg
                    className="-ms-1 me-2 h-4 w-4 animate-spin text-white"
                    xmlns="http://www.w3.org/2000/svg"
                    fill="none"
                    viewBox="0 0 24 24"
                    aria-hidden="true"
                >
                    <circle
                        className="opacity-25"
                        cx="12"
                        cy="12"
                        r="10"
                        stroke="currentColor"
                        strokeWidth="4"
                    />
                    <path
                        className="opacity-75"
                        fill="currentColor"
                        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                    />
                </svg>
            )}
            {children}
        </button>
    );
}
