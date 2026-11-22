<?php

use Illuminate\Support\Facades\Route;

use App\Http\Controllers\Api\AuthController;


Route::get('/', function () {
    return view('welcome');
});


Route::get('/test', function () {
    return response()->json([
        'test' => true
    ]);
});

Route::post('/login', [
    AuthController::class,
    'login',
])->middleware('throttle:5,1');