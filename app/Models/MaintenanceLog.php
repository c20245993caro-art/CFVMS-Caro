<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class MaintenanceLog extends Model
{
    use HasFactory;

    protected $fillable = [
        'vehicle_id', 'mechanic_id', 'service_type_id',
        'service_date', 'parts_cost', 'labor_cost', 'total_service_cost', 'status',
    ];

    protected $casts = [
        'service_date'       => 'date',
        'parts_cost'         => 'decimal:2',
        'labor_cost'         => 'decimal:2',
        'total_service_cost' => 'decimal:2',
    ];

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
}