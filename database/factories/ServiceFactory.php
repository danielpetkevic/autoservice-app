<?php

namespace Database\Factories;

use App\Models\Service;
use App\Models\ServiceCategory;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Service>
 */
class ServiceFactory extends Factory
{
    public const CATALOG = [
        'Routine maintenance' => [
            ['name' => 'Engine oil and filter change', 'description' => 'Drain the old engine oil and replace the oil filter.', 'price' => 60, 'duration' => 45],
            ['name' => 'Seasonal vehicle inspection', 'description' => 'Inspect fluids, tires, lights, brakes, and safety equipment.', 'price' => 80, 'duration' => 90],
        ],
        'Engine and transmission' => [
            ['name' => 'Timing belt inspection', 'description' => 'Inspect the timing belt system for wear and replacement needs.', 'price' => 75, 'duration' => 60],
        ],
        'Brakes and suspension' => [
            ['name' => 'Brake system inspection', 'description' => 'Inspect brake pads, discs, fluid, hoses, and braking performance.', 'price' => 40, 'duration' => 45],
            ['name' => 'Brake pad replacement', 'description' => 'Remove worn brake pads and install suitable new pads.', 'price' => 130, 'duration' => 120],
            ['name' => 'Suspension inspection', 'description' => 'Check shock absorbers, springs, control arms, and suspension joints.', 'price' => 50, 'duration' => 60],
        ],
        'Electrical systems' => [
            ['name' => 'Battery test and replacement', 'description' => 'Test the battery and charging system, replacing the battery if necessary.', 'price' => 100, 'duration' => 60],
        ],
        'Tires and wheels' => [
            ['name' => 'Wheel alignment', 'description' => 'Adjust wheel angles to improve tire wear and handling.', 'price' => 70, 'duration' => 90],
        ],
        'Diagnostics and air conditioning' => [
            ['name' => 'Computer diagnostics', 'description' => 'Scan vehicle control modules and identify stored fault codes.', 'price' => 35, 'duration' => 60],
            ['name' => 'Air conditioning service', 'description' => 'Test climate control and check refrigerant and cooling performance.', 'price' => 60, 'duration' => 90],
        ],
    ];

    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        $category = ServiceCategory::query()
            ->whereIn('name', array_keys(self::CATALOG))
            ->inRandomOrder()
            ->first();
        $categoryName = $category->name ?? $this->faker->randomElement(array_keys(self::CATALOG));
        $service = $this->faker->randomElement(self::CATALOG[$categoryName]);

        return [
            ...$service,
            'category_id' => $category?->id,
            'is_active' => $this->faker->boolean(90),
        ];
    }
}
