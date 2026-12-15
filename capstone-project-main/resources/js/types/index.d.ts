export interface User {
    id: number;
    name: string;
    email: string;
    email_verified_at?: string;
    is_buyer: boolean;
    is_seller: boolean;
    is_admin: boolean;
}

export interface MarketplaceNotification {
    id: string;
    activity: string;
    title: string;
    body: string;
    url: string;
    createdAt: string;
}

export type PageProps<
    T extends Record<string, unknown> = Record<string, unknown>,
> = T & {
    locale: 'en' | 'ar';
    localeChosen: boolean;
    auth: {
        user: User;
    };
    flash?: {
        success?: string | null;
        error?: string | null;
    };
    notifications: {
        unreadCount: number;
        items: MarketplaceNotification[];
    };
};
