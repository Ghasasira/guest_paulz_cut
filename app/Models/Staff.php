<?php

namespace App\Models;

// use Illuminate\Contracts\Auth\MustVerifyEmail;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Tymon\JWTAuth\Contracts\JWTSubject;
use Laravel\Fortify\TwoFactorAuthenticatable;
use Laravel\Jetstream\HasProfilePhoto;
use Laravel\Sanctum\HasApiTokens;

class Staff extends Authenticatable implements JWTSubject
{
    use Notifiable;

    /** @use HasFactory<\Database\Factories\UserFactory> */
    use HasFactory;
    use Notifiable;
    // use HasFactory, Notifiable;

    protected $connection = 'company_db'; // Use the external connection
    protected $table = 'users';
    protected $primaryKey = 'userId';

    /**
     * The attributes that are mass assignable.
     *
     * @var array<int, string>
     */
    protected $fillable = [
        'firstName',
        'lastName',
        'username',
        'password',
        'job_id',
        "id_no",
        "department_id",
        "job_id",
        "group_id",
        "accountStatus",
        "address",
        "primaryTelephone",
        "secondaryTelephone",
        "secondaryEmail",
        "DOB",
        "classification_name",
        //'is_staff',
    ];

    /**
     * The attributes that should be hidden for serialization.
     *
     * @var array<int, string>
     */
    protected $hidden = [
        'password',
        'remember_token',
        'two_factor_recovery_codes',
        'two_factor_secret',
        "group_id",
        // "accountStatus",
        "address",
        "primaryTelephone",
        "secondaryTelephone",
        "secondaryEmail",
        "DOB",
    ];

    /**
     * The attributes that should be cast.
     *
     * @var array<string, string>
     */
    protected $casts = [
        'email_verified_at' => 'datetime',
    ];

    /**
     * The accessors to append to the model's array form.
     *
     * @var array<int, string>
     */

    // public function jwtToken()
    // {
    //     return $this->hasMany(jwtToken::class, 'userId');
    // }

    public function job()
    {
        return $this->belongsTo(Job::class, 'job_id');
    }

    public function department()
    {
        return $this->belongsTo(Department::class, 'department_id');
    }

    public function isSupervisor()
    {
        return ($this->classification_name === 'tmt' || $this->classification_name === 'exco' || $this->classification_name === 'smt');
    }

    /**
     * Get the identifier that will be stored in the subject claim of the JWT.
     *
     * @return mixed
     */
    public function getJWTIdentifier()
    {
        return $this->getKey();
    }

    /**
     * Return a key value array, containing any custom claims to be added to the JWT.
     *
     * @return array
     */
    public function getJWTCustomClaims()
    {
        return [];
    }

    public function invitations()
    {
        return $this->hasMany(Invitation::class);
    }

    public function checkedInGuests()
    {
        return $this->hasMany(Guest::class, 'checked_in_by');
    }

    public function staffName()
    {
        return $this->firstName . ' ' . $this->lastName;
    }

    public function canApproveInvitations()
    {
        return strtolower($this->job->job_name) === 'wxo';
    }

    public function canInviteGuests()
    {
        return strtolower($this->accountStatus) === 'active';
    }

    public function canCheckInGuests()
    {
        return in_array(strtolower($this->accountStatus), ['active']);
    }
}
