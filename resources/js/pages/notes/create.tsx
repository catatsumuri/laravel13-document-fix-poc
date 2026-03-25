import { Form, Head } from '@inertiajs/react';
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

export default function NoteCreate() {
    const { __ } = useLang();
    const breadcrumbs: BreadcrumbItem[] = [
        {
            title: __('Dashboard'),
            href: dashboard().url,
        },
        {
            title: __('New note'),
            href: '/notes/create',
        },
    ];

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title={__('New note')} />

            <div className="mx-auto flex w-full max-w-4xl flex-1 flex-col gap-6 p-4 md:p-6">
                <Heading
                    title={__('Create a new markdown note')}
                    description={__(
                        'Set the title and write the markdown content on this page.',
                    )}
                />

                <Card className="border-sidebar-border/70 shadow-none">
                    <CardHeader>
                        <CardTitle>{__('Note editor')}</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <Form
                            action="/notes"
                            method="post"
                            className="space-y-6"
                        >
                            {({ processing, errors }) => (
                                <>
                                    <div className="grid gap-2">
                                        <Label htmlFor="title">
                                            {__('Title')}
                                        </Label>
                                        <Input
                                            id="title"
                                            name="title"
                                            required
                                            placeholder={__('Meeting notes')}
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
                                            className="min-h-[24rem] w-full rounded-md border border-input bg-transparent px-3 py-3 text-sm leading-6 shadow-xs outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 aria-invalid:border-destructive aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40"
                                            placeholder={
                                                '# ' + __('Markdown note')
                                            }
                                        />
                                        <InputError message={errors.content} />
                                    </div>

                                    <div className="flex justify-end">
                                        <Button disabled={processing}>
                                            {__('Save note')}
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
