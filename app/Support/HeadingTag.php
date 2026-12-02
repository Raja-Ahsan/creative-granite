<?php

namespace App\Support;

final class HeadingTag
{
    public const DEFAULT = 'h2';

    public const EYEBROW_DEFAULT = 'span';

    public const OPTIONS = [
        'h1' => 'H1',
        'h2' => 'H2',
        'h3' => 'H3',
        'h4' => 'H4',
        'h5' => 'H5',
        'h6' => 'H6',
        'span' => 'Span',
    ];

    public static function rule(): array
    {
        return ['nullable', 'string', 'in:h1,h2,h3,h4,h5,h6,span'];
    }

    public static function normalize(?string $tag, string $default = self::DEFAULT): string
    {
        $tag = strtolower(trim((string) $tag));

        return array_key_exists($tag, self::OPTIONS) ? $tag : $default;
    }
}
