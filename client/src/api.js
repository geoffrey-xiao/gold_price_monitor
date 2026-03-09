async function request(input) {
    const response = await fetch(input);
    if (!response.ok) {
        const message = (await response.json().catch(() => null));
        throw new Error(message?.message ?? `Request failed with status ${response.status}`);
    }
    return response.json();
}
export function getSpot() {
    return request('/api/gold/spot');
}
export function getHistory(range) {
    return request(`/api/gold/history?range=${range}`);
}
