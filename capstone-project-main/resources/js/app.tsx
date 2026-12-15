import '../css/app.css';
import './bootstrap';

import { createInertiaApp } from '@inertiajs/react';
import { resolvePageComponent } from 'laravel-vite-plugin/inertia-helpers';
import { createRoot } from 'react-dom/client';
import { createElement, useEffect, type ReactNode } from 'react';
import LanguageGate from '@/Components/LanguageGate';
import { hasLocaleChanged, initializeLocale, rememberLocale } from '@/lib/i18n';

type PageLayout = (page: ReactNode) => ReactNode;

const appName = import.meta.env.VITE_APP_NAME || 'DealExit';

function ReloadLocale() {
    useEffect(() => { window.location.reload(); }, []);
    return null;
}

window.addEventListener('pageshow', (event) => {
    if (event.persisted && hasLocaleChanged()) window.location.reload();
});

createInertiaApp({
    title: (title) => `${title} - ${appName}`,
    resolve: (name) =>
        resolvePageComponent(
            `./Pages/${name}.tsx`,
            import.meta.glob('./Pages/**/*.tsx'),
        ),
    setup({ el, App, props }) {
        const activeLocale = props.initialPage.props.locale === 'ar' ? 'ar' : 'en';
        initializeLocale(activeLocale);
        rememberLocale(activeLocale);
        const root = createRoot(el);

        root.render(
            <App {...props}>
                {({ Component, props: pageProps, key }) => {
                    // History may contain a page saved before the last language change.
                    if (pageProps.locale !== activeLocale) return <ReloadLocale />;
                    const page = <Component key={key} {...pageProps} />;
                    let content: ReactNode = page;

                    if (typeof Component.layout === 'function') {
                        content = (Component.layout as PageLayout)(page);
                    } else if (Array.isArray(Component.layout)) {
                        content = [...Component.layout].reverse().reduce<ReactNode>(
                            (children, Layout) => createElement(Layout, { ...pageProps, children }),
                            page,
                        );
                    }

                    return <LanguageGate chosen={pageProps.localeChosen === true}>{content}</LanguageGate>;
                }}
            </App>,
        );
    },
    progress: {
        color: '#6330d4',
    },
});
