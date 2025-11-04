<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Inertia\Inertia;
use Illuminate\Support\Facades\Auth;

class DashboardController extends Controller
{
    public function dashboard()
    {
        $user = Auth::user();

        if ($user->role == "admin") {
            return Inertia::render('dashboard');
        } else if ($user->role == "head of security") {
            return redirect()->route('sec.dashboard');
        } else {
            return redirect()->route('securitypersonel.home');
        }
    }
}
