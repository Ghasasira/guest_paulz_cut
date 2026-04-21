<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Carbon;
use Illuminate\Support\Str;

class Invitation extends Model
{
    protected $fillable = [
        'guest_id',
        'purpose',
        'visit_type',
        "invitee",
        'status',
        'host',
        'qr_code',
        'qr_expires_at',
        'created_by',
        'checked_in_at',
        'expected_arrival_at',
        'checked_out_at',
        'checked_in_by',
        'checked_out_by'
        // 'notes',
        // 'security_notes',
        // 'checked_in_by',
    ];

    protected $hidden = [
        'created_at',
        'updated_at'
    ];

    protected $casts = [
        'checked_in_at' => 'datetime:Y-m-d H:i:s',
        'checked_out_at' => 'datetime:Y-m-d H:i:s',
        'qr_expires_at' => 'datetime:Y-m-d H:i:s',
        'expected_arrival_at' => 'datetime:Y-m-d H:i:s',
    ];

    public function guest()
    {
        return $this->belongsTo(Guest::class,);
    }

    public function invitedBy()
    {
        return $this->belongsTo(Staff::class, 'invited_by', 'userId');
    }

    public function checkedInBy()
    {
        return $this->belongsTo(User::class, 'checked_in_by');
    }

    public function checkedOutBy()
    {
        return $this->belongsTo(User::class, 'check_out_by');
    }
    public function generateQRCode()

    {
        $this->qr_code = Str::random(32);
        if ($this->expected_arrival_at != null) {
            $this->qr_expires_at = $this->expected_arrival_at->addDays(1);
        } else {
            $this->qr_expires_at = Carbon::now()->addDays(1);
        }
        $this->save();

        return $this->qr_code;
    }

    public function isQRValid()
    {
        return $this->qr_code &&
            $this->qr_expires_at &&
            $this->qr_expires_at->isFuture() &&
            in_array($this->status, ['approved', 'pending', 'checked_in']);
    }

    public function isQRNotExpired()
    {
        return $this->qr_code &&
            $this->qr_expires_at->isFuture();
    }

    public function checkIn(User $user)
    {
        $this->update([
            'status' => 'checked_in',
            'checked_in_at' => Carbon::now(),
            'checked_in_by' => $user->id,
        ]);

        $this->logs()->create([
            'user_id' => $user->id,
            'action' => 'checked_in',
            'notes' => 'Guest checked in',
        ]);
    }

    public function checkOut(User $user)
    {
        $this->update([
            'status' => 'checked_out',
            'checked_out_at' => Carbon::now(),
        ]);

        $this->logs()->create([
            'user_id' => $user->id,
            'action' => 'checked_out',
            'notes' => 'Guest checked out',
        ]);
    }

    public function getStatusColorAttribute()
    {
        return match ($this->status) {
            'pending' => 'yellow',
            'approved' => 'green',
            'checked_in' => 'green',
            'checked_out' => 'gray',
            'cancelled' => 'red',
            'expired' => 'red',
            default => 'gray',
        };
    }

    public function getVisitDurationAttribute()
    {
        if ($this->checked_in_at && $this->checked_out_at) {
            return $this->checked_in_at->diffInMinutes($this->checked_out_at);
        }
        return null;
    }
}
