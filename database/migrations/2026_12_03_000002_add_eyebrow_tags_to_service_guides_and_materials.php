<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('service_guides', function (Blueprint $table) {
            $table->string('process_eyebrow_tag', 10)->nullable()->default('span')->after('process_eyebrow');
            $table->string('work_eyebrow_tag', 10)->nullable()->default('span')->after('work_eyebrow');
            $table->string('materials_eyebrow_tag', 10)->nullable()->default('span')->after('materials_eyebrow');
            $table->string('additional_eyebrow_tag', 10)->nullable()->default('span')->after('additional_eyebrow');
        });

        Schema::table('materials', function (Blueprint $table) {
            $table->string('cta_eyebrow_tag', 10)->nullable()->default('span')->after('cta_eyebrow');
        });
    }

    public function down(): void
    {
        Schema::table('service_guides', function (Blueprint $table) {
            $table->dropColumn([
                'process_eyebrow_tag',
                'work_eyebrow_tag',
                'materials_eyebrow_tag',
                'additional_eyebrow_tag',
            ]);
        });

        Schema::table('materials', function (Blueprint $table) {
            $table->dropColumn('cta_eyebrow_tag');
        });
    }
};