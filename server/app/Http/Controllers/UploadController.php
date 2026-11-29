<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;

class UploadController extends Controller
{
    public function store(Request $request)
    {
        $validated = $request->validate([
            'file' => 'required|image|mimes:jpeg,png,jpg,gif,webp|max:5120',
        ]);

        $path = $validated['file']->store('uploads', 'public');
        $url = url(Storage::url($path));

        return response()->json([
            'path' => $path,
            'url' => $url,
        ], 201);
    }
}
