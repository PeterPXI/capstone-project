import { InputHTMLAttributes } from 'react';

export default function Checkbox({
    className = '',
    ...props
}: InputHTMLAttributes<HTMLInputElement>) {
    return (
        <input
            {...props}
            type="checkbox"
            className={
                'rounded border-[#e5e1eb] text-[#6330d4] shadow-sm focus:ring-[#6330d4] ' +
                className
            }
        />
    );
}
