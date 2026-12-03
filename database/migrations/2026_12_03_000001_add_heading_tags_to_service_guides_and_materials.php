<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        $guideColumns = [
            'title_heading_tag' => ['after' => 'title', 'default' => 'h1'],
            'process_heading_tag' => ['after' => 'process_heading', 'default' => 'h2'],
            'work_heading_tag' => ['after' => 'work_heading', 'default' => 'h2'],
            'materials_heading_tag' => ['after' => 'materials_heading', 'default' => 'h2'],
            'additional_heading_tag' => ['after' => 'additional_heading', 'default' => 'h2'],
            'advantages_heading_tag' => ['after' => 'advantages_heading', 'default' => 'h2'],
            'faq_heading_tag' => ['after' => 'faq_heading', 'default' => 'h2'],
            'cta_heading_tag' => ['after' => 'cta_heading', 'default' => 'h2'],
        ];

        foreach ($guideColumns as $column => $meta) {
            if (Schema::hasColumn('service_guides', $column)) {
                continue;
            }

            Schema::table('service_guides', function (Blueprint $table) use ($column, $meta) {
                $table->string($column, 10)->nullable()->default($meta['default'])->after($meta['after']);
            });
        }

        $materialColumns = [
            'why_choose_heading_tag' => ['after' => 'why_choose_heading', 'default' => 'h2'],
            'cta_heading_tag' => ['after' => 'cta_heading', 'default' => 'h2'],
        ];

        foreach ($materialColumns as $column => $meta) {
            if (Schema::hasColumn('materials', $column)) {
                continue;
            }

            Schema::table('materials', function (Blueprint $table) use ($column, $meta) {
                $table->string($column, 10)->nullable()->default($meta['default'])->after($meta['after']);
            });
        }
    }

    public function down(): void
    {
        $guideColumns = [
            'title_heading_tag',
            'process_heading_tag',
            'work_heading_tag',
            'materials_heading_tag',
            'additional_heading_tag',
            'advantages_heading_tag',
            'faq_heading_tag',
            'cta_heading_tag',
        ];
        $existingGuide = array_values(array_filter(
            $guideColumns,
            fn (string $column) => Schema::hasColumn('service_guides', $column)
        ));
        if ($existingGuide !== []) {
            Schema::table('service_guides', function (Blueprint $table) use ($existingGuide) {
                $table->dropColumn($existingGuide);
            });
        }

        $materialColumns = ['why_choose_heading_tag', 'cta_heading_tag'];
        $existingMaterial = array_values(array_filter(
            $materialColumns,
            fn (string $column) => Schema::hasColumn('materials', $column)
        ));
        if ($existingMaterial !== []) {
            Schema::table('materials', function (Blueprint $table) use ($existingMaterial) {
                $table->dropColumn($existingMaterial);
            });
        }
    }
};
