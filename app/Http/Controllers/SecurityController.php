<?php
// app/Http/Controllers/SecurityController.php

namespace App\Http\Controllers;

use App\Models\Guest;
use App\Models\Invitation;
use App\Models\User;
use App\Services\AuditTrailService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Inertia\Inertia;
use Illuminate\Support\Str;

class SecurityController extends Controller
{

    public function home()
    {
        // List of guests currently on site
        $onSiteGuestsList = Invitation::where("status", "checked_in")
            ->with("guest")
            ->get();

        return Inertia::render('security/home/security-personnel-home', [
            'onSiteGuests' => $onSiteGuestsList,
        ]);
    }

    public function walkinReg(Request $request)
    {

        return Inertia::render("security/check-in/page", ["search_results" => []]);
    }

    public function scan()
    {
        // dd($invitation);
        return Inertia::render("security/scan/page");
    }

    public function fetchDetails(Request $request)
    {
        try {
            /** @var User $user */
            $user = Auth::user();

            if (!$user->canCheckInGuests()) {
                return response()->json(['error' => 'Unauthorized'], 403);
            }

            $request->validate([
                'qr_code' => 'required|string',
            ]);

            // dd($request->qr_code);

            $invitation = Invitation::where('qr_code', $request->qr_code)
                ->with('guest')
                ->first();

            if (!$invitation) {
                return back()->with(['error' => 'Invalid QR code.']);
            }

            if ($invitation->status === 'checked_out') {
                return back()->with(['error' => 'Guest already checked out.']);
            }

            if (!$invitation->isQRNotExpired()) {
                return back()->with(['error' => 'This QR code is expired.']);
            }

            // if (!$invitation->isQRValid()) {
            //     return back()->with(['error' => 'Invalid QR code.']);
            // }

            if ($invitation->status === 'cancelled') {
                return back()->with(['error' => 'Invitation was cancelled.']);
            }


            return Inertia::render("security/visit-details/page", ["invitation" => $invitation]);
        } catch (\Exception $e) {
            dd($e->getMessage());
            return back()->with(['error' => 'Failed to process registration.']);
        }
    }


    public function checkIn(Request $request, int $id)
    {
        try {
            /** @var User $user */
            $user = Auth::user();

            if (!$user->canCheckInGuests()) {
                return back()->with(['error' => 'You are not authorized to carryout that operation.']);
            }

            // dd($request->qr_code);

            $invitation = Invitation::find($id);


            AuditTrailService::logCheckIn($invitation->id, $user->id);

            $invitation->update([
                'status' => 'checked_in',
                'checked_in_at' => now(),
                'checked_in_by' => $user->id,
            ]);


            return redirect()->route('check.scan')->with(["success" => 'Guest checked in successfully']);
            //  Inertia::render("security/scan/page", ["msg" => 'Guest checked in successfully']);
        } catch (\Exception $e) {
            // dd($e->getMessage());
            return back()->with(['error' => 'Failed to process registration.']);
        }
    }

    public function checkOut(Request $request, int $id)
    {
        /** @var User $user */
        $user = Auth::user();

        if (!$user->canCheckInGuests()) {
            // return response()->json(['error' => 'Unauthorized'], 403);
            return back()->with(['error' => 'You are not authorized to carryout that operation.']);
        }

        $invitation = Invitation::find($id);

        if (!$invitation) {
            // return response()->json(['error' => 'Invalid QR code'], 404);
            return back()->with(['error' => 'Invalid QR code.']);
        }

        if ($invitation->status !== 'checked_in') {
            // return response()->json(['error' => 'Guest is not checked in'], 400);
            return back()->with(['error' => 'Guest is not checked in.']);
        }

        $invitation->update([
            'status' => 'checked_out',
            'checked_out_by' => $user->id,
            'checked_out_at' => now(),
        ]);

        AuditTrailService::logCheckOut($invitation->id, $user->id);

        return back()->with(["success" => 'Guest checked out successfully']);
        // Inertia::render("security/scan/page", ["msg" => 'Guest checked out successfully']);
    }

    public function registerWalkIn(Request $request)
    {
        try {
            /** @var User $user */
            $user = Auth::user();

            // dd($user->id);

            if (!$user->canCheckInGuests()) {
                // return response()->json(['error' => 'Unauthorized'], 403);
                return back()->with(['error' => 'You are not authorized to carryout that operation.']);
            }

            $request->validate([
                'name' => 'required|string|max:255',
                'phone' => 'required|string|max:20',
                'company' => 'nullable|string|max:255',
                'visit_purpose' => 'required|string|max:500',
            ]);

            // Create guest
            $guest = Guest::create([
                'name' => $request->name,
                'phone' => $request->phone,
                'company' => $request->company,
            ]);

            // Create immediate invitation and check in
            $invitation = Invitation::create([
                'guest_id' => $guest->id,
                'purpose' => $request->visit_purpose,
                'status' => 'checked_in',
                'created_by' => $user->id,
                'checked_in_at' => now(),
                'checked_in_by' => $user->id,
                'qr_code' => Str::random(32),
                'qr_expires_at' => now()->addHours(8), // Walk-ins expire sooner
            ]);

            AuditTrailService::logRegisterWalkin($invitation->id, $user->id);
            // AuditTrailService::logCreate($invitation, "Walk-in guest registered and checked in", $user->id);

            return redirect()->route('walk.in')->with(["success" => "Guest is authorized to enter the facility"]);
        } catch (\Exception $e) {
            // dd($e->getMessage());
            return back()->with(['error' => 'Failed to process registration.']);
        }
    }

    public function getActiveGuests()
    {
        /** @var User $user */
        $user = Auth::user();

        if (!$user->canCheckInGuests()) {
            return response()->json(['error' => 'Unauthorized'], 403);
        }

        $activeGuests = Invitation::with(['guest', 'checkedInBy'])
            ->where('status', 'checked_in')
            ->orderBy('checked_in_at', 'desc')
            ->get();

        return response()->json([
            'active_guests' => $activeGuests,
            'count' => $activeGuests->count(),
        ]);
    }
}
