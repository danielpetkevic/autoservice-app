<?php

namespace App\Http\Controllers;

use App\Services\Dashboard\AdminDashboardService;
use App\Services\Dashboard\ClientDashboardService;
use App\Services\Dashboard\MechanicDashboardService;
use Illuminate\Http\Request;
use Inertia\Response;

class DashboardController extends Controller
{
    public function index(
        Request $request,
        AdminDashboardService $adminDashboardService,
        MechanicDashboardService $mechanicDashboardService,
        ClientDashboardService $clientDashboardService
    ): Response {
        $user = $request->user();

        if ($user->hasRole('admin')) {
            return inertia(
                'dashboard/admin',
                $adminDashboardService->getData()
            );
        }

        if ($user->hasRole('mechanic')) {
            return inertia('dashboard/mechanic', $mechanicDashboardService->getData($user));
        }

        if ($user->hasRole('client')) {
            return inertia('dashboard/client', $clientDashboardService->getData($user));
        }

        abort(403);
    }
}
