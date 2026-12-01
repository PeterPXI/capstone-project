import { InertiaLinkProps, Link } from '@inertiajs/react';
import { ReactNode } from 'react';

export default function ResponsiveNavLink({
    active = false,
    className = '',
    icon,
    children,
    ...props
}: InertiaLinkProps & { active?: boolean; icon?: ReactNode }) {
    return (
        <Link
            {...props}
            className={`flex w-full items-center gap-3 border-l-4 min-h-[48px] py-2 pe-4 ps-3 ${
                active
                    ? 'border-[#6330d4] bg-[#f2edfb] text-[#6330d4] focus:border-[#5424c3] focus:bg-[#e9e0f7] focus:text-[#5424c3]'
                    : 'border-transparent text-[#5d586b] hover:border-[#d7c9ef] hover:bg-[#faf9fc] hover:text-[#211b34] focus:border-[#d7c9ef] focus:bg-[#faf9fc] focus:text-[#211b34]'
            } text-base font-medium transition duration-150 ease-in-out focus:outline-none ${className}`}
        >
            {icon && <span className="shrink-0 text-current">{icon}</span>}
            {children}
        </Link>
    );
}
