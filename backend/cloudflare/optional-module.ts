/**
 * Nest's HTTP application imports WebSocket and microservice adapters as
 * optional dependencies. This Worker only runs the HTTP adapter, so these
 * packages intentionally resolve to an empty module in the Worker bundle.
 */
export {};
