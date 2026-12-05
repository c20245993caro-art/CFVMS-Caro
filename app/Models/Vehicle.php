<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Casts\Attribute;

class Vehicle extends Model
{
    use HasFactory;

    protected $fillable = ['vin', 'vehicle_vin', 'model', 'vehicle_model', 'model_name', 'license_plate', 'status'];

    public function setAttribute($key, $value)
    {
        if ($key === 'vehicle_vin') {
            $key = 'vin';
        } elseif ($key === 'vehicle_model') {
            $key = 'model';
        } elseif ($key === 'model_name') {
            $key = 'model';
        }

        return parent::setAttribute($key, $value);
    }

    protected function model(): Attribute
    {
        return Attribute::make(
            set: fn (mixed $value) => trim(strip_tags((string) $value)),
        );
    }

    // Business Rule: Force Uppercase VIN
    protected function vin(): Attribute
    {
        return Attribute::make(
            set: fn (mixed $value) => strtoupper(trim(strip_tags((string) $value))),
        );
    }

    // Business Rule: Force Uppercase License Plate
    protected function licensePlate(): Attribute
    {
        return Attribute::make(
            set: fn (mixed $value) => strtoupper(trim(strip_tags((string) $value))),
        );
    }

    public function maintenanceLogs()
    {
        return $this->hasMany(MaintenanceLog::class);
    }
}