import '@testing-library/jest-dom/vitest';
class ResizeObserverMock {
    observe() { }
    unobserve() { }
    disconnect() { }
}
Object.defineProperty(window, 'ResizeObserver', {
    writable: true,
    value: ResizeObserverMock
});
Object.defineProperty(HTMLElement.prototype, 'offsetWidth', {
    configurable: true,
    value: 960
});
Object.defineProperty(HTMLElement.prototype, 'offsetHeight', {
    configurable: true,
    value: 480
});
Object.defineProperty(HTMLElement.prototype, 'clientWidth', {
    configurable: true,
    value: 960
});
Object.defineProperty(HTMLElement.prototype, 'clientHeight', {
    configurable: true,
    value: 480
});
Object.defineProperty(SVGElement.prototype, 'getBBox', {
    configurable: true,
    value: () => ({
        x: 0,
        y: 0,
        width: 120,
        height: 32
    })
});
