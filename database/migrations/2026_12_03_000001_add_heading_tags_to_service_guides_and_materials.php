<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('service_guides', function (Blueprint $table) {
            $table->string('title_heading_tag', 10)->nullable()->default('h1')->after('title');
            $table->string('process_heading_tag', 10)->nullable()->default('h2')->after('process_heading');
            $table->string('work_heading_tag', 10)->nullable()->default('h2')->after('work_heading');
            $table->string('materials_heading_tag', 10)->nullable()->default('h2')->after('materials_heading');
            $table->string('additional_heading_tag', 10)->nullable()->default('h2')->after('additional_heading');
            $table->string('advantages_heading_tag', 10)->nullable()->default('h2')->after('advantages_heading');
            $table->string('faq_heading_tag', 10)->nullable()->default('h2')->after('faq_heading');
            $table->string('cta_heading_tag', 10)->nullable()->default('h2')->after('cta_heading');
        });

        Schema::table('materials', function (Blueprint $table) {
            $table->string('why_choose_heading_tag', 10)->nullable()->default('h2')->after('why_choose_heading');
            $table->string('cta_heading_tag', 10)->nullable()->default('h2')->after('cta_heading');
        });
    }

    public function down(): void
    {
        Schema::table('service_guides', function (Blueprint $table) {
            $table->dropColumn([
                'title_heading_tag',
                'process_heading_tag',
                'work_heading_tag',
                'materials_heading_tag',
                'additional_heading_tag',
                'advantages_heading_tag',
                'faq_heading_tag',
                'cta_heading_tag',
            ]);
        });

        Schema::table('materials', function (Blueprint $table) {
            $table->dropColumn([
                'why_choose_heading_tag',
                'cta_heading_tag',
            ]);
        });
    }
};