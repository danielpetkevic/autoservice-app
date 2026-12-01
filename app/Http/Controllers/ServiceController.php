<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreServiceRequest;
use App\Http\Requests\UpdateServiceRequest;
use App\Models\Service;
use App\Models\ServiceCategory;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use Inertia\Response;

class ServiceController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index(Request $request): Response
    {
        Gate::authorize('viewActive', Service::class);
        Gate::authorize('viewInactive', Service::class);

        $search = trim((string) $request->query('search', ''));
        $services = Service::query()
            ->with('serviceCategory')
            ->when($search !== '', function ($query) use ($search) {
                $query->where(function ($query) use ($search) {
                    $query->where('name', 'like', "%{$search}%")
                        ->orWhere('description', 'like', "%{$search}%")
                        ->orWhereHas('serviceCategory', function ($query) use ($search) {
                            $query->where('name', 'like', "%{$search}%")
                                ->orWhere('description', 'like', "%{$search}%");
                        });
                });
            })
            ->orderBy('name')
            ->paginate(12)
            ->withQueryString()
            ->through(fn (Service $service) => [
                ...$service->toArray(),
                'can' => [
                    'update' => Gate::allows('update', $service),
                    'delete' => Gate::allows('delete', $service),
                ],
            ]);

        return inertia('services/index', [
            'services' => $services,
            'categories' => ServiceCategory::query()
                ->orderBy('name')
                ->get(['id', 'name']),

            'header' => 'listings.services',
            'paragraph' => 'listings.services_description',
            'filters' => ['search' => $search],
            'can' => [
                'create' => Gate::allows('create', Service::class),
            ],
        ]);
    }

    /**
     * Show the form for creating a new resource.
     */
    public function create(): Response
    {
        Gate::authorize('create', Service::class);

        return inertia('services/create', [
            'categories' => ServiceCategory::query()
                ->orderBy('name')
                ->get(['id', 'name']),
        ]);
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(StoreServiceRequest $request): RedirectResponse
    {
        Gate::authorize('create', Service::class);

        Service::create($request->validated());

        return redirect()
            ->route('services.index')
            ->with('success', 'flash.service_created');
    }

    /**
     * Show the form for editing the specified resource.
     */
    public function edit(Service $service): Response
    {
        Gate::authorize('update', $service);

        return inertia('services/edit', [
            'service' => $service,
            'categories' => ServiceCategory::query()
                ->orderBy('name')
                ->get(['id', 'name']),
        ]);
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(UpdateServiceRequest $request, Service $service): RedirectResponse
    {
        Gate::authorize('update', $service);

        $service->update($request->validated());

        return redirect()
            ->route('services.index')
            ->with('success', 'flash.service_updated');
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(Service $service): RedirectResponse
    {
        Gate::authorize('delete', $service);

        if (
            $service->appointments()->exists() ||
            $service->services()->exists()
        ) {
            return back()->with(
                'error',
                'errors.service_in_use'
            );
        }

        $service->delete();

        return redirect()
            ->route('services.index')
            ->with('success', 'flash.service_deleted');
    }

    /**
     * Toggle the active status of a service.
     */
    public function toggleActive(
        Request $request,
        Service $service
    ): RedirectResponse {
        Gate::authorize('update', $service);

        $validated = $request->validate([
            'is_active' => ['required', 'boolean'],
        ]);

        $service->update([
            'is_active' => $validated['is_active'],
        ]);

        return back()->with(
            'success',
            'flash.service_status_updated'
        );
    }
}
