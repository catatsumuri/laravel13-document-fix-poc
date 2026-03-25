import { Form, Head, Link } from '@inertiajs/react';
import { PanelRight, Sparkles } from 'lucide-react';
import { useState } from 'react';
import Heading from '@/components/heading';
import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useLang } from '@/hooks/useLang';
import AppLayout from '@/layouts/app-layout';
import { cn } from '@/lib/utils';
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
    const [isAiReviewOpen, setIsAiReviewOpen] = useState(false);
    const [content, setContent] = useState(note.content ?? '');
    const [contentScrollTop, setContentScrollTop] = useState(0);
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
    const lineCount = Math.max(content.split('\n').length, 1);

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title={note.title} />

            <div
                className={cn(
                    'mx-auto flex w-full flex-1 flex-col gap-6 p-4 md:p-6',
                    isAiReviewOpen ? 'max-w-7xl' : 'max-w-4xl',
                )}
            >
                <Heading
                    title={note.title}
                    description={__(
                        'Update the markdown content for this note.',
                    )}
                />

                <div
                    className={cn(
                        'grid gap-6',
                        isAiReviewOpen && 'xl:grid-cols-[minmax(0,1.35fr)_minmax(24rem,1fr)]',
                    )}
                >
                    <Card className="border-sidebar-border/70 shadow-none">
                        <CardHeader className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                            <CardTitle>{__('Note editor')}</CardTitle>
                            <div className="flex flex-wrap items-center justify-end gap-3">
                                <Button
                                    type="button"
                                    variant={
                                        isAiReviewOpen ? 'secondary' : 'outline'
                                    }
                                    onClick={() =>
                                        setIsAiReviewOpen((open) => !open)
                                    }
                                >
                                    <Sparkles />
                                    {isAiReviewOpen
                                        ? __('Hide AI review')
                                        : __('Open AI review')}
                                </Button>
                                <Button variant="outline" asChild>
                                    <Link href={`/notes/${note.id}`}>
                                        {__('Preview')}
                                    </Link>
                                </Button>
                            </div>
                        </CardHeader>
                        <CardContent>
                            <Form
                                action={`/notes/${note.id}`}
                                method="put"
                                className="space-y-6"
                            >
                                {({
                                    processing,
                                    errors,
                                    recentlySuccessful,
                                }) => (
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
                                            <InputError
                                                message={errors.title}
                                            />
                                        </div>

                                        <div className="grid gap-2">
                                            <Label htmlFor="content">
                                                {__('Content')}
                                            </Label>
                                            {isAiReviewOpen ? (
                                                <div className="flex min-h-[24rem] overflow-hidden rounded-md border border-input bg-transparent shadow-xs focus-within:border-ring focus-within:ring-[3px] focus-within:ring-ring/50">
                                                    <div className="hidden w-14 shrink-0 overflow-hidden border-r border-border bg-muted/40 text-right text-xs leading-6 text-muted-foreground sm:block">
                                                        <div
                                                            className="px-3 py-3"
                                                            style={{
                                                                transform: `translateY(-${contentScrollTop}px)`,
                                                            }}
                                                        >
                                                            {Array.from({
                                                                length: lineCount,
                                                            }).map(
                                                                (_, index) => (
                                                                    <div
                                                                        key={
                                                                            index
                                                                        }
                                                                    >
                                                                        {index +
                                                                            1}
                                                                    </div>
                                                                ),
                                                            )}
                                                        </div>
                                                    </div>
                                                    <textarea
                                                        id="content"
                                                        name="content"
                                                        rows={18}
                                                        value={content}
                                                        onChange={(event) =>
                                                            setContent(
                                                                event.target
                                                                    .value,
                                                            )
                                                        }
                                                        onScroll={(event) =>
                                                            setContentScrollTop(
                                                                event.currentTarget
                                                                    .scrollTop,
                                                            )
                                                        }
                                                        className="min-h-[24rem] w-full resize-y border-0 bg-transparent px-3 py-3 text-sm leading-6 outline-none placeholder:text-muted-foreground"
                                                    />
                                                </div>
                                            ) : (
                                                <textarea
                                                    id="content"
                                                    name="content"
                                                    rows={18}
                                                    value={content}
                                                    onChange={(event) =>
                                                        setContent(
                                                            event.target.value,
                                                        )
                                                    }
                                                    className="min-h-[24rem] w-full rounded-md border border-input bg-transparent px-3 py-3 text-sm leading-6 shadow-xs outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 aria-invalid:border-destructive aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40"
                                                />
                                            )}
                                            <InputError
                                                message={errors.content}
                                            />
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

                    {isAiReviewOpen ? (
                        <Card className="border-sidebar-border/70 shadow-none">
                            <CardHeader className="gap-3">
                                <div className="flex items-center gap-2">
                                    <PanelRight className="text-muted-foreground" />
                                    <CardTitle>{__('AI review')}</CardTitle>
                                </div>
                                <CardDescription>
                                    {__(
                                        'This panel is reserved for the side-by-side AI review experience.',
                                    )}
                                </CardDescription>
                            </CardHeader>
                            <CardContent>
                                <div className="flex min-h-[24rem] items-center justify-center rounded-xl border border-dashed border-sidebar-border/70 bg-muted/30 p-6 text-center">
                                    <div className="max-w-sm space-y-2">
                                        <p className="font-medium">
                                            {__('AI review panel')}
                                        </p>
                                        <p className="text-sm leading-6 text-muted-foreground">
                                            {__(
                                                'The layout is now ready. The review result UI can be added here next.',
                                            )}
                                        </p>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    ) : null}
                </div>
            </div>
        </AppLayout>
    );
}
