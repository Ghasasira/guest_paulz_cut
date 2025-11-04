<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Job extends Model
{
    protected $connection = 'company_db'; // Use the external connection
    protected $primaryKey = 'job_id';
    protected $table = 'job';

    protected $fillable = [
        'department_id',
        'job_name',

    ];

    public function staff()
    {
        return $this->hasMany(Staff::class, 'job_id');
    }

    public function department()
    {
        return $this->belongsTo(Department::class, 'department_id');
    }
}
