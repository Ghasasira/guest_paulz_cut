<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Api\WorkxoController;

Route::get('/user', function (Request $request) {
    return $request->user();
})->middleware('auth:sanctum');

// Route::middleware(['auth:sanctum'])->group(function () {
// Dashboard & Overview

Route::get('/workxo/dashboard', [WorkxoController::class, 'index']);
Route::get('/workxo/calender', [WorkxoController::class, 'listVisitations']);

// Guest Management
Route::get('/workxo/guests/search/{search}', [WorkxoController::class, 'guests']);
Route::get('/workxo/guests/on-site', [WorkxoController::class, 'onSiteGuests']);

// Invitation Management
Route::post('/workxo/invitations', [WorkxoController::class, 'createInvitation']);
Route::get('/workxo/invitations/{userId}', [WorkxoController::class, 'invitations']);
Route::get('/workxo/invitations/{invitationId}/show', [WorkxoController::class, 'getInvitation']);
Route::post('/workxo/invitations/cancel', [WorkxoController::class, 'cancelInvitation']);

    // Additional suggested routes
    // Route::post('/workxo/invitations/check-in', [WorkxoController::class, 'checkIn']);
    // Route::post('/workxo/invitations/check-out', [WorkxoController::class, 'checkOut']);
// });
