<?php

namespace App\Http\Controllers;

use App\Http\Requests\StorePartRequest;
use App\Http\Requests\UpdatePartRequest;
use App\Models\Part;
use Gate;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Response;

class PartController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index(Request $request): Response
    {
        Gate::authorize('viewAny', Part::class);

        $search = trim((string) $request->query('search', ''));
        $parts = Part::query()
            ->when($search !== '', function ($query) use ($search) {
                $query->where(function ($query) use ($search) {
                    $query->where('name', 'like', "%{$search}%")
                        ->orWhere('sku', 'like', "%{$search}%");
                });
            })
            ->orderBy('name')
            ->paginate(12)
            ->withQueryString()
            ->through(fn (Part $part) => [
                ...$part->toArray(),
                'can' => [
                    'update' => Gate::allows('update', $part),
                    'delete' => Gate::allows('delete', $part),
                ],
            ]);

        return inertia('parts/index', [
            'parts' => $parts,
            'header' => 'listings.parts',
            'paragraph' => 'listings.parts_description',
            'filters' => ['search' => $search],
            'can' => [
                'create' => Gate::allows('create', Part::class),
            ],
        ]);
    }

    /**
     * Show the form for creating a new resource.
     */
    public function create(): Response
    {
        Gate::authorize('create', Part::class);

        return inertia('parts/create', [
            'header' => 'listings.add_part',
            'paragraph' => 'forms.part_description',
        ]);
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(StorePartRequest $request): RedirectResponse
    {
        Gate::authorize('create', Part::class);

        $validatedData = $request->validated();

        Part::create([
            ...$validatedData,
            'stock_quantity' => 1,
        ]);

        return redirect()
            ->route('parts.index')
            ->with('success', 'flash.part_created');
    }

    /**
     * Show the form for editing the specified resource.
     */
    public function edit(Part $part): Response
    {
        Gate::authorize('update', $part);

        return inertia('parts/edit', [
            'part' => $part,
        ]);
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(UpdatePartRequest $request, Part $part): RedirectResponse
    {
        Gate::authorize('update', $part);

        $part->update($request->validated());

        return redirect()
            ->route('parts.index')
            ->with('success', 'flash.part_updated');
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(Part $part): RedirectResponse
    {
        Gate::authorize('delete', $part);

        $part->delete();

        return redirect()
            ->route('parts.index')
            ->with('success', 'flash.part_deleted');
    }

    /**
     * Update the stock quantity of the specified resource.
     */
    public function updateStock(
        Request $request,
        Part $part
    ): RedirectResponse {
        Gate::authorize('update', $part);

        $validated = $request->validate([
            'action' => [
                'required_without:stock_quantity',
                Rule::in(['increment', 'decrement']),
            ],
            'stock_quantity' => [
                'required_without:action',
                'integer',
                'min:0',
                'max:1000',
            ],
        ]);

        if (array_key_exists('stock_quantity', $validated)) {
            $part->update([
                'stock_quantity' => $validated['stock_quantity'],
            ]);
        } elseif ($validated['action'] === 'increment') {
            $part->increment('stock_quantity');
        } else {
            $updated = Part::query()
                ->whereKey($part->id)
                ->where('stock_quantity', '>', 0)
                ->decrement('stock_quantity');

            if ($updated === 0) {
                return back()->with(
                    'error',
                    'errors.stock_negative'
                );
            }
        }

        return back()->with(
            'success',
            'flash.stock_updated'
        );
    }
}
