<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class ServiceType extends Model
{
    use HasFactory;

    protected $fillable = ['description'];

    public function maintenanceLogs()
    {
        return $this->hasMany(MaintenanceLog::class);
    }
}