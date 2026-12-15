import { InertiaLinkProps, Link } from '@inertiajs/react';
import { ReactNode } from 'react';

export default function NavLink({
    active = false,
    className = '',
    icon,
    children,
    ...props
}: InertiaLinkProps & { active: boolean; icon?: ReactNode }) {
    return (
        <Link
            {...props}
            className={
                'inline-flex items-center gap-2 border-b-2 px-1 pt-1 text-sm font-medium leading-5 transition duration-150 ease-in-out focus:outline-none ' +
                (active
                    ? 'border-[#6330d4] text-[#211b34] focus:border-[#5424c3]'
                    : 'border-transparent text-[#777286] hover:border-[#d7c9ef] hover:text-[#211b34] focus:border-[#d7c9ef] focus:text-[#211b34]') +
                ' ' + className
            }
        >
            {icon && <span className="shrink-0">{icon}</span>}
            {children}
        </Link>
    );
}
