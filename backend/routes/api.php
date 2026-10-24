<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Api\ProductController;
use App\Http\Controllers\Api\SaleController;

Route::get('/user', function (Request $request) {
    return $request->user();
})->middleware('auth:sanctum');

Route::apiResource('products', ProductController::class);

Route::apiResource('sales', SaleController::class)->only(['index', 'store', 'show']);

Route::post('/sales/{sale}/void', [SaleController::class, 'void']);