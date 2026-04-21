<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Guest;
use App\Models\Staff;
use App\Models\Invitation;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;
use Carbon\Carbon;
use Illuminate\Support\Str;
use App\Services\AuditTrailService;
use Illuminate\Support\Facades\DB;

class GuestController extends Controller
{

    public function invitations(int $userId)
    {
        $invitations = Invitation::whereIn('status', ["pending", "checked_in"])->where('created_by', $userId)
            ->with(['guest'])
            ->orderBy('created_at', 'desc')
            ->paginate(30); // Use pagination instead of get()

        return response()->json([
            'success' => true,
            'data' => $invitations,
        ]);
    }

    public function createInvitation(Request $request)
    {
        try {
            $user = Staff::findOrFail($request->userId);

            if (!$user->canInviteGuests()) {
                return response()->json([
                    'error' => 'Unauthorized. Only active staff can create invitations.'
                ], 403);
            }

            $validated = $request->validate([
                'name' => 'required|string|max:255',
                'phone' => 'required|string|max:20',
                'company' => 'nullable|string|max:255',
                'purpose' => 'required|string|max:500',
                // 'invitee' => 'required|string|max:255',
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
                'invitee' => $user->staffName(),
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
}
