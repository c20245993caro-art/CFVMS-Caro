<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (! Schema::hasColumn('maintenance_logs', 'status')) {
            Schema::table('maintenance_logs', function (Blueprint $table) {
                $table->enum('status', ['in_progress', 'completed'])
                    ->default('in_progress')
                    ->after('total_service_cost');
            });
        }
    }

    public function down(): void
    {
        if (Schema::hasColumn('maintenance_logs', 'status')) {
            Schema::table('maintenance_logs', function (Blueprint $table) {
                $table->dropColumn('status');
            });
        }
    }
};
