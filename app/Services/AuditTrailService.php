<?php
// app/Services/AuditTrailService.php

namespace App\Services;

use App\Models\AuditTrail;
use App\Models\User;
use Illuminate\Database\Eloquent\Model;

class AuditTrailService
{
    public static function log(
        $action,
        $userType = null,
        $description = null,
        $userId = null,
        $modelId = null
    ) {
        return AuditTrail::create([
            'user_id' => $userId,
            'action' => $action,
            'user_type' => $userType,
            'description' => $description,
            'modelId' => $modelId
        ]);
    }

    public static function logCheckIn(int $invitation, int $userId)
    {
        return self::log(
            'check_in',
            'security',
            'Guest checked in for invitation ' . $invitation,
            $userId,
            $invitation
        );
    }

    public static function logCheckOut(int $invitation, int $userId)
    {
        return self::log(
            'check_out',
            "security",
            'Guest checked out from invitation ' . $invitation,
            $userId,
            $invitation
        );
    }

    public static function logCreateInvite(int $invitation, int $userId)
    {
        return self::log(
            'create_invite',
            'staff',
            'Created invitation for ' . $invitation,
            $userId,
            $invitation
        );
    }

    public static function logCancelInvite(int $invitation, int $userId)
    {
        return self::log(
            'cancel_invite',
            'staff',
            'Cancelled invitation for ' . $invitation,
            $userId,
            $invitation
        );
    }

    public static function logRegisterWalkin(int $invitation, int $userId)
    {
        return self::log(
            'register_walkin',
            'security',
            'Registered walk-in guest: ' . $invitation,
            $userId,
            $invitation
        );
    }

    public static function logCreateSecurityPersonnel(int $user, int $userId)
    {
        return self::log(
            'create_security_personnel',
            'security',
            'Created security personnel: ' . $user,
            $userId,
            $user
        );
    }

    public static function logSecurityPersonnelStatusToggle(int $user, int $userId)
    {
        return self::log(
            'status_toggle_security_personnel',
            "security",
            'Security personnel status changed: ' . $user,
            $userId,
            $user
        );
    }

    public static function logUpdateSecurityPersonnel(int $user, int $userId)
    {
        return self::log(
            'update_security_personnel',
            "security",
            'Updated security personnel data: ' . $user,
            $userId,
            $user
        );
    }
}
