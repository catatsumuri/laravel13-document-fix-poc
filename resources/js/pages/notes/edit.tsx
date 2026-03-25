import { Form, Head, Link } from '@inertiajs/react';
import Heading from '@/components/heading';
import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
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

export default function NoteEdit({ note }: { note: Note }) {
    const { __ } = useLang();
    const breadcrumbs: BreadcrumbItem[] = [
        {
            title: __('Dashboard'),
            href: dashboard().url,
        },
        {
            title: note.title,
            href: `/notes/${note.id}/edit`,
        },
    ];

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title={note.title} />

            <div className="mx-auto flex w-full max-w-4xl flex-1 flex-col gap-6 p-4 md:p-6">
                <Heading
                    title={note.title}
                    description={__(
                        'Update the markdown content for this note.',
                    )}
                />

                <Card className="border-sidebar-border/70 shadow-none">
                    <CardHeader className="flex flex-row items-center justify-between gap-4">
                        <CardTitle>{__('Note editor')}</CardTitle>
                        <Button variant="outline" asChild>
                            <Link href={`/notes/${note.id}`}>
                                {__('Preview')}
                            </Link>
                        </Button>
                    </CardHeader>
                    <CardContent>
                        <Form
                            action={`/notes/${note.id}`}
                            method="put"
                            className="space-y-6"
                        >
                            {({ processing, errors, recentlySuccessful }) => (
                                <>
                                    <div className="grid gap-2">
                                        <Label htmlFor="title">
                                            {__('Title')}
                                        </Label>
                                        <Input
                                            id="title"
                                            name="title"
                                            required
                                            defaultValue={note.title}
                                        />
                                        <InputError message={errors.title} />
                                    </div>

                                    <div className="grid gap-2">
                                        <Label htmlFor="content">
                                            {__('Content')}
                                        </Label>
                                        <textarea
                                            id="content"
                                            name="content"
                                            rows={18}
                                            defaultValue={note.content ?? ''}
                                            className="min-h-[24rem] w-full rounded-md border border-input bg-transparent px-3 py-3 text-sm leading-6 shadow-xs outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 aria-invalid:border-destructive aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40"
                                        />
                                        <InputError message={errors.content} />
                                    </div>

                                    <div className="flex items-center justify-end gap-3">
                                        {recentlySuccessful ? (
                                            <p className="text-sm text-muted-foreground">
                                                {__('Saved')}
                                            </p>
                                        ) : null}
                                        <Button disabled={processing}>
                                            {__('Save changes')}
                                        </Button>
                                    </div>
                                </>
                            )}
                        </Form>
                    </CardContent>
                </Card>
            </div>
        </AppLayout>
    );
}
