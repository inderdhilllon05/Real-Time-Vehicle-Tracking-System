<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;

class DashboardController extends Controller
{
    public function stats(Request $request)
    {
        $userId = $request->user()->id;
        $totalVehicles = \App\Models\Vehicle::where('user_id', $userId)->count();
        $activeVehicles = \App\Models\Vehicle::where('user_id', $userId)->where('status', 'active')->count();
        $idleVehicles = \App\Models\Vehicle::where('user_id', $userId)->where('status', 'idle')->count();
        $alertsCount = \App\Models\Alert::where('user_id', $userId)->count();

        // Generate dynamic chart data based on some random variance to simulate dynamic trips
        $chartData = [
            ['time' => '08:00', 'trips' => rand(10, 30)],
            ['time' => '10:00', 'trips' => rand(20, 50)],
            ['time' => '12:00', 'trips' => rand(15, 40)],
            ['time' => '14:00', 'trips' => rand(25, 60)],
            ['time' => '16:00', 'trips' => rand(20, 50)],
            ['time' => '18:00', 'trips' => rand(30, 70)],
        ];

        return response()->json([
            'total_fleet' => $totalVehicles,
            'active_moving' => $activeVehicles,
            'idle_parked' => $idleVehicles,
            'alerts' => $alertsCount,
            'chart_data' => $chartData
        ]);
    }
}
