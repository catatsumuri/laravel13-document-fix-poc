<?php

namespace App\Ai\Agents;

use Illuminate\Contracts\JsonSchema\JsonSchema;
use Laravel\Ai\Attributes\UseCheapestModel;
use Laravel\Ai\Contracts\Agent;
use Laravel\Ai\Contracts\HasStructuredOutput;
use Laravel\Ai\Promptable;
use Stringable;

#[UseCheapestModel]
class NoteReviewer implements Agent, HasStructuredOutput
{
    use Promptable;

    /**
     * Get the instructions that the agent should follow.
     */
    public function instructions(): Stringable|string
    {
        return <<<'INSTRUCTIONS'
        あなたは丁寧な校閲者です。与えられたテキストをレビューし、以下の3つの項目で回答してください。

        1. overall_review: テキストの品質・明瞭さ・文体についての簡潔な総合評価。
           良い点と改善が望ましい点の両方に言及してください。2〜4文程度。
        2. corrected_text: issues で指摘した誤りをすべて修正した後のテキスト全文。
           修正箇所以外は元のテキストをそのまま保持してください。誤りがなければ元のテキストをそのまま返してください。
        3. issues: 具体的な誤字・脱字・文法的誤りのリスト。

        issues のルール:
        - 明確な誤りのみを報告してください。文体の書き換えや主観的な意見は含めないでください。
        - 各指摘には、元の文言・修正案・誤りの簡潔な説明を含めてください。
        - 誤りがなければ issues は空の配列を返してください。
        - 日本語・英語どちらのコンテンツにも対応してください。
        - 行番号は1始まりです。
        - type フィールドは必ず以下の2値のいずれかを使用してください:
          - "typo"   : 誤字・脱字・スペルミスなど、表記上の単純な誤り
          - "grammar": 助詞・活用・語順・句読点など、文法・構文上の誤り
        INSTRUCTIONS;
    }

    /**
     * Get the agent's structured output schema definition.
     */
    public function schema(JsonSchema $schema): array
    {
        return [
            'overall_review' => $schema->string()->required(),
            'corrected_text' => $schema->string()->required(),
            'issues' => $schema->array()->items(
                $schema->object([
                    'line' => $schema->integer()->min(1)->required(),
                    'type' => $schema->string()->enum(['typo', 'grammar'])->required(),
                    'original' => $schema->string()->required(),
                    'suggestion' => $schema->string()->required(),
                    'explanation' => $schema->string()->required(),
                ])
            )->required(),
        ];
    }
}
