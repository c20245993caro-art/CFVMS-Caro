<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('parts_used', function (Blueprint $table) {
            $table->unsignedInteger('quantity')->default(1);
            $table->decimal('cost', 10, 2)->default(0);
        });
    }

    public function down(): void
    {
        Schema::table('parts_used', function (Blueprint $table) {
            $table->dropColumn(['quantity', 'cost']);
        });
    }
};
