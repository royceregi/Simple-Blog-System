<?php

namespace App\Http\Controllers;

use App\Models\ContactMessage;
use App\Models\Setting;
use Illuminate\Http\Request;

class SystemController extends Controller
{
    private const DEFAULTS = [
        'site_name' => 'Loreva',
        'site_tagline' => 'Where knowledge lives.',
        'allow_registration' => '1',
        'default_comments_enabled' => '1',
    ];

    public function settings()
    {
        $stored = Setting::query()->pluck('value', 'key')->all();

        return response()->json(array_merge(self::DEFAULTS, $stored));
    }

    public function updateSettings(Request $request)
    {
        $validated = $request->validate([
            'site_name' => 'sometimes|string|max:120',
            'site_tagline' => 'sometimes|string|max:255',
            'allow_registration' => 'sometimes|boolean',
            'default_comments_enabled' => 'sometimes|boolean',
        ]);

        foreach ($validated as $key => $value) {
            $normalized = is_bool($value) ? ($value ? '1' : '0') : (string) $value;
            Setting::updateOrCreate(['key' => $key], ['value' => $normalized]);
        }

        return $this->settings();
    }

    public function contact(Request $request)
    {
        $validated = $request->validate([
            'name' => 'required|string|max:120',
            'email' => 'required|email|max:255',
            'subject' => 'required|string|max:180',
            'message' => 'required|string|min:10|max:4000',
        ]);

        $record = ContactMessage::create($validated);

        return response()->json([
            'message' => 'Thank you for reaching out. Your message has been received.',
            'id' => $record->id,
        ], 201);
    }
}
