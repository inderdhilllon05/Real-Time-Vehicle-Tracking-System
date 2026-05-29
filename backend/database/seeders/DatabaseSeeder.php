<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        $user = User::factory()->create([
            'name' => 'Test User',
            'email' => 'user@example.com',
            'password' => bcrypt('password'),
            'role' => 'user',
        ]);

        $vehiclesData = [
            // Delhi to Agra
            ['id' => 'v1', 'name' => 'Delhi-Agra Express', 'plate' => 'DL-1A-1234', 'start_lat' => 28.6139, 'start_lng' => 77.2090, 'end_lat' => 27.1767, 'end_lng' => 78.0081],
            // Mumbai to Pune
            ['id' => 'v2', 'name' => 'Mumbai-Pune Transport', 'plate' => 'MH-01-5678', 'start_lat' => 19.0760, 'start_lng' => 72.8777, 'end_lat' => 18.5204, 'end_lng' => 73.8567],
        ];

        foreach ($vehiclesData as $vd) {
            $vehicle = \App\Models\Vehicle::create([
                'user_id' => $user->id,
                'name' => $vd['name'],
                'plate_number' => $vd['plate'],
                'status' => 'active',
                'start_lat' => $vd['start_lat'],
                'start_lng' => $vd['start_lng'],
                'end_lat' => $vd['end_lat'],
                'end_lng' => $vd['end_lng'],
            ]);

            \App\Models\VehicleLocation::create([
                'vehicle_id' => $vehicle->id,
                'lat' => $vd['start_lat'],
                'lng' => $vd['start_lng'],
                'speed' => 0.05,
                'heading' => 0 // To be calculated by simulator
            ]);
        }
    }
}
