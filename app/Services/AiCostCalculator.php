<?php

namespace App\Services;

use Laravel\Ai\Responses\Data\Usage;

class AiCostCalculator
{
    /**
     * USD price per 1M tokens for known models.
     * Format: [input_price, output_price]
     *
     * @var array<string, array{0: float, 1: float}>
     */
    private const MODEL_PRICING = [
        'gpt-5.4-nano' => [0.10, 0.40],
        'gpt-4.1-nano' => [0.10, 0.40],
        'gpt-4o-mini' => [0.15, 0.60],
        'gpt-4o' => [2.50, 10.00],
        'gpt-4.1' => [2.00, 8.00],
        'gpt-4.1-mini' => [0.40, 1.60],
    ];

    private const FALLBACK_PRICING = [0.15, 0.60];

    public function __construct(private readonly float $usdToJpy) {}

    /**
     * Calculate cost from token usage and return a cost summary.
     *
     * @return array{input_tokens: int, output_tokens: int, usd: float, jpy: float, model: string}
     */
    public function calculate(Usage $usage, string $model): array
    {
        [$inputPrice, $outputPrice] = self::MODEL_PRICING[$model] ?? self::FALLBACK_PRICING;

        $usd = ($usage->promptTokens * $inputPrice + $usage->completionTokens * $outputPrice) / 1_000_000;
        $jpy = $usd * $this->usdToJpy;

        return [
            'input_tokens' => $usage->promptTokens,
            'output_tokens' => $usage->completionTokens,
            'usd' => round($usd, 6),
            'jpy' => round($jpy, 4),
            'model' => $model,
        ];
    }
}
