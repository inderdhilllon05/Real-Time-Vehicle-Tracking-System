<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Vehicle;
use App\Models\VehicleLocation;
use Illuminate\Http\Request;

class LocationController extends Controller
{
    public function update(Request $request)
    {
        $validated = $request->validate([
            'vehicle_id' => 'required|exists:vehicles,id',
            'lat' => 'required|numeric',
            'lng' => 'required|numeric',
            'speed' => 'nullable|numeric',
            'heading' => 'nullable|numeric',
        ]);

        $location = VehicleLocation::create([
            'vehicle_id' => $validated['vehicle_id'],
            'lat' => $validated['lat'],
            'lng' => $validated['lng'],
            'speed' => $validated['speed'] ?? 0,
            'heading' => $validated['heading'] ?? 0,
        ]);

        return response()->json([
            'message' => 'Location updated successfully',
            'location' => $location
        ]);
    }
}
