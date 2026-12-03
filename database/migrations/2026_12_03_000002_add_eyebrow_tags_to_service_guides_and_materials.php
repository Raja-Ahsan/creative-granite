<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        $guideColumns = [
            'process_eyebrow_tag' => 'process_eyebrow',
            'work_eyebrow_tag' => 'work_eyebrow',
            'materials_eyebrow_tag' => 'materials_eyebrow',
            'additional_eyebrow_tag' => 'additional_eyebrow',
        ];

        foreach ($guideColumns as $column => $after) {
            if (Schema::hasColumn('service_guides', $column)) {
                continue;
            }

            Schema::table('service_guides', function (Blueprint $table) use ($column, $after) {
                $table->string($column, 10)->nullable()->default('span')->after($after);
            });
        }

        if (! Schema::hasColumn('materials', 'cta_eyebrow_tag')) {
            Schema::table('materials', function (Blueprint $table) {
                $table->string('cta_eyebrow_tag', 10)->nullable()->default('span')->after('cta_eyebrow');
            });
        }
    }

    public function down(): void
    {
        $guideColumns = [
            'process_eyebrow_tag',
            'work_eyebrow_tag',
            'materials_eyebrow_tag',
            'additional_eyebrow_tag',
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

        if (Schema::hasColumn('materials', 'cta_eyebrow_tag')) {
            Schema::table('materials', function (Blueprint $table) {
                $table->dropColumn('cta_eyebrow_tag');
            });
        }
    }
};
