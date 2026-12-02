<?php

namespace App\Models;

use App\Support\HeadingTag;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class ServiceGuide extends Model
{
    protected $fillable = [
        'title',
        'title_heading_tag',
        'slug',
        'meta_title',
        'meta_description',
        'hero_image_path',
        'hero_body',
        'process_eyebrow',
        'process_eyebrow_tag',
        'process_heading',
        'process_heading_tag',
        'process_body',
        'process_image_path',
        'work_eyebrow',
        'work_eyebrow_tag',
        'work_heading',
        'work_heading_tag',
        'work_body',
        'work_image_path',
        'materials_eyebrow',
        'materials_eyebrow_tag',
        'materials_heading',
        'materials_heading_tag',
        'materials_intro',
        'additional_eyebrow',
        'additional_eyebrow_tag',
        'additional_heading',
        'additional_heading_tag',
        'additional_body',
        'additional_help_text',
        'additional_image_path',
        'advantages_heading',
        'advantages_heading_tag',
        'advantages_body',
        'advantages_image_path',
        'faq_heading',
        'faq_heading_tag',
        'cta_heading',
        'cta_heading_tag',
        'cta_body',
        'sort_order',
        'is_active',
        'show_in_nav',
        'is_service_area',
    ];

    protected function casts(): array
    {
        return [
            'is_active' => 'boolean',
            'show_in_nav' => 'boolean',
            'is_service_area' => 'boolean',
            'sort_order' => 'integer',
        ];
    }

    public function materials(): HasMany
    {
        return $this->hasMany(ServiceGuideMaterial::class)->orderBy('sort_order')->orderBy('id');
    }

    public function steps(): HasMany
    {
        return $this->hasMany(ServiceGuideStep::class)->orderBy('sort_order')->orderBy('id');
    }

    public function faqs(): HasMany
    {
        return $this->hasMany(ServiceGuideFaq::class)->orderBy('sort_order')->orderBy('id');
    }

    public function buttons(): HasMany
    {
        return $this->hasMany(ServiceGuideButton::class)->orderBy('sort_order')->orderBy('id');
    }

    public function toFrontendPayload(): array
    {
        $activeMaterials = $this->materials->where('is_active', true)->values();
        $activeSteps = $this->steps->where('is_active', true)->values();
        $activeFaqs = $this->faqs->where('is_active', true)->values();
        $activeButtons = $this->buttons->where('is_active', true)->values();

        $mapButtons = fn (string $section) => $activeButtons
            ->where('section', $section)
            ->values()
            ->map(fn (ServiceGuideButton $button) => [
                'label' => $button->label,
                'url' => $button->url,
            ])->all();

        return [
            'title' => $this->title,
            'titleHeadingTag' => HeadingTag::normalize($this->title_heading_tag, 'h1'),
            'slug' => $this->slug,
            'metaTitle' => $this->meta_title,
            'metaDescription' => $this->meta_description,
            'heroImage' => $this->hero_image_path,
            'heroBody' => $this->hero_body,
            'heroButtons' => $mapButtons('hero_cta'),
            'processEyebrow' => $this->process_eyebrow,
            'processEyebrowTag' => HeadingTag::normalize($this->process_eyebrow_tag, HeadingTag::EYEBROW_DEFAULT),
            'processHeading' => $this->process_heading,
            'processHeadingTag' => HeadingTag::normalize($this->process_heading_tag, 'h2'),
            'processBody' => $this->process_body,
            'processImage' => $this->process_image_path,
            'processSteps' => $activeSteps->map(fn (ServiceGuideStep $step) => [
                'number' => $step->step_number,
                'title' => $step->title,
                'body' => $step->body,
            ])->all(),
            'processButtons' => $mapButtons('process_cta'),
            'workEyebrow' => $this->work_eyebrow,
            'workEyebrowTag' => HeadingTag::normalize($this->work_eyebrow_tag, HeadingTag::EYEBROW_DEFAULT),
            'workHeading' => $this->work_heading,
            'workHeadingTag' => HeadingTag::normalize($this->work_heading_tag, 'h2'),
            'workBody' => $this->work_body,
            'workImage' => $this->work_image_path,
            'workButtons' => $mapButtons('work_cta'),
            'materialsEyebrow' => $this->materials_eyebrow,
            'materialsEyebrowTag' => HeadingTag::normalize($this->materials_eyebrow_tag, HeadingTag::EYEBROW_DEFAULT),
            'materialsHeading' => $this->materials_heading,
            'materialsHeadingTag' => HeadingTag::normalize($this->materials_heading_tag, 'h2'),
            'materialsIntro' => $this->materials_intro,
            'materials' => $activeMaterials->map(fn (ServiceGuideMaterial $item) => [
                'name' => $item->name,
                'body' => $item->body,
                'image' => $item->image_path,
            ])->all(),
            'additionalEyebrow' => $this->additional_eyebrow,
            'additionalEyebrowTag' => HeadingTag::normalize($this->additional_eyebrow_tag, HeadingTag::EYEBROW_DEFAULT),
            'additionalHeading' => $this->additional_heading,
            'additionalHeadingTag' => HeadingTag::normalize($this->additional_heading_tag, 'h2'),
            'additionalBody' => $this->additional_body,
            'additionalHelpText' => $this->additional_help_text,
            'additionalImage' => $this->additional_image_path,
            'additionalButtons' => $mapButtons('materials_cta'),
            'advantagesHeading' => $this->advantages_heading,
            'advantagesHeadingTag' => HeadingTag::normalize($this->advantages_heading_tag, 'h2'),
            'advantagesBody' => $this->advantages_body,
            'advantagesImage' => $this->advantages_image_path,
            'advantagesButtons' => $mapButtons('advantages_cta'),
            'faqHeading' => $this->faq_heading,
            'faqHeadingTag' => HeadingTag::normalize($this->faq_heading_tag, 'h2'),
            'faqs' => $activeFaqs->map(fn (ServiceGuideFaq $faq) => [
                'question' => $faq->question,
                'answer' => $faq->answer,
            ])->all(),
            'ctaHeading' => $this->cta_heading,
            'ctaHeadingTag' => HeadingTag::normalize($this->cta_heading_tag, 'h2'),
            'ctaBody' => $this->cta_body,
            'ctaButtons' => $mapButtons('closing_cta'),
        ];
    }
}
