<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Department extends Model
{
    protected $connection = 'company_db'; // Use the external connection
    protected $primaryKey = 'department_id';
    protected $table = "department";

    protected $fillable = [
        'department_name',
    ];

    public function staff()
    {
        return $this->hasMany(Staff::class, "department_id");
    }

    public function jobs()
    {
        return $this->hasMany(Job::class, 'job_id');
    }
}
