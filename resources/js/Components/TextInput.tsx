import {
    forwardRef,
    InputHTMLAttributes,
    useEffect,
    useImperativeHandle,
    useRef,
} from 'react';

export default forwardRef(function TextInput(
    {
        type = 'text',
        className = '',
        isFocused = false,
        hasError = false,
        ...props
    }: InputHTMLAttributes<HTMLInputElement> & { isFocused?: boolean; hasError?: boolean },
    ref,
) {
    const localRef = useRef<HTMLInputElement>(null);

    useImperativeHandle(ref, () => ({
        focus: () => localRef.current?.focus(),
    }));

    useEffect(() => {
        if (isFocused) {
            localRef.current?.focus();
        }
    }, [isFocused]);

    return (
        <input
            {...props}
            type={type}
            className={
                `rounded-xl border-[#e5e1eb] shadow-sm transition duration-150 ease-in-out ${
                    hasError
                        ? 'border-red-500 focus:border-red-500 focus:ring-red-500'
                        : 'focus:border-[#6330d4] focus:ring-[#6330d4]'
                } ` + className
            }
            ref={localRef}
        />
    );
});
