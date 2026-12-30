// Use the configured Worker URL or a local development endpoint.
export const getApiBaseUrl = () => {
    const raw = import.meta.env.VITE_WORKER_URL || 'http://localhost:8787';
    const url = /^https?:\/\//i.test(raw) ? raw : `https://${raw}`;
    return url.replace(/\/+$/, '');
};

export const API_BASE_URL = getApiBaseUrl();
