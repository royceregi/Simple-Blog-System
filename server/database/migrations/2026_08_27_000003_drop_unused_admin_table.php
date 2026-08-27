<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::dropIfExists('admin');
    }

    public function down(): void
    {
        Schema::create('admin', function ($table) {
            $table->id();
            $table->timestamps();
        });
    }
};
