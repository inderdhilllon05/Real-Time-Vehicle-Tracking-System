<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;

class EntityController extends Controller
{
    public function users(Request $request)
    {
        return response()->json([$request->user()]);
    }

    public function drivers(Request $request)
    {
        $drivers = \App\Models\Driver::where('user_id', $request->user()->id)->with('vehicle')->get();
        $formatted = $drivers->map(function ($d) {
            return [
                'id' => $d->id,
                'name' => $d->name,
                'license' => $d->license_number,
                'vehicle_id' => $d->vehicle ? 'v' . $d->vehicle->id : 'Unassigned',
                'status' => 'active'
            ];
        });
        return response()->json($formatted);
    }

    public function destroyDriver(Request $request, $id)
    {
        $driver = \App\Models\Driver::where('user_id', $request->user()->id)->findOrFail($id);
        
        // Unassign from vehicle if any
        if ($driver->vehicle_id) {
            \App\Models\Vehicle::where('id', $driver->vehicle_id)->update(['driver_id' => null]);
        }
        
        $driver->delete();
        return response()->json(['message' => 'Driver deleted successfully']);
    }

    public function alerts(Request $request)
    {
        $alerts = \App\Models\Alert::where('user_id', $request->user()->id)
            ->with('vehicle')
            ->orderBy('created_at', 'desc')->take(20)->get();
            
        $formatted = $alerts->map(function ($alert) {
            return [
                'id' => $alert->id,
                'type' => $alert->type,
                'vehicle' => $alert->vehicle ? $alert->vehicle->name : 'Unknown',
                'time' => $alert->created_at->diffForHumans(),
                'message' => $alert->message
            ];
        });
        return response()->json($formatted);
    }

    public function trips(Request $request)
    {
        // Generate trip history based on user's current vehicles
        $vehicles = \App\Models\Vehicle::where('user_id', $request->user()->id)->get();
        $trips = $vehicles->map(function ($v) {
            $totalMins = $v->estimated_duration_mins + $v->delay_mins;
            $durationStr = $totalMins > 0 ? "{$totalMins} mins" : "Calculating...";
            if ($v->delay_mins > 0) {
                $durationStr .= " (+{$v->delay_mins}m delay)";
            }

            return [
                'id' => $v->id,
                'vehicle' => $v->name,
                'start' => $v->start_location ?: ($v->start_lat . ', ' . $v->start_lng),
                'end' => $v->end_location ?: ($v->end_lat . ', ' . $v->end_lng),
                'distance' => 'Auto-calculated',
                'duration' => $durationStr,
                'status' => $v->status
            ];
        });
        return response()->json($trips);
    }

    public function reports(Request $request)
    {
        return response()->json([
            ['id' => 1, 'name' => 'Weekly Fuel Usage', 'date' => now()->subDays(1)->toDateString(), 'status' => 'Generated'],
            ['id' => 2, 'name' => 'Driver Performance', 'date' => now()->subDays(2)->toDateString(), 'status' => 'Generated'],
        ]);
    }
}
