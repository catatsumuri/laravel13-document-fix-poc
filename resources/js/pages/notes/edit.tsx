import { Form, Head, Link } from '@inertiajs/react';
import { diffWordsWithSpace } from 'diff';
import { AlertCircle, Loader2, PanelRight, Sparkles } from 'lucide-react';
import { useRef, useState } from 'react';
import Heading from '@/components/heading';
import InputError from '@/components/input-error';
import { Badge } from '@/components/ui/badge';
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
import { review as reviewRoute } from '@/actions/App/Http/Controllers/NoteController';
import { update as updateIssue } from '@/actions/App/Http/Controllers/NoteReviewIssueController';
import { dashboard } from '@/routes';
import type { BreadcrumbItem } from '@/types';

type Note = {
    id: number;
    title: string;
    content: string | null;
    updated_at: string | null;
};

type ReviewIssue = {
    id: number;
    line: number;
    type: 'typo' | 'grammar';
    original: string;
    suggestion: string;
    explanation: string;
    is_resolved: boolean;
};

type ReviewCost = {
    input_tokens: number;
    output_tokens: number;
    usd: number;
    jpy: number;
    model: string;
};

type SavedReview = {
    overall_review: string;
    corrected_text: string | null;
    issues: ReviewIssue[];
    cost: ReviewCost;
};

// text-sm leading-6 = 24px, py-3 = 12px top padding
const LINE_HEIGHT_PX = 24;
const TEXTAREA_PADDING_TOP_PX = 12;

function getCsrfToken(): string {
    const cookie = document.cookie
        .split('; ')
        .find((row) => row.startsWith('XSRF-TOKEN='));
    return cookie ? decodeURIComponent(cookie.split('=')[1]) : '';
}

