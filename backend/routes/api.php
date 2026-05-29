<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\VehicleController;
use App\Http\Controllers\Api\LocationController;
use App\Http\Controllers\Api\DashboardController;
use App\Http\Controllers\Api\EntityController;
Route::post('/login', [AuthController::class, 'login']);
Route::post('/register', [AuthController::class, 'register']);

// Hardware/IoT endpoint (In real world, this might use a different auth like API keys)
// For now, we will leave it unprotected so we can easily test with curl/postman.
Route::post('/location', [LocationController::class, 'update']);

Route::middleware('auth:sanctum')->group(function () {
    Route::post('/logout', [AuthController::class, 'logout']);
    Route::get('/user', [AuthController::class, 'user']);
    Route::get('/fleet/live', [VehicleController::class, 'live']);
    Route::post('/vehicles', [VehicleController::class, 'store']);
    Route::delete('/vehicles/{id}', [VehicleController::class, 'destroy']);
    
    // New Dynamic Routes
    Route::get('/dashboard/stats', [DashboardController::class, 'stats']);
    Route::get('/users', [EntityController::class, 'users']);
    Route::get('/drivers', [EntityController::class, 'drivers']);
    Route::delete('/drivers/{id}', [EntityController::class, 'destroyDriver']);
    Route::get('/alerts', [EntityController::class, 'alerts']);
    Route::get('/trips', [EntityController::class, 'trips']);
    Route::get('/reports', [EntityController::class, 'reports']);
});
