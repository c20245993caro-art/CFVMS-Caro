
<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // The canonical table is created by the earlier migration.
    }

    public function down(): void
    {
        // Retained for compatibility with databases that recorded this migration.
    }
};
