<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Product;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class ProductController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index()
{
    $startOfYear = now()->startOfYear();

    $completedSales = fn ($query) =>
        $query->whereHas('sale', fn ($sale) =>
            $sale->completed()
                ->where('created_at', '>=', $startOfYear)
        );

    return Product::query()
        ->withSum(
            ['saleItems as units_ytd' => $completedSales],
            'quantity'
        )
        ->withSum(
            ['saleItems as revenue_ytd' => $completedSales],
            'line_total'
        )
        ->orderBy('name')
        ->paginate(10);
}

    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request): JsonResponse
    {
        $product = Product::create($request->validate($this->rules()));

        return response()->json([
            'data' => $product->refresh(),
        ], 201);
    }

    /**
     * Display the specified resource.
     */
    public function show(Product $product): JsonResponse
    {
        return response()->json(['data' => $product]);
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, Product $product): JsonResponse
    {
        $product->update($request->validate($this->rules($product)));

        return response()->json(['data' => $product]);
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(Product $product): JsonResponse
    {
        $product->update(['is_active' => false]);

        return response()->json(['data' => $product]);
    }

    private function rules(?Product $product = null): array
    {
        $presence = $product ? ['sometimes', 'required'] : ['required'];

        return [
            'sku' => [...$presence, 'string', 'max:50', Rule::unique('products', 'sku')->ignore($product)],
            'name' => [...$presence, 'string', 'max:255'],
            'category' => ['nullable', 'string', 'max:100'],
            // decimal(10, 2) holds up to 99,999,999.99
            'price' => [...$presence, 'numeric', 'min:0', 'max:99999999.99'],
            'stock_quantity' => [...$presence, 'integer', 'min:0', 'max:4294967295'],
            'reorder_level' => ['sometimes', 'integer', 'min:0', 'max:4294967295'],
            'is_active' => ['sometimes', 'boolean'],
        ];
    }
}
