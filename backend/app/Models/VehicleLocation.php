<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class VehicleLocation extends Model
{
    protected $fillable = ['vehicle_id', 'lat', 'lng', 'speed', 'heading'];

    public function vehicle()
    {
        return $this->belongsTo(Vehicle::class);
    }
}
