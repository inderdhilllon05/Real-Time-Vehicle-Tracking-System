<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Factories\HasFactory;

class Vehicle extends Model
{
    use HasFactory;

    protected $fillable = [
        'name', 'plate_number', 'lat', 'lng', 'speed', 'heading', 'status',
        'user_id', 'start_lat', 'start_lng', 'end_lat', 'end_lng',
        'start_location', 'end_location', 'driver_id', 'estimated_duration_mins', 'delay_mins', 'start_time'
    ];

    public function locations()
    {
        return $this->hasMany(VehicleLocation::class);
    }

    public function driver()
    {
        return $this->hasOne(Driver::class);
    }
    
    public function latestLocation()
    {
        return $this->hasOne(VehicleLocation::class)->latestOfMany();
    }
}
