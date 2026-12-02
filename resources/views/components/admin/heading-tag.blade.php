@props([
    'label' => 'SEO Tag',
    'name',
    'value' => 'h2',
    'help' => 'Controls the HTML tag used for this text (SEO).',
])

@php
    $options = \App\Support\HeadingTag::OPTIONS;
    $selected = \App\Support\HeadingTag::normalize(old($name, $value), $value ?: 'h2');
@endphp

<div {{ $attributes->merge(['class' => 'mb-4']) }}>
    <label for="{{ $name }}" class="block text-sm font-medium text-gray-700">{{ $label }}</label>
    <select
        name="{{ $name }}"
        id="{{ $name }}"
        class="mt-1 block w-full max-w-xs border-gray-300 focus:border-indigo-500 focus:ring-indigo-500 rounded-md shadow-sm"
    >
        @foreach($options as $optValue => $optLabel)
            <option value="{{ $optValue }}" @selected($selected === $optValue)>{{ $optLabel }}</option>
        @endforeach
    </select>
    <p class="mt-1 text-xs text-gray-500">{{ $help }}</p>
</div>
