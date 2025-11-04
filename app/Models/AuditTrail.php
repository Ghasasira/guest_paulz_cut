<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class AuditTrail extends Model
{
    protected $fillable = [
        'user_id',
        "action",
        'user_type',
        'description',
        'modelId'
    ];

    protected $casts = [
        'created_at' => 'datetime',
    ];


    public function staff()
    {
        return $this->hasMany(Staff::class, 'user_id');
    }

    public function user()
    {
        return $this->hasMany(User::class, 'user_id');
    }
}
