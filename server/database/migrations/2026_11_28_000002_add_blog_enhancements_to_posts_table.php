<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('posts', function (Blueprint $table): void {
            $table->string('slug')->nullable()->unique()->after('title');
            $table->text('excerpt')->nullable()->after('slug');
            $table->timestamp('scheduled_at')->nullable()->after('status');
            $table->boolean('comments_enabled')->default(true)->after('read_time_minutes');
            $table->unsignedBigInteger('views_count')->default(0)->after('comments_enabled');
        });

        if (DB::getDriverName() === 'pgsql') {
            DB::statement('ALTER TABLE posts DROP CONSTRAINT IF EXISTS posts_status_check');
            DB::statement("ALTER TABLE posts ADD CONSTRAINT posts_status_check CHECK (status IN ('draft', 'published', 'archived'))");
        }
    }

    public function down(): void
    {
        Schema::table('posts', function (Blueprint $table): void {
            $table->dropColumn([
                'slug',
                'excerpt',
                'scheduled_at',
                'comments_enabled',
                'views_count',
            ]);
        });
    }
};
