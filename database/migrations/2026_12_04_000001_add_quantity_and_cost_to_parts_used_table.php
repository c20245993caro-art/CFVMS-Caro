<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        $addQuantity = ! Schema::hasColumn('parts_used', 'quantity');
        $addCost = ! Schema::hasColumn('parts_used', 'cost');

        if ($addQuantity || $addCost) {
            Schema::table('parts_used', function (Blueprint $table) use ($addQuantity, $addCost) {
                if ($addQuantity) {
                    $table->unsignedInteger('quantity')->default(1);
                }

                if ($addCost) {
                    $table->decimal('cost', 10, 2)->default(0);
                }
            });
        }
    }

    public function down(): void
    {
        $dropQuantity = Schema::hasColumn('parts_used', 'quantity');
        $dropCost = Schema::hasColumn('parts_used', 'cost');

        if ($dropQuantity || $dropCost) {
            Schema::table('parts_used', function (Blueprint $table) use ($dropQuantity, $dropCost) {
                $columns = array_filter([
                    $dropQuantity ? 'quantity' : null,
                    $dropCost ? 'cost' : null,
                ]);

                $table->dropColumn($columns);
            });
        }
    }
};
