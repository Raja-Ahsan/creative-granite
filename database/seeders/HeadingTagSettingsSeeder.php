<?php

namespace Database\Seeders;

use App\Models\SiteSetting;
use App\Services\SiteContentService;
use Illuminate\Database\Seeder;

/**
 * Inserts missing *_heading_tag and *_eyebrow_tag SiteSetting keys only.
 * Existing values are never overwritten.
 */
class HeadingTagSettingsSeeder extends Seeder
{
    public function run(): void
    {
        $settings = [
            ['key' => 'hero_intro_heading_tag', 'value' => 'h1', 'type' => 'string', 'group' => 'hero'],
            ['key' => 'hero_intro_eyebrow_tag', 'value' => 'span', 'type' => 'string', 'group' => 'hero'],
            ['key' => 'who_we_are_heading_tag', 'value' => 'h2', 'type' => 'string', 'group' => 'who_we_are'],
            ['key' => 'who_we_are_eyebrow_tag', 'value' => 'span', 'type' => 'string', 'group' => 'who_we_are'],
            ['key' => 'work_heading_tag', 'value' => 'h2', 'type' => 'string', 'group' => 'work'],
            ['key' => 'work_eyebrow_tag', 'value' => 'span', 'type' => 'string', 'group' => 'work'],
            ['key' => 'homepage_services_heading_tag', 'value' => 'h2', 'type' => 'string', 'group' => 'services'],
            ['key' => 'homepage_services_eyebrow_tag', 'value' => 'span', 'type' => 'string', 'group' => 'services'],
            ['key' => 'faq_heading_tag', 'value' => 'h2', 'type' => 'string', 'group' => 'faq'],
            ['key' => 'faq_eyebrow_tag', 'value' => 'span', 'type' => 'string', 'group' => 'faq'],
            ['key' => 'process_heading_tag', 'value' => 'h2', 'type' => 'string', 'group' => 'process'],
            ['key' => 'process_eyebrow_tag', 'value' => 'span', 'type' => 'string', 'group' => 'process'],
            ['key' => 'cta_heading_tag', 'value' => 'h2', 'type' => 'string', 'group' => 'cta'],
            ['key' => 'cta_eyebrow_tag', 'value' => 'span', 'type' => 'string', 'group' => 'cta'],
            ['key' => 'materials_section_heading_tag', 'value' => 'h2', 'type' => 'string', 'group' => 'materials_section'],
            ['key' => 'materials_section_eyebrow_tag', 'value' => 'span', 'type' => 'string', 'group' => 'materials_section'],
            ['key' => 'materials_products_heading_tag', 'value' => 'h2', 'type' => 'string', 'group' => 'materials_section'],
            ['key' => 'materials_products_eyebrow_tag', 'value' => 'span', 'type' => 'string', 'group' => 'materials_section'],
            ['key' => 'materials_callout_heading_tag', 'value' => 'h2', 'type' => 'string', 'group' => 'materials_section'],
            ['key' => 'materials_callout_eyebrow_tag', 'value' => 'span', 'type' => 'string', 'group' => 'materials_section'],
            ['key' => 'materials_help_heading_tag', 'value' => 'h2', 'type' => 'string', 'group' => 'materials_section'],
            ['key' => 'materials_help_eyebrow_tag', 'value' => 'span', 'type' => 'string', 'group' => 'materials_section'],
            ['key' => 'services_page_heading_tag', 'value' => 'h1', 'type' => 'string', 'group' => 'services_page'],
            ['key' => 'services_page_eyebrow_tag', 'value' => 'span', 'type' => 'string', 'group' => 'services_page'],
            ['key' => 'services_page_repairs_heading_tag', 'value' => 'h2', 'type' => 'string', 'group' => 'services_page'],
            ['key' => 'services_page_repairs_eyebrow_tag', 'value' => 'span', 'type' => 'string', 'group' => 'services_page'],
            ['key' => 'services_page_cta_heading_tag', 'value' => 'h2', 'type' => 'string', 'group' => 'services_page'],
            ['key' => 'products_page_heading_tag', 'value' => 'h1', 'type' => 'string', 'group' => 'products_page'],
            ['key' => 'products_page_eyebrow_tag', 'value' => 'span', 'type' => 'string', 'group' => 'products_page'],
            ['key' => 'edge_profiles_heading_tag', 'value' => 'h2', 'type' => 'string', 'group' => 'edge_profiles'],
            ['key' => 'edge_profiles_eyebrow_tag', 'value' => 'span', 'type' => 'string', 'group' => 'edge_profiles'],
            ['key' => 'remnants_cta_heading_tag', 'value' => 'h2', 'type' => 'string', 'group' => 'remnants'],
            ['key' => 'remnants_page_heading_tag', 'value' => 'h1', 'type' => 'string', 'group' => 'remnants'],
            ['key' => 'remnants_coming_soon_heading_tag', 'value' => 'h2', 'type' => 'string', 'group' => 'remnants'],
        ];

        foreach ($settings as $setting) {
            SiteSetting::query()->firstOrCreate(
                ['key' => $setting['key']],
                [
                    'value' => $setting['value'],
                    'type' => $setting['type'],
                    'group' => $setting['group'],
                ]
            );
        }

        SiteContentService::clearCache();
    }
}