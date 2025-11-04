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
            'total_expected_invited_today' => Invitation::whereDate('expected_arrival_at', $today)->where("status", 'pending')->count(),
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

    public function guests(Request $request, string $search)
    {
        $request->validate([
            'search' => 'sometimes|string|min:2|max:255'
        ]);

        $query = Guest::query();

        if ($search) {
            $query->where(function ($q) use ($search) {
                $q->where('name', 'like', '%' . $search . '%')
                    ->orWhere('phone', 'like', '%' . $search . '%')
                    ->orWhere('company', 'like', '%' . $search . '%');
            });
        }

        $guests = $query->limit(50)->get(); // Add limit to prevent large datasets

        return response()->json([
            'success' => true,
            'data' => $guests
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

    public function createInvitation(Request $request)
    {
        try {
            $user = Staff::findOrFail($request->userId);

            if (!$user->canInviteGuests()) {
                return response()->json([
                    'error' => 'Unauthorized. Only WXO staff can create invitations.'
                ], 403);
            }

            $validated = $request->validate([
                'name' => 'required|string|max:255',
                'phone' => 'required|string|max:20',
                'company' => 'nullable|string|max:255',
                'purpose' => 'required|string|max:500',
                'invitee' => 'required|string|max:255',
                'expected_arrival_at' => 'nullable|date', // Consider adding this field
            ]);

            // Remove the dd() statement - it's preventing execution
            // dd($guest);

            // Find or create guest with validated data
            $guest = Guest::firstOrCreate(
                ['phone' => $validated['phone']],
                [
                    'name' => $validated['name'],
                    'company' => $validated['company'] ?? null,
                ]
            );

            // Create invitation
            $invitation = Invitation::create([
                'guest_id' => $guest->id,
                'purpose' => $validated['purpose'],
                'visit_type' => "invited",
                'invitee' => $validated['invitee'],
                'expected_arrival_at' => $validated['expected_arrival_at'] ?? now()->addHours(1), // Default to 1 hour from now
                'status' => 'pending',
                'created_by' => $user->userId,
            ]);

            // Generate QR code
            $qrCode = $invitation->generateQRCode();

            AuditTrailService::logCreateInvite($invitation->id, $user->userId);

            return response()->json([
                'message' => 'Invitation created successfully',
                'invitation' => $invitation->load('guest'),
                'qr_code' => $qrCode,
            ], 201);
        } catch (\Illuminate\Validation\ValidationException $e) {
            return response()->json([
                'error' => 'Validation failed',
                'details' => $e->errors()
            ], 422);
        } catch (\Exception $e) {
            return response()->json([
                'error' => 'Failed to create invitation',
                'message' => $e->getMessage()
            ], 500);
        }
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


    public function cancelInvitation(Request $request)
    {
        $user = Staff::findOrFail($request->userId);

        if (!$user->canInviteGuests()) {
            return response()->json(['error' => 'Unauthorized'], 403);
        }

        $invitation = Invitation::findOrFail($request->invitationId);
        $invitation->update(['status' => 'cancelled']);

        // AuditTrailService::logUpdate($invitation, "Cancelled invitation");
        AuditTrailService::logCancelInvite($invitation->id, $user->userId);

        return response()->json([
            'message' => 'Invitation cancelled successfully'
        ]);
    }

    public function invitations(int $userId)
    {
        $invitations = Invitation::whereIn('status', ["pending", "checked_in"])
            ->with(['guest'])
            ->orderBy('created_at', 'desc')
            ->paginate(20); // Use pagination instead of get()

        return response()->json([
            'success' => true,
            'data' => $invitations,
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
