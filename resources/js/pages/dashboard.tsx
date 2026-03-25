import { Head, Link } from '@inertiajs/react';
import { FilePenLine, Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';
import { useLang } from '@/hooks/useLang';
import AppLayout from '@/layouts/app-layout';
import { dashboard } from '@/routes';
import type { BreadcrumbItem } from '@/types';

type Note = {
    id: number;
    title: string;
    content: string | null;
    updated_at: string | null;
};

export default function Dashboard({ notes }: { notes: Note[] }) {
    const { __ } = useLang();
    const breadcrumbs: BreadcrumbItem[] = [
        {
            title: __('Dashboard'),
            href: dashboard().url,
        },
    ];

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title={__('Dashboard')} />
            <div className="mx-auto flex h-full w-full max-w-5xl flex-1 flex-col gap-6 p-4 md:p-6">
                <Card className="border-sidebar-border/70 shadow-none">
                    <CardHeader className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                        <div className="space-y-1">
                            <CardTitle>{__('Markdown records')}</CardTitle>
                            <CardDescription>
                                {__(
                                    'Titles are listed here. Create a new record on a separate page and write the content there.',
                                )}
                            </CardDescription>
                        </div>
                        <Button asChild>
                            <Link href="/notes/create">
                                <Plus />
                                {__('New note')}
                            </Link>
                        </Button>
                    </CardHeader>
                    <CardContent>
                        {notes.length > 0 ? (
                            <div className="grid gap-3">
                                {notes.map((note) => (
                                    <Link
                                        key={note.id}
                                        href={`/notes/${note.id}`}
                                        className="group flex items-center justify-between rounded-lg border border-sidebar-border/70 px-4 py-3 transition-colors hover:bg-accent/40"
                                    >
                                        <div className="min-w-0">
                                            <p className="truncate font-medium">
                                                {note.title}
                                            </p>
                                            <p className="truncate text-sm text-muted-foreground">
                                                {note.content?.replace(
                                                    /\s+/g,
                                                    ' ',
                                                ) || __('No content yet')}
                                            </p>
                                        </div>
                                        <FilePenLine className="size-4 text-muted-foreground transition-transform group-hover:translate-x-0.5" />
                                    </Link>
                                ))}
                            </div>
                        ) : (
                            <div className="rounded-lg border border-dashed border-sidebar-border/70 px-6 py-12 text-center">
                                <p className="font-medium">
                                    {__('No markdown records yet')}
                                </p>
                                <p className="mt-2 text-sm text-muted-foreground">
                                    {__(
                                        'Create your first note from the button above.',
                                    )}
                                </p>
                            </div>
                        )}
                    </CardContent>
                </Card>
            </div>
        </AppLayout>
    );
}
