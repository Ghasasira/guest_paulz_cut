<?php
// app/Http/Controllers/AdminController.php

namespace App\Http\Controllers;

use App\Models\AuditTrail;
use App\Models\Guest;
use App\Models\Invitation;
use App\Models\User;
use App\Services\AuditTrailService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;

class AdminController extends Controller
{
    public function auditTrails(Request $request)
    {
        /** @var User $user */
        $user = Auth::user();

        // Only allow admins or supervisors
        if (!$user->isSupervisor()) {
            return response()->json(['error' => 'Unauthorized'], 403);
        }

        $filters = $request->only(['user_id', 'action', 'model_type', 'date_from', 'date_to']);
        // $logs = AuditTrailService::getLogs($filters);

        return response()->json([
            // 'audit_trails' => $logs,
            'filters' => $filters,
        ]);
    }

    public function getAllGuests()
    {
        /** @var User $user */
        $user = Auth::user();

        if (!$user->isSupervisor()) {
            return response()->json(['error' => 'Unauthorized'], 403);
        }

        $guests = Guest::with(['visitations'])
            ->orderBy('created_at', 'desc')
            ->paginate(20);

        return response()->json([
            'guests' => $guests,
        ]);
    }

    public function getAllInvitations(Request $request)
    {
        /** @var User $user */
        $user = Auth::user();

        if (!$user->isSupervisor()) {
            return response()->json(['error' => 'Unauthorized'], 403);
        }

        $invitations = Invitation::with(['guest', 'invitedBy', 'checkedInBy', 'checkedOutBy'])
            ->orderBy('created_at', 'desc')
            ->paginate(20);

        return response()->json([
            'invitations' => $invitations,
        ]);
    }

    public function getGuestHistory($guestId)
    {
        /** @var User $user */
        $user = Auth::user();

        if (!$user->isSupervisor()) {
            return response()->json(['error' => 'Unauthorized'], 403);
        }

        $guest = Guest::with(['visitations' => function ($query) {
            $query->orderBy('created_at', 'desc');
        }, 'visitations.checkedInBy', 'visitations.checkedOutBy'])
            ->findOrFail($guestId);

        return response()->json([
            'guest' => $guest,
            'visit_count' => $guest->visitations->count(),
        ]);
    }

    public function systemStats()
    {
        /** @var User $user */
        $user = Auth::user();

        if (!$user->isSupervisor()) {
            return response()->json(['error' => 'Unauthorized'], 403);
        }

        $today = now()->format('Y-m-d');

        return response()->json([
            'stats' => [
                'total_guests' => Guest::count(),
                'total_invitations' => Invitation::count(),
                'invitations_today' => Invitation::whereDate('created_at', $today)->count(),
                'active_in_park' => Invitation::where('status', 'checked_in')->count(),
                'audit_logs_count' => AuditTrail::count(),
            ],
            'invitation_statuses' => [
                'pending' => Invitation::where('status', 'pending')->count(),
                'approved' => Invitation::where('status', 'approved')->count(),
                'checked_in' => Invitation::where('status', 'checked_in')->count(),
                'checked_out' => Invitation::where('status', 'checked_out')->count(),
                'cancelled' => Invitation::where('status', 'cancelled')->count(),
            ]
        ]);
    }
}
