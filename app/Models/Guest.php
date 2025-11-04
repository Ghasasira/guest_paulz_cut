<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Guest extends Model
{
    protected $fillable = [
        'name',
        'phone',
        'company',
    ];


    public function visitations()
    {
        return $this->hasMany(Invitation::class);
    }
    // public function logs()
    // {
    //     return $this->hasMany(GuestLog::class);
    // }
}
