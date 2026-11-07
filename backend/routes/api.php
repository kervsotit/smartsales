<?php

use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\DashboardController;
use App\Http\Controllers\Api\ForecastController;
use App\Http\Controllers\Api\ProductController;
use App\Http\Controllers\Api\SaleController;
use Illuminate\Support\Facades\Route;

Route::post('/login', [
    AuthController::class,
    'login',
])->middleware('throttle:5,1');

Route::middleware('auth:sanctum')->group(function () {
    Route::post('/logout', [
        AuthController::class,
        'logout',
    ]);

    Route::get('/user', [AuthController::class, 'user']);

    Route::apiResource('products', ProductController::class);

    Route::apiResource('sales', SaleController::class)
        ->only(['index', 'store', 'show']);

    Route::post('/sales/{sale}/void', [
        SaleController::class,
        'void',
    ]);

    Route::prefix('dashboard')->group(function () {
        Route::get('/summary', [
            DashboardController::class,
            'summary',
        ]);

        Route::get('/sales-performance', [
            DashboardController::class,
            'salesPerformance',
        ]);

        Route::get('/top-products', [
            DashboardController::class,
            'topProducts',
        ]);

        Route::get('/forecast', [
            DashboardController::class,
            'forecast',
        ]);

        Route::get('/darts-forecast', [
            ForecastController::class,
            'show',
        ]);

        Route::get('/recent-sales', [
            DashboardController::class,
            'recentSales',
        ]);
    });
});
