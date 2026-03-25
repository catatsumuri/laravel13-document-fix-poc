import type { Auth } from '@/types/auth';

type SharedData = {
    name: string;
    auth: Auth;
    sidebarOpen: boolean;
    lang?: Record<string, string>;
    [key: string]: unknown;
};

declare module '@inertiajs/core' {
    export interface InertiaConfig {
        sharedPageProps: SharedData;
    }
}
