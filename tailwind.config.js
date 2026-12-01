import defaultTheme from 'tailwindcss/defaultTheme';
import forms from '@tailwindcss/forms';

/** @type {import('tailwindcss').Config} */
export default {
    content: [
        './vendor/laravel/framework/src/Illuminate/Pagination/resources/views/*.blade.php',
        './storage/framework/views/*.php',
        './resources/views/**/*.blade.php',
        './resources/js/**/*.tsx',
    ],

    theme: {
        extend: {
            fontFamily: {
                sans: ['Figtree', ...defaultTheme.fontFamily.sans],
            },
            colors: {
                brand: {
                    50: '#f8f7fb',
                    100: '#f2edfb',
                    200: '#e4d9f7',
                    300: '#d7c9ef',
                    400: '#b69aef',
                    500: '#6330d4',
                    600: '#5424c3',
                    700: '#4c20aa',
                    800: '#3a1882',
                    900: '#211b34',
                    950: '#1b1930',
                },
                surface: '#fcfbfe',
            },
        },
    },

    plugins: [forms],
};
