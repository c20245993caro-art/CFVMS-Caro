<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Casts\Attribute;

class MaintenanceLog extends Model
{
    use HasFactory;

    protected $fillable = [
        'vehicle_id', 
        'mechanic_id', 
        'service_type_id', 
        'service_type_cost',
        'service_date', 
        'parts_cost',
        'labor_cost', 
        'total_service_cost', 
        'status',
        'is_active'
    ];

    protected $casts = [
        'parts_cost' => 'decimal:2',
        'service_type_cost' => 'decimal:2',
        'labor_cost' => 'decimal:2',
        'total_service_cost' => 'decimal:2',
        'service_date' => 'date',
    ];

    protected function partsCost(): Attribute
    {
        return Attribute::make(
            set: fn (mixed $value) => self::normalizeCost($value),
        );
    }

    protected function laborCost(): Attribute
    {
        return Attribute::make(
            set: fn (mixed $value) => self::normalizeCost($value),
        );
    }

    public static function normalizeCost(string|int|float|null $value): string
    {
        return number_format((float) $value, 2, '.', '');
    }

    public function vehicle()
    {
        return $this->belongsTo(Vehicle::class);
    }

    public function mechanic()
    {
        return $this->belongsTo(Mechanic::class);
    }

    public function serviceType()
    {
        return $this->belongsTo(ServiceType::class);
    }

    public function partsUsed()
    {
        return $this->hasMany(PartUsed::class);
    }

    // Business Rule: Recalculate Total
    public function recalculateTotal()
    {
        $partsCost = $this->partsUsed()->sum('cost');
        $this->parts_cost = self::normalizeCost($partsCost);
        $this->total_service_cost = self::normalizeCost(
            $partsCost + (float) $this->service_type_cost + (float) $this->labor_cost
        );
        $this->save();

        return $this->total_service_cost;
    }
}