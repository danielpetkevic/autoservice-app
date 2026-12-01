<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('repair_parts', function (Blueprint $table) {
            $table->id();

            $table->foreignId('repair_order_id')
                ->constrained()
                ->cascadeOnDelete();

            $table->foreignId('part_id')
                ->constrained()
                ->restrictOnDelete();

            $table->unsignedInteger('quantity')->default(1);

            $table->timestamps();

            $table->unique(['repair_order_id', 'part_id']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('repair_parts');
    }
};
