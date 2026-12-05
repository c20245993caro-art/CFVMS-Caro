<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Casts\Attribute;

class PartUsed extends Model
{
    use HasFactory;

    protected $table = 'parts_used';

    protected $fillable = ['maintenance_log_id', 'part_name', 'quantity', 'cost'];

    protected function partName(): Attribute
    {
        return Attribute::make(
            set: fn (mixed $value) => trim(strip_tags((string) $value)),
        );
    }

    public function maintenanceLog()
    {
        return $this->belongsTo(MaintenanceLog::class);
    }
}