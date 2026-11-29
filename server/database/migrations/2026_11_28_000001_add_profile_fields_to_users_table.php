<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('users', function (Blueprint $table): void {
            $table->string('username')->nullable()->unique()->after('name');
            $table->string('avatar_url', 2048)->nullable()->after('readme');
            $table->string('bio', 500)->nullable()->after('avatar_url');
            $table->string('website', 255)->nullable()->after('bio');
            $table->string('location', 120)->nullable()->after('website');
        });
    }

    public function down(): void
    {
        Schema::table('users', function (Blueprint $table): void {
            $table->dropColumn(['username', 'avatar_url', 'bio', 'website', 'location']);
        });
    }
};
