<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::table('vehicles', function (Blueprint $table) {
            $table->string('start_location')->nullable();
            $table->string('end_location')->nullable();
            $table->unsignedBigInteger('driver_id')->nullable();
            $table->integer('estimated_duration_mins')->default(0);
            $table->integer('delay_mins')->default(0);
            $table->timestamp('start_time')->nullable();
        });

        Schema::table('drivers', function (Blueprint $table) {
            $table->string('name')->after('user_id')->nullable();
            $table->unsignedBigInteger('vehicle_id')->nullable();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('tables', function (Blueprint $table) {
            //
        });
    }
};
