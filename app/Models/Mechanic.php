<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Casts\Attribute;

class Mechanic extends Model
{
    use HasFactory;

    protected $fillable = ['name', 'phone'];

    protected function name(): Attribute
    {
        return Attribute::make(
            set: fn (mixed $value) => trim(strip_tags((string) $value)),
        );
    }

    protected function phone(): Attribute
    {
        return Attribute::make(
            set: fn (mixed $value) => preg_replace('/[^0-9+]/', '', (string) $value),
        );
    }

    public function maintenanceLogs()
    {
        return $this->hasMany(MaintenanceLog::class);
    }
}