export default function NoteEdit({ note, review }: { note: Note; review: SavedReview | null }) {
    const { __ } = useLang();
    const textareaRef = useRef<HTMLTextAreaElement>(null);

    const [isAiReviewOpen, setIsAiReviewOpen] = useState(review !== null);
    const [content, setContent] = useState(note.content ?? '');
    const [contentScrollTop, setContentScrollTop] = useState(0);
    const [activeIssueLine, setActiveIssueLine] = useState<number | null>(null);

    const [isReviewing, setIsReviewing] = useState(false);
    const [reviewOverall, setReviewOverall] = useState<string | null>(review?.overall_review ?? null);
    const [reviewCorrectedText, setReviewCorrectedText] = useState<string | null>(review?.corrected_text ?? null);
    const [reviewIssues, setReviewIssues] = useState<ReviewIssue[] | null>(review?.issues ?? null);
    const [reviewCost, setReviewCost] = useState<ReviewCost | null>(review?.cost ?? null);
    const [reviewError, setReviewError] = useState<string | null>(null);

    const breadcrumbs: BreadcrumbItem[] = [
        { title: __('Dashboard'), href: dashboard().url },
        { title: note.title, href: `/notes/${note.id}/edit` },
    ];

    const lineCount = Math.max(content.split('\n').length, 1);

    function jumpToLine(line: number) {
        const textarea = textareaRef.current;
        if (!textarea) return;

        const lines = content.split('\n');
        const lineStart = lines
            .slice(0, line - 1)
            .reduce((acc, l) => acc + l.length + 1, 0);
        const lineEnd = lineStart + (lines[line - 1]?.length ?? 0);

        textarea.focus();
        textarea.setSelectionRange(lineStart, lineEnd);

        // Scroll to vertically center the target line
        const targetLineTop = TEXTAREA_PADDING_TOP_PX + (line - 1) * LINE_HEIGHT_PX;
        textarea.scrollTop = Math.max(
            0,
            targetLineTop - textarea.clientHeight / 2 + LINE_HEIGHT_PX / 2,
        );

        setActiveIssueLine(line);
    }

    async function toggleResolved(issue: ReviewIssue) {
        const newValue = !issue.is_resolved;

        // Optimistic update
        setReviewIssues((prev) =>
            prev
                ? prev.map((i) => (i.id === issue.id ? { ...i, is_resolved: newValue } : i))
                : prev,
        );

        try {
            const response = await fetch(updateIssue.url({ note, issue }), {
                method: 'PATCH',
                headers: {
                    'Content-Type': 'application/json',
                    'X-XSRF-TOKEN': getCsrfToken(),
                },
                body: JSON.stringify({ is_resolved: newValue }),
            });

            if (!response.ok) {
                throw new Error(String(response.status));
            }
        } catch {
            // Rollback on failure
            setReviewIssues((prev) =>
                prev
                    ? prev.map((i) => (i.id === issue.id ? { ...i, is_resolved: issue.is_resolved } : i))
                    : prev,
            );
        }
    }

    async function runReview() {
        setIsReviewing(true);
        setReviewError(null);
        setReviewOverall(null);
        setReviewCorrectedText(null);
        setReviewIssues(null);
        setReviewCost(null);
        setActiveIssueLine(null);

        try {
            const response = await fetch(reviewRoute.url(note), {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'X-XSRF-TOKEN': getCsrfToken(),
                },
                body: JSON.stringify({ content }),
            });

            if (!response.ok) {
                throw new Error(String(response.status));
            }

            const data = (await response.json()) as {
                overall_review: string;
                corrected_text: string;
                issues: ReviewIssue[];
                cost: ReviewCost;
            };
            setReviewOverall(data.overall_review);
            setReviewCorrectedText(data.corrected_text);
            setReviewIssues(data.issues);
            setReviewCost(data.cost);
        } catch {
            setReviewError(__('Review failed. Please try again.'));
        } finally {
            setIsReviewing(false);
        }
    }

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
                    description={__('Update the markdown content for this note.')}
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
                                    variant={isAiReviewOpen ? 'secondary' : 'outline'}
                                    onClick={() => setIsAiReviewOpen((open) => !open)}
                                >
                                    <Sparkles />
                                    {isAiReviewOpen ? __('Hide AI review') : __('Open AI review')}
                                </Button>
                                <Button variant="outline" asChild>
                                    <Link href={`/notes/${note.id}`}>{__('Preview')}</Link>
                                </Button>
                            </div>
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
                                            <Label htmlFor="title">{__('Title')}</Label>
                                            <Input
                                                id="title"
                                                name="title"
                                                required
                                                defaultValue={note.title}
                                            />
                                            <InputError message={errors.title} />
                                        </div>

                                        <div className="grid gap-2">
                                            <Label htmlFor="content">{__('Content')}</Label>
                                            {isAiReviewOpen ? (
                                                <div className="flex min-h-[24rem] overflow-hidden rounded-md border border-input bg-transparent shadow-xs focus-within:border-ring focus-within:ring-[3px] focus-within:ring-ring/50">
                                                    <div className="hidden w-14 shrink-0 overflow-hidden border-r border-border bg-muted/40 text-right text-xs leading-6 text-muted-foreground sm:block">
                                                        <div
                                                            className="px-3 py-3"
                                                            style={{
                                                                transform: `translateY(-${contentScrollTop}px)`,
                                                            }}
                                                        >
                                                            {Array.from({ length: lineCount }).map(
                                                                (_, index) => (
                                                                    <div
                                                                        key={index}
                                                                        className={cn(
                                                                            index + 1 === activeIssueLine &&
                                                                                'font-bold text-amber-500 dark:text-amber-400',
                                                                        )}
                                                                    >
                                                                        {index + 1}
                                                                    </div>
                                                                ),
                                                            )}
                                                        </div>
                                                    </div>
                                                    <textarea
                                                        ref={textareaRef}
                                                        id="content"
                                                        name="content"
                                                        rows={18}
                                                        value={content}
                                                        onChange={(event) => setContent(event.target.value)}
                                                        onScroll={(event) =>
                                                            setContentScrollTop(event.currentTarget.scrollTop)
                                                        }
                                                        className="min-h-[24rem] w-full resize-y border-0 bg-transparent px-3 py-3 text-sm leading-6 outline-none placeholder:text-muted-foreground"
                                                    />
                                                </div>
                                            ) : (
                                                <textarea
                                                    ref={textareaRef}
                                                    id="content"
                                                    name="content"
                                                    rows={18}
                                                    value={content}
                                                    onChange={(event) => setContent(event.target.value)}
                                                    className="min-h-[24rem] w-full rounded-md border border-input bg-transparent px-3 py-3 text-sm leading-6 shadow-xs outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 aria-invalid:border-destructive aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40"
                                                />
                                            )}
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

                    {isAiReviewOpen ? (
                        <Card className="border-sidebar-border/70 shadow-none">
                            <CardHeader className="gap-3">
                                <div className="flex items-center justify-between gap-2">
                                    <div className="flex items-center gap-2">
                                        <PanelRight className="text-muted-foreground" />
                                        <CardTitle>{__('AI review')}</CardTitle>
                                    </div>
                                    {reviewIssues === null ? (
                                        <Button
                                            type="button"
                                            size="sm"
                                            onClick={runReview}
                                            disabled={isReviewing || !content.trim()}
                                        >
                                            {isReviewing ? (
                                                <>
                                                    <Loader2 className="animate-spin" />
                                                    {__('Reviewing...')}
                                                </>
                                            ) : (
                                                <>
                                                    <Sparkles />
                                                    {__('Run AI review')}
                                                </>
                                            )}
                                        </Button>
                                    ) : null}
                                </div>
                                {reviewIssues !== null ? (
                                    <CardDescription>
                                        {__('{count} issue(s) found', { count: reviewIssues.length })}
                                    </CardDescription>
                                ) : (
                                    <CardDescription>
                                        {__('This panel is reserved for the side-by-side AI review experience.')}
                                    </CardDescription>
                                )}
                            </CardHeader>
                            <CardContent>
                                <ReviewPanel
                                    overall={reviewOverall}
                                    correctedText={reviewCorrectedText}
                                    originalContent={content}
                                    issues={reviewIssues}
                                    cost={reviewCost}
                                    activeIssueLine={activeIssueLine}
                                    isReviewing={isReviewing}
                                    error={reviewError}
                                    onJumpToLine={jumpToLine}
                                    onToggleResolved={toggleResolved}
                                    __={__}
                                />
                            </CardContent>
                        </Card>
                    ) : null}
                </div>
            </div>
        </AppLayout>
    );
}

