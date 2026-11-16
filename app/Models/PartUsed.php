<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class PartUsed extends Model
{
    use HasFactory;

    protected $table = 'parts_used';

    protected $fillable = ['maintenance_log_id', 'part_name'];

    public function maintenanceLog()
    {
        return $this->belongsTo(MaintenanceLog::class);
    }
}