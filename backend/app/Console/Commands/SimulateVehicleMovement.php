<?php

namespace App\Console\Commands;

use Illuminate\Console\Command;
use Carbon\Carbon;

class SimulateVehicleMovement extends Command
{
    protected $signature = 'fleet:simulate';
    protected $description = 'Simulate live vehicle movement with dynamic delays and ETA tracking';

    public function handle()
    {
        $this->info("Starting Advanced SaaS fleet simulation... Press Ctrl+C to stop.");

        while (true) {
            // Fetch active vehicles with time data
            $vehicles = \App\Models\Vehicle::where('status', 'active')->with('latestLocation')->get();

            foreach ($vehicles as $vehicle) {
                if (!$vehicle->latestLocation || !$vehicle->end_lat || !$vehicle->end_lng || !$vehicle->start_time) {
                    continue;
                }

                $loc = $vehicle->latestLocation;
                $targetLat = $vehicle->end_lat;
                $targetLng = $vehicle->end_lng;
                
                // 1 Real Second = 1 Simulated Minute.
                $realElapsedSeconds = Carbon::parse($vehicle->start_time)->diffInSeconds(now());
                $simulatedElapsedMins = $realElapsedSeconds; 
                
                $totalExpectedMins = $vehicle->estimated_duration_mins + $vehicle->delay_mins;
                $remainingMins = $totalExpectedMins - $simulatedElapsedMins;

                // Check Arrival
                if ($remainingMins <= 0) {
                    // Arrived!
                    \App\Models\VehicleLocation::create([
                        'vehicle_id' => $vehicle->id,
                        'lat' => $targetLat,
                        'lng' => $targetLng,
                        'speed' => 0,
                        'heading' => $loc->heading,
                    ]);
                    $vehicle->status = 'reached';
                    $vehicle->save();
                    
                    \App\Models\Alert::create([
                        'user_id' => $vehicle->user_id,
                        'vehicle_id' => $vehicle->id,
                        'type' => 'Arrival',
                        'message' => "Vehicle {$vehicle->name} has reached its destination. Total time: {$simulatedElapsedMins} mins."
                    ]);
                    continue;
                }

                // Random events (approx 5% chance per 3s tick)
                $randEvent = rand(1, 100);
                
                if ($randEvent <= 2) {
                    // 2% chance of Incident
                    $vehicle->increment('delay_mins', 15); // Add 15 mins delay
                    \App\Models\Alert::create([
                        'user_id' => $vehicle->user_id,
                        'vehicle_id' => $vehicle->id,
                        'type' => 'Incident Delay',
                        'message' => "Traffic incident reported for {$vehicle->name}. Added 15 mins to ETA."
                    ]);
                    // Don't move this tick
                    continue;
                } elseif ($randEvent > 2 && $randEvent <= 5) {
                    // 3% chance of Parking/Rest stop
                    $vehicle->increment('delay_mins', 30); // Rest stop
                    \App\Models\Alert::create([
                        'user_id' => $vehicle->user_id,
                        'vehicle_id' => $vehicle->id,
                        'type' => 'Parked / Rest',
                        'message' => "Vehicle {$vehicle->name} is parked for a 30 min break."
                    ]);
                    // Don't move this tick
                    continue;
                }

                // Move towards target based on remaining distance and time
                $distLat = $targetLat - $loc->lat;
                $distLng = $targetLng - $loc->lng;
                
                // Tick is 3 real seconds = 3 simulated minutes.
                $simulatedTickMins = 3;
                
                // If remaining mins is less than tick mins, clamp it.
                if ($simulatedTickMins > $remainingMins) {
                    $simulatedTickMins = $remainingMins;
                }

                // Fraction of remaining journey to cover in this tick
                $ratio = $simulatedTickMins / $remainingMins;
                
                $newLat = $loc->lat + ($distLat * $ratio);
                $newLng = $loc->lng + ($distLng * $ratio);
                $heading = atan2($distLng, $distLat);

                \App\Models\VehicleLocation::create([
                    'vehicle_id' => $vehicle->id,
                    'lat' => $newLat,
                    'lng' => $newLng,
                    'speed' => rand(8000, 10000) / 100, // Realistic km/h
                    'heading' => $heading,
                ]);
            }

            sleep(3);
        }
    }
}
