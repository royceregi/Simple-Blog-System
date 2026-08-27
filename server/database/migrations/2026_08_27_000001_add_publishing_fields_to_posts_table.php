<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('posts', function (Blueprint $table) {
            $table->string('featured_image_url')->nullable()->after('content');
            $table->unsignedInteger('read_time_minutes')->default(1)->after('featured_image_url');
            $table->index('status');
        });

        $this->addStatusCheckConstraint();
    }

    public function down(): void
    {
        $this->dropStatusCheckConstraint();

        Schema::table('posts', function (Blueprint $table) {
            $table->dropIndex(['status']);
            $table->dropColumn(['featured_image_url', 'read_time_minutes']);
        });
    }

    private function addStatusCheckConstraint(): void
    {
        $driver = Schema::getConnection()->getDriverName();

        if (! in_array($driver, ['pgsql', 'mysql'], true)) {
            return;
        }

        DB::statement("ALTER TABLE posts ADD CONSTRAINT posts_status_check CHECK (status IN ('draft', 'published'))");
    }

    private function dropStatusCheckConstraint(): void
    {
        $driver = Schema::getConnection()->getDriverName();

        match ($driver) {
            'pgsql' => DB::statement('ALTER TABLE posts DROP CONSTRAINT IF EXISTS posts_status_check'),
            'mysql' => DB::statement('ALTER TABLE posts DROP CHECK posts_status_check'),
            default => null,
        };
    }
};
