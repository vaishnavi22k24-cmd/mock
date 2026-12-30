import axios, { AxiosError, AxiosInstance, InternalAxiosRequestConfig } from 'axios';
import appJson from '../../app.json';
import { getAuthToken, storage, API_URL_STORAGE_KEY } from '../utils/storage';

export const DEFAULT_API_BASE_URL: string = appJson.apiBaseUrl || 'http://192.168.120.72:5000/api';
const EMULATOR_API_BASE_URL = 'http://10.0.2.2:5000/api';
const LOCALHOST_API_BASE_URL = 'http://127.0.0.1:5000/api';

export const SERVER_PRESETS = [
  { label: 'Wi-Fi LAN (Physical Device)', url: DEFAULT_API_BASE_URL, hint: 'Use on a real phone on the same Wi-Fi as your PC.' },
  { label: 'Android Emulator', url: EMULATOR_API_BASE_URL, hint: 'Standard Android emulator loopback to host PC.' },
  { label: 'Localhost (ADB Reverse)', url: LOCALHOST_API_BASE_URL, hint: 'Requires: adb reverse tcp:5000 tcp:5000' },
];

export function normalizeBaseUrl(raw: string): string {
  let url = raw.trim().replace(/\/+$/, '');
  if (!url) return DEFAULT_API_BASE_URL;
  if (!/^https?:\/\//i.test(url)) url = `http://${url}`;
  if (!url.endsWith('/api')) url = `${url}/api`;
  return url;
}

let currentBaseUrl = DEFAULT_API_BASE_URL;
let inMemoryToken: string | null = null;
let unauthorizedHandler: (() => void) | null = null;

export const getCurrentBaseUrl = () => currentBaseUrl;

export async function initApiConfig(): Promise<void> {
  const saved = await storage.getRaw(API_URL_STORAGE_KEY);
  if (saved) currentBaseUrl = normalizeBaseUrl(saved);
  inMemoryToken = await getAuthToken();
}

export function setInMemoryToken(token: string | null): void {
  inMemoryToken = token;
}

export function setUnauthorizedHandler(handler: (() => void) | null): void {
  unauthorizedHandler = handler;
}

export async function updateApiBaseUrl(url: string): Promise<string> {
  const normalized = normalizeBaseUrl(url);
  currentBaseUrl = normalized;
  await storage.set(API_URL_STORAGE_KEY, normalized);
  return normalized;
}

const api: AxiosInstance = axios.create({
  baseURL: currentBaseUrl,
  timeout: 25000,
  headers: { 'Content-Type': 'application/json' },
});

api.interceptors.request.use(async (config: InternalAxiosRequestConfig) => {
  config.baseURL = currentBaseUrl;
  const token = inMemoryToken || (await getAuthToken());
  if (token) {
    config.headers = config.headers || ({} as never);
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error: AxiosError) => {
    const status = error.response?.status;
    const url = String(error.config?.url || '');
    const isCredentialCheckEndpoint =
      url.includes('/auth/') ||
      url.includes('/users/change-password') ||
      (url.includes('/users/account') && String(error.config?.method || '').toLowerCase() === 'delete');

    if (status === 401 && !isCredentialCheckEndpoint && unauthorizedHandler) {
      unauthorizedHandler();
    }
    return Promise.reject(error);
  }
);

export function getErrorMessage(error: unknown, fallback = 'Something went wrong. Please try again.'): string {
  const err = error as AxiosError<{ message?: string; errors?: { msg?: string; message?: string }[]; details?: { missing?: string[] } }>;
  if (err?.response?.data?.message) {
    const missing = err.response.data.details?.missing;
    const base = err.response.data.message;
    return Array.isArray(missing) && missing.length ? `${base}\n• ${missing.join('\n• ')}` : base;
  }
  if (err?.response?.data?.errors?.length) {
    return err.response.data.errors.map((e) => e.msg || e.message || 'Invalid input').join(', ');
  }
  if (err?.code === 'ECONNABORTED') {
    return `Request timed out. Check that the backend is reachable at ${currentBaseUrl}.`;
  }
  if (err && !err.response) {
    return `Cannot reach server at ${currentBaseUrl}. Verify the backend is running and Server Settings match your network.`;
  }
  return err?.message || fallback;
}

export default api;
