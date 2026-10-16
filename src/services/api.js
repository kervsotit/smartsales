const API_BASE_URL = 
    import.meta.env.VITE_API_BASE_URL ?? "api";

export async function gotProducts() {
    const response = await fetch(`${API_BASE_URL}`/products, {
        headers: {
            Accept: "application/json"
            },
        });

    if (!response.ok) {
        throw new Error(`Unable to load products (${response.status})`);
    }

    const result = await response.json();

    return result.data
}