type ReviewTab = 'issues' | 'diff';

function ReviewPanel({
    overall,
    correctedText,
    originalContent,
    issues,
    cost,
    activeIssueLine,
    isReviewing,
    error,
    onJumpToLine,
    onToggleResolved,
    __,
}: {
    overall: string | null;
    correctedText: string | null;
    originalContent: string;
    issues: ReviewIssue[] | null;
    cost: ReviewCost | null;
    activeIssueLine: number | null;
    isReviewing: boolean;
    error: string | null;
    onJumpToLine: (line: number) => void;
    onToggleResolved: (issue: ReviewIssue) => void;
    __: (key: string, replaces?: Record<string, string | number>) => string;
}) {
    const [activeTab, setActiveTab] = useState<ReviewTab>('issues');

    if (isReviewing) {
        return (
            <div className="flex min-h-[24rem] items-center justify-center">
                <Loader2 className="size-6 animate-spin text-muted-foreground" />
            </div>
        );
    }

    if (error) {
        return (
            <div className="flex min-h-[24rem] items-center justify-center rounded-xl border border-dashed border-destructive/40 bg-destructive/5 p-6 text-center">
                <div className="flex flex-col items-center gap-2">
                    <AlertCircle className="size-5 text-destructive" />
                    <p className="text-sm text-destructive">{error}</p>
                </div>
            </div>
        );
    }

    if (issues === null) {
        return (
            <div className="flex min-h-[24rem] items-center justify-center rounded-xl border border-dashed border-sidebar-border/70 bg-muted/30 p-6 text-center">
                <p className="text-sm text-muted-foreground">{__('Run AI review')}</p>
            </div>
        );
    }

    return (
        <div className="space-y-3">
            {overall ? <OverallReview text={overall} __={__} /> : null}

            {/* Tabs */}
            <div className="flex gap-1 border-b border-border">
                <TabButton active={activeTab === 'issues'} onClick={() => setActiveTab('issues')}>
                    {__('Issues')}
                </TabButton>
                <TabButton active={activeTab === 'diff'} onClick={() => setActiveTab('diff')}>
                    {__('Diff')}
                </TabButton>
            </div>

            {activeTab === 'issues' ? (
                <IssuesTab
                    issues={issues}
                    activeIssueLine={activeIssueLine}
                    onJumpToLine={onJumpToLine}
                    onToggleResolved={onToggleResolved}
                    __={__}
                />
            ) : (
                <DiffTab
                    original={originalContent}
                    corrected={correctedText}
                    __={__}
                />
            )}

            {cost ? <CostFooter cost={cost} __={__} /> : null}
        </div>
    );
}

function TabButton({
    active,
    onClick,
    children,
}: {
    active: boolean;
    onClick: () => void;
    children: React.ReactNode;
}) {
    return (
        <button
            type="button"
            onClick={onClick}
            className={cn(
                '-mb-px border-b-2 px-3 pb-2 text-sm font-medium transition-colors',
                active
                    ? 'border-foreground text-foreground'
                    : 'border-transparent text-muted-foreground hover:text-foreground',
            )}
        >
            {children}
        </button>
    );
}

