<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Casts\Attribute;

class ServiceType extends Model
{
    use HasFactory;

    protected $fillable = ['description'];

    protected function description(): Attribute
    {
        return Attribute::make(
            set: fn (mixed $value) => trim(strip_tags((string) $value)),
        );
    }

    public function maintenanceLogs()
    {
        return $this->hasMany(MaintenanceLog::class);
    }
}