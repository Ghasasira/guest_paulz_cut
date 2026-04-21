<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Guest;
use App\Models\Invitation;
use App\Models\Staff;
use App\Services\AuditTrailService;
use Illuminate\Http\Request;
use Carbon\Carbon;
use Illuminate\Support\Facades\DB;

class WorkxoController extends Controller
{
    public function index()
    {
        $today = Carbon::today();

        $stats = [
            'total_today' => Invitation::whereDate('checked_in_at', $today)->whereIn("status", ['checked_in', "checked_out"])->count(),
            'total_expected_invited_today' => Invitation::whereDate('expected_arrival_at', $today)->whereIn("status", ['pending', 'checked_in', "checked_out"])->count(),
            'checked_in' => Invitation::where('status', 'checked_in')->count(),
            'pending' => Invitation::whereDate('expected_arrival_at', $today)->where('status', 'pending')->count(),
            // 'pending_invites' => Invitation::where('status', 'pending')->count(),
            'checked_out' => Invitation::whereDate('checked_in_at', $today)->where('status', 'checked_out')->count(),
            'checked_in_invited_today' => Invitation::whereDate('expected_arrival_at', $today)->whereIn("status", ['checked_in', "checked_out"])->count(),
        ];

        $recent_visitors = Invitation::whereDate('checked_in_at', $today)->whereIn('status', ['checked_in', 'checked_out'])
            ->with(['checkedInBy', 'guest'])
            ->latest()
            ->take(20)
            ->get();

        // Get scheduled/approved invitations for calendar
        $scheduled_invitations = Invitation::whereDate('expected_arrival_at', $today)->whereIn('status', ['approved', 'pending'])
            ->with(['guest',])
            ->orderBy('expected_arrival_at')
            ->get()
            ->map(function ($invitation) {
                return [
                    'id' => $invitation->id,
                    'guest' => $invitation->guest->name,
                    'start' => $invitation->expected_arrival_at->format('Y-m-d H:i:s'),
                    'status' => $invitation->status,
                    'purpose' => $invitation->purpose,
                    // 'invited_by' => $invitation->invitedBy->firstName . $invitation->invitedBy->lastName ?? 'Unknown',
                ];
            });

        // dd($scheduled_invitations);

        return response()->json([
            'success' => true,
            'data' => [
                'stats' => $stats,
                'recent_visitors' => $recent_visitors,
                'scheduled_invitations' => $scheduled_invitations,
            ],
        ]);
    }

    public function onSiteGuests(Request $request)
    {
        $visitions = Invitation::where('status', "checked_in")
            ->with(['checkedInBy', 'guest'])
            ->latest()
            ->get();

        return response()->json([
            'success' => true,
            'data' => $visitions,
        ]);
    }

    public function getInvitation(Request $request, int $id)
    {
        // $user = Staff::findOrFail($request->userId);

        // if (!$user->canInviteGuests()) {
        //     return response()->json(['error' => 'Unauthorized'], 403);
        // }

        $invitation = Invitation::with(['guest', 'invitedBy', "checkedInBy"])
            ->findOrFail($id);

        return response()->json([
            'invitation' => $invitation,
            'qr_valid' => $invitation->isQRValid(),
        ]);
    }

    public function listVisitations(Request $request)
    {
        $days = 30; // Default to 20 days if not specified

        $today = Carbon::now();
        $startDate = $today->copy()->subDays($days)->startOfDay();
        $endDate = $today->copy()->addDays($days)->endOfDay();

        $visitations = Invitation::with('guest')
            ->where(function ($query) {
                $query->whereNotIn('status', ['cancelled'])
                    ->whereNotNull('expected_arrival_at')
                    ->orWhereNotNull('checked_in_at');
            })
            ->whereBetween(DB::raw('COALESCE(expected_arrival_at, checked_in_at)'), [$startDate, $endDate])
            ->orderByRaw('COALESCE(expected_arrival_at, checked_in_at) ASC')
            ->get();

        // Transform the data to include only the required fields
        $formattedVisitations = $visitations->map(function ($visitation) {
            return [
                'visitation_id' => $visitation->id,
                'guest_name' => $visitation->guest->name ?? null, // Assuming guest has a 'name' field
                'purpose' => $visitation->purpose,
                'expected_arrival_at' => $visitation->expected_arrival_at,
                'checked_in_at' => $visitation->checked_in_at,
                'checked_out_at' => $visitation->checked_out_at,
                'visit_type' => $visitation->visit_type,
                'status' => $visitation->status,
            ];
        });

        return response()->json([
            'success' => true,
            'data' => $formattedVisitations,
            'meta' => [
                'date_range' => [
                    'start' => $startDate->toDateTimeString(),
                    'end' => $endDate->toDateTimeString(),
                ],
                'total' => $visitations->count()
            ]
        ]);
    }
}
