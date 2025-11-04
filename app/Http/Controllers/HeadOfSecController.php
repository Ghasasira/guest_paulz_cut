<?php
// app/Http/Controllers/HeadOfSecController.php

namespace App\Http\Controllers;

use App\Models\Invitation;
use App\Models\User;
use App\Services\AuditTrailService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Hash;
use Inertia\Inertia;
use Carbon\Carbon;

class HeadOfSecController extends Controller
{

    public function dashboard()
    {
        $user = Auth::user();

        if ($user->role == "security personnel") {
            return redirect()->route('securitypersonel.home');
        }
        $today = Carbon::today();

        // All guests currently on site (checked in but not checked out)
        $onSiteGuests = Invitation::where("status", "checked_in")->count();

        // Guests who were invited (not walk-ins) and are currently checked in
        $invitedReceivedGuests = Invitation::where("status", "checked_in")
            ->where("visit_type", "invited")
            ->count();

        // Guests expected to arrive today (status should be 'pending' or 'expected')
        $expectedGuests = Invitation::where("status", "pending")
            ->whereDate('expected_arrival_at', $today)
            ->count();

        // Total guests who checked in today
        $totalTodayGuests = Invitation::whereDate('checked_in_at', $today)->count();

        // List of expected guests for today
        $expectedGuestsList = Invitation::where("status", "pending")
            ->whereDate("expected_arrival_at", $today)
            ->with("guest")
            ->get();

        // List of guests currently on site
        $onSiteGuestsList = Invitation::where("status", "checked_in")
            ->with("guest")
            ->get();

        return Inertia::render('security/dashboard/page', [
            'onSiteGuests' => $onSiteGuests,
            'invitedReceivedGuests' => $invitedReceivedGuests,
            'expectedGuests' => $expectedGuests,
            'totalTodayGuests' => $totalTodayGuests,
            'expectedGuestsList' => $expectedGuestsList,
            'onSiteGuestsList' => $onSiteGuestsList,
        ]);
    }

    public function securityPersonnelMgt()
    {
        $user = Auth::user();

        if ($user->role == "security personnel") {
            abort(401, 'Unauthorized access');
            // return response()->view('errors.401', [], 401);
        }
        $sec_personnel = User::where('role', "security personnel")->get();
        // dd($sec_personnel);
        return Inertia::render('security/dashboard/security-personnel-mgt', ["users" => $sec_personnel]);
    }

    public function registerSecurityPersonnel(Request $request)
    {
        /** @var User $user */
        $user = Auth::user();

        if (!$user->isHOS()) {
            abort(401, 'Unauthorized access');
        }

        $request->validate([
            'name' => 'required|string|max:255',
            'email' => 'required|string|email|max:255|unique:users',
            'role' => 'required|string|in:security personnel',
            'password' => 'required|string|min:8|confirmed',
        ]);

        $user = User::create([
            'name' => $request->name,
            'email' => $request->email,
            'role' => $request->role,
            'password' => Hash::make($request->password),
            'is_active' => true,
        ]);

        AuditTrailService::logCreateSecurityPersonnel($user->id, $user->id);

        return redirect()->back()->with('success', 'User created successfully.');
    }
    /* The line `return response()->view('errors.401', [], 401);` in the `securityPersonnelMgt`
method of the `HeadOfSecController` is returning a response that renders a specific view
named 'errors.401' with a status code of 401 (Unauthorized). */

    public function updateDetails(Request $request, int $id)
    {
        /** @var User $user */
        $user = Auth::user();

        if (!$user->isHOS()) {
            abort(401, 'Unauthorized access');
        }

        $request->validate([
            'name' => 'required|string|max:255',
            'email' => 'required|string|email|max:255',
            'role' => 'required|string|in:security personnel',
            'password' => 'nullable|string|min:8|confirmed',
        ]);

        $secPersonnel = User::findOrFail($id);

        $updateData = [
            'name' => $request->name,
            'email' => $request->email,
            'role' => $request->role,
        ];

        if ($request->filled('password')) {
            $updateData['password'] = Hash::make($request->password);
        }

        $secPersonnel->update($updateData);

        AuditTrailService::logUpdateSecurityPersonnel($secPersonnel->id, $user->id);

        return redirect()->back()->with('success', 'User updated successfully.');
    }

    public function toggleStatus(int $id)
    {
        /** @var User $user */
        $user = Auth::user();

        if (!$user->isHOS()) {
            // return response()->json(['error' => 'Unauthorized'], 403);
            return abort(401, 'Unauthorized access');
        }

        $secPersonnel = User::findOrFail($id);

        $secPersonnel->update([
            'is_active' => !$user->is_active,
        ]);

        AuditTrailService::logSecurityPersonnelStatusToggle($secPersonnel->id, $user->id);

        return redirect()->back()->with('success', 'User status updated successfully.');
    }

    public function getDailyReport(Request $request)
    {
        /** @var User $user */
        $user = Auth::user();

        if (!$user->isHOS()) {
            // return response()->json(['error' => 'Unauthorized'], 403);
            return abort(401, 'Unauthorized access');
        }

        $date = $request->get('date', now()->format('Y-m-d'));

        $guests = Invitation::with(['guest', 'checkedInBy', 'checkedOutBy'])
            ->whereDate('created_at', $date)
            ->orderBy('created_at', 'desc')
            ->get();

        return response()->json([
            'date' => $date,
            'guests' => $guests,
            'summary' => [
                'total' => $guests->count(),
                'checked_in' => $guests->where('status', 'checked_in')->count(),
                'checked_out' => $guests->where('status', 'checked_out')->count(),
                'pending' => $guests->where('status', 'pending')->count(),
                'cancelled' => $guests->where('status', 'cancelled')->count(),
            ]
        ]);
    }
}
