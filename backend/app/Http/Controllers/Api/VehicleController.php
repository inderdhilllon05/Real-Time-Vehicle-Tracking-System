<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Vehicle;
use Illuminate\Http\Request;

class VehicleController extends Controller
{
    public function live(Request $request)
    {
        // Get all vehicles for the user with their latest location
        $vehicles = Vehicle::where('user_id', $request->user()->id)->with(['latestLocation', 'driver'])->get();
        
        $formatted = $vehicles->map(function ($vehicle) {
            return [
                'id' => 'v' . $vehicle->id,
                'name' => $vehicle->name,
                'plate' => $vehicle->plate_number,
                'status' => $vehicle->status,
                'lat' => $vehicle->latestLocation ? (float)$vehicle->latestLocation->lat : null,
                'lng' => $vehicle->latestLocation ? (float)$vehicle->latestLocation->lng : null,
                'speed' => $vehicle->latestLocation ? (float)$vehicle->latestLocation->speed : 0,
                'heading' => $vehicle->latestLocation ? (float)$vehicle->latestLocation->heading : 0,
                'last_update' => $vehicle->latestLocation ? $vehicle->latestLocation->created_at : null,
                'start_location' => $vehicle->start_location,
                'end_location' => $vehicle->end_location,
                'driver_name' => $vehicle->driver ? $vehicle->driver->name : 'Unassigned',
                'estimated_duration_mins' => $vehicle->estimated_duration_mins,
                'delay_mins' => $vehicle->delay_mins,
                'start_time' => $vehicle->start_time
            ];
        });

        return response()->json($formatted);
    }

    public function store(Request $request)
    {
        $request->validate([
            'name' => 'required|string',
            'plate_number' => 'required|string|unique:vehicles',
            'start_location' => 'required|string',
            'end_location' => 'required|string',
            'driver_name' => 'required|string',
        ]);

        // Real-world geocoder utilizing the free OpenStreetMap Nominatim API with fallback support
        $getCoordinates = function($cityQuery) {
            try {
                // Query Nominatim API with a custom User-Agent to comply with OSM policy
                $response = \Illuminate\Support\Facades\Http::withHeaders([
                    'User-Agent' => 'FleetManagerOS/1.0 (contact@fleetmanageros.local)'
                ])->timeout(5)->get('https://nominatim.openstreetmap.org/search', [
                    'q' => $cityQuery,
                    'format' => 'json',
                    'limit' => 1
                ]);

                if ($response->successful()) {
                    $data = $response->json();
                    if (!empty($data) && isset($data[0]['lat']) && isset($data[0]['lon'])) {
                        return [
                            'lat' => (float)$data[0]['lat'],
                            'lng' => (float)$data[0]['lon']
                        ];
                    }
                }
            } catch (\Exception $e) {
                \Illuminate\Support\Facades\Log::warning("OSM Geocoding failed for: {$cityQuery}. Error: " . $e->getMessage());
            }

            // Fallback list of cities for instant matching or offline use
            $cities = [
                'delhi' => ['lat' => 28.7041, 'lng' => 77.1025],
                'mumbai' => ['lat' => 19.0760, 'lng' => 72.8777],
                'bangalore' => ['lat' => 12.9716, 'lng' => 77.5946],
                'chennai' => ['lat' => 13.0827, 'lng' => 80.2707],
                'kolkata' => ['lat' => 22.5726, 'lng' => 88.3639],
                'hyderabad' => ['lat' => 17.3850, 'lng' => 78.4867],
                'pune' => ['lat' => 18.5204, 'lng' => 73.8567],
                'ahmedabad' => ['lat' => 23.0225, 'lng' => 72.5714],
                'jaipur' => ['lat' => 26.9124, 'lng' => 75.7873],
                'chandigarh' => ['lat' => 30.7333, 'lng' => 76.7794],
                'lucknow' => ['lat' => 26.8467, 'lng' => 80.9462]
            ];
            
            $query = strtolower(trim(explode(',', $cityQuery)[0]));
            if (isset($cities[$query])) {
                return $cities[$query];
            }
            
            // Random coordinate within India as a backup fallback
            return [
                'lat' => 22.0 + (rand(-500, 500) / 100),
                'lng' => 78.0 + (rand(-500, 500) / 100)
            ];
        };

        $startCoords = $getCoordinates($request->start_location);
        $endCoords = $getCoordinates($request->end_location);

        $start_lat = $startCoords['lat'];
        $start_lng = $startCoords['lng'];
        $end_lat = $endCoords['lat'];
        $end_lng = $endCoords['lng'];

        // Distance in km -> mins at 60km/h
        $distance = $this->calculateDistance($start_lat, $start_lng, $end_lat, $end_lng);
        $duration_mins = max(1, round($distance));

        // Create driver
        $driver = \App\Models\Driver::create([
            'user_id' => $request->user()->id,
            'name' => $request->driver_name,
            'license_number' => 'DL-' . rand(1000, 9999) . '-' . strtoupper(substr($request->driver_name, 0, 3)),
            'phone' => '555-' . rand(100, 999) . '-' . rand(1000, 9999),
        ]);

        $vehicle = Vehicle::create([
            'user_id' => $request->user()->id,
            'name' => $request->name,
            'plate_number' => $request->plate_number,
            'status' => 'active',
            'start_lat' => $start_lat,
            'start_lng' => $start_lng,
            'end_lat' => $end_lat,
            'end_lng' => $end_lng,
            'start_location' => $request->start_location,
            'end_location' => $request->end_location,
            'driver_id' => $driver->id,
            'estimated_duration_mins' => $duration_mins,
            'delay_mins' => 0,
            'start_time' => now(),
        ]);

        $driver->update(['vehicle_id' => $vehicle->id]);

        \App\Models\VehicleLocation::create([
            'vehicle_id' => $vehicle->id,
            'lat' => $start_lat,
            'lng' => $start_lng,
            'speed' => rand(8000, 10000) / 100, // Initial speed ~ 80 to 100 km/h
            'heading' => 0,
        ]);

        return response()->json($vehicle);
    }

    private function calculateDistance($lat1, $lon1, $lat2, $lon2) {
        $earthRadius = 6371;
        $dLat = deg2rad($lat2 - $lat1);
        $dLon = deg2rad($lon2 - $lon1);
        $a = sin($dLat/2) * sin($dLat/2) + cos(deg2rad($lat1)) * cos(deg2rad($lat2)) * sin($dLon/2) * sin($dLon/2);
        $c = 2 * atan2(sqrt($a), sqrt(1-$a));
        return $earthRadius * $c;
    }

    public function destroy(Request $request, $id)
    {
        $numericId = str_replace('v', '', $id);
        $vehicle = Vehicle::where('user_id', $request->user()->id)->where('id', $numericId)->firstOrFail();
        
        \App\Models\VehicleLocation::where('vehicle_id', $vehicle->id)->delete();
        \App\Models\Alert::where('vehicle_id', $vehicle->id)->delete();
        \App\Models\Driver::where('vehicle_id', $vehicle->id)->update(['vehicle_id' => null]);
        
        $vehicle->delete();
        return response()->json(['message' => 'Vehicle deleted successfully']);
    }
}
