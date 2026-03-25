import { Head, Link } from '@inertiajs/react';
import Heading from '@/components/heading';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useLang } from '@/hooks/useLang';
import AppLayout from '@/layouts/app-layout';
import { dashboard } from '@/routes';
import type { BreadcrumbItem } from '@/types';

type Note = {
    id: number;
    title: string;
    content: string | null;
    content_html: string;
    updated_at: string | null;
};

export default function NoteShow({ note }: { note: Note }) {
    const { __ } = useLang();
    const breadcrumbs: BreadcrumbItem[] = [
        {
            title: __('Dashboard'),
            href: dashboard().url,
        },
        {
            title: note.title,
            href: `/notes/${note.id}`,
        },
    ];

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title={note.title} />

            <div className="mx-auto flex w-full max-w-4xl flex-1 flex-col gap-6 p-4 md:p-6">
                <Heading
                    title={note.title}
                    description={__('Rendered markdown preview for this note.')}
                />

                <Card className="border-sidebar-border/70 shadow-none">
                    <CardHeader className="flex flex-row items-center justify-between gap-4">
                        <CardTitle>{__('Preview')}</CardTitle>
                        <Button asChild>
                            <Link href={`/notes/${note.id}/edit`}>
                                {__('Edit note')}
                            </Link>
                        </Button>
                    </CardHeader>
                    <CardContent>
                        {note.content_html ? (
                            <article
                                className="markdown-rendered"
                                dangerouslySetInnerHTML={{
                                    __html: note.content_html,
                                }}
                            />
                        ) : (
                            <div className="rounded-lg border border-dashed border-sidebar-border/70 px-6 py-12 text-center">
                                <p className="font-medium">
                                    {__('No content yet')}
                                </p>
                                <p className="mt-2 text-sm text-muted-foreground">
                                    {__(
                                        'Open the editor and write markdown content.',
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
