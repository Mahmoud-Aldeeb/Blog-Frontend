/**
 * The shared axios instance. Data access lives in src/services; this re-export
 * keeps the redux thunks (which are still being moved over) on the same client.
 */
export { http as default } from "../services/http";