function IssuesTab({
    issues,
    activeIssueLine,
    onJumpToLine,
    onToggleResolved,
    __,
}: {
    issues: ReviewIssue[];
    activeIssueLine: number | null;
    onJumpToLine: (line: number) => void;
    onToggleResolved: (issue: ReviewIssue) => void;
    __: (key: string, replaces?: Record<string, string | number>) => string;
}) {
    if (issues.length === 0) {
        return (
            <div className="flex min-h-[16rem] items-center justify-center rounded-xl border border-dashed border-sidebar-border/70 bg-muted/30 p-6 text-center">
                <p className="text-sm text-muted-foreground">{__('No issues found.')}</p>
            </div>
        );
    }

    return (
        <div className="space-y-2">
            {issues.map((issue, index) => (
                <div
                    key={index}
                    className={cn(
                        'rounded-lg border text-sm transition-colors',
                        issue.is_resolved
                            ? 'border-sidebar-border/40 bg-muted/20 opacity-60'
                            : activeIssueLine === issue.line
                              ? 'border-amber-400/60 bg-amber-50/60 dark:border-amber-500/40 dark:bg-amber-950/20'
                              : 'border-sidebar-border/70 bg-card',
                    )}
                >
                    <button
                        type="button"
                        onClick={() => onJumpToLine(issue.line)}
                        className="w-full cursor-pointer p-4 text-left"
                    >
                        <div className="mb-2 flex items-center gap-2">
                            <Badge
                                variant="outline"
                                className={cn(
                                    'text-xs',
                                    !issue.is_resolved &&
                                        activeIssueLine === issue.line &&
                                        'border-amber-400/60 text-amber-600 dark:text-amber-400',
                                )}
                            >
                                {__('Line {line}', { line: issue.line })}
                            </Badge>
                            <Badge
                                variant={issue.type === 'typo' ? 'destructive' : 'secondary'}
                                className="text-xs"
                            >
                                {__(issue.type)}
                            </Badge>
                            {issue.is_resolved ? (
                                <Badge variant="outline" className="ml-auto text-xs text-muted-foreground">
                                    {__('Resolved')}
                                </Badge>
                            ) : null}
                        </div>
                        <div className={cn('mb-1 flex items-baseline gap-2', issue.is_resolved && 'line-through')}>
                            <span className="text-muted-foreground">{issue.original}</span>
                            <span className="font-medium text-foreground">→ {issue.suggestion}</span>
                        </div>
                        <p className="leading-5 text-muted-foreground">{issue.explanation}</p>
                    </button>
                    <div className="border-t border-inherit px-4 py-2">
                        <button
                            type="button"
                            onClick={() => onToggleResolved(issue)}
                            className="text-xs text-muted-foreground hover:text-foreground"
                        >
                            {issue.is_resolved ? __('Mark unresolved') : __('Mark resolved')}
                        </button>
                    </div>
                </div>
            ))}
        </div>
    );
}

function DiffTab({
    original,
    corrected,
    __,
}: {
    original: string;
    corrected: string | null;
    __: (key: string) => string;
}) {
    if (!corrected) {
        return (
            <div className="flex min-h-[16rem] items-center justify-center rounded-xl border border-dashed border-sidebar-border/70 bg-muted/30 p-6 text-center">
                <p className="text-sm text-muted-foreground">{__('No diff available.')}</p>
            </div>
        );
    }

    const changes = diffWordsWithSpace(original, corrected);
    const hasChanges = changes.some((c) => c.added || c.removed);

    if (!hasChanges) {
        return (
            <div className="flex min-h-[16rem] items-center justify-center rounded-xl border border-dashed border-sidebar-border/70 bg-muted/30 p-6 text-center">
                <p className="text-sm text-muted-foreground">{__('No changes detected.')}</p>
            </div>
        );
    }

    return (
        <div className="rounded-lg border border-sidebar-border/70 bg-card p-4">
            <pre className="whitespace-pre-wrap font-mono text-xs leading-6 text-foreground">
                {changes.map((change, i) => {
                    if (change.removed) {
                        return (
                            <span
                                key={i}
                                className="rounded bg-red-100 text-red-700 line-through dark:bg-red-950/60 dark:text-red-400"
                            >
                                {change.value}
                            </span>
                        );
                    }
                    if (change.added) {
                        return (
                            <span
                                key={i}
                                className="rounded bg-green-100 text-green-700 dark:bg-green-950/60 dark:text-green-400"
                            >
                                {change.value}
                            </span>
                        );
                    }
                    return <span key={i}>{change.value}</span>;
                })}
            </pre>
        </div>
    );
}

function OverallReview({
    text,
    __,
}: {
    text: string;
    __: (key: string) => string;
}) {
    return (
        <div className="rounded-lg border border-sidebar-border/70 bg-muted/30 p-4 text-sm">
            <p className="mb-2 font-medium text-foreground">{__('Overall review')}</p>
            <p className="leading-6 text-muted-foreground">{text}</p>
        </div>
    );
}

function CostFooter({
    cost,
    __,
}: {
    cost: ReviewCost;
    __: (key: string, replaces?: Record<string, string | number>) => string;
}) {
    return (
        <p className="pt-1 text-xs text-muted-foreground/70">
            {__('Cost: ¥{jpy} / ${usd} ({input}in + {output}out tokens)', {
                jpy: cost.jpy.toFixed(4),
                usd: cost.usd.toFixed(6),
                input: cost.input_tokens.toLocaleString(),
                output: cost.output_tokens.toLocaleString(),
            })}{' '}
            <span className="opacity-60">({cost.model})</span>
        </p>
    );
}
