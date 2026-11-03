<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Vehicle extends Model
{
    use HasFactory;

    protected $fillable = ['vin', 'model', 'license_plate', 'status'];

    public function maintenanceLogs()
    {
        return $this->hasMany(MaintenanceLog::class);
    }
}