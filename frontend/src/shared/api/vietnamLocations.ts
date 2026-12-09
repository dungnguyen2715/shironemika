const API_ROOT = 'https://diachiviet.com/api/v1/';
const CACHE_KEY = 'mika_vietnam_locations_v1';

export interface ProvinceOption {
  code: string;
  name: string;
  slug: string;
}

export interface WardOption {
  code: string;
  name: string;
}

interface LocationCache {
  provinces: ProvinceOption[];
  wardsByProvince: Record<string, WardOption[]>;
}

interface ApiEnvelope<T> {
  dong?: T[];
}

interface ProvinceRow {
  ma_tinh?: string;
  ten?: string;
  url?: string;
}

interface WardRow {
  ma_xa?: string;
  ten?: string;
}

export interface LocationResult<T> {
  items: T[];
  usedCache: boolean;
}

function readCache(): LocationCache | null {
  try {
    const value = localStorage.getItem(CACHE_KEY);
    if (!value) return null;
    const parsed = JSON.parse(value) as Partial<LocationCache>;
    if (!Array.isArray(parsed.provinces) || !parsed.wardsByProvince || typeof parsed.wardsByProvince !== 'object') return null;
    return { provinces: parsed.provinces, wardsByProvince: parsed.wardsByProvince };
  } catch {
    return null;
  }
}

function writeCache(cache: LocationCache): void {
  try {
    localStorage.setItem(CACHE_KEY, JSON.stringify(cache));
  } catch {
    // The address picker still works for this session when browser storage is unavailable.
  }
}

export function getCachedProvinces(): ProvinceOption[] {
  return readCache()?.provinces ?? [];
}

export function getCachedWards(provinceSlug: string): WardOption[] {
  return readCache()?.wardsByProvince[provinceSlug] ?? [];
}

async function getJson<T>(path: string, signal?: AbortSignal): Promise<ApiEnvelope<T>> {
  const response = await fetch(`${API_ROOT}${path}`, {
    headers: { Accept: 'application/json' },
    signal,
  });
  if (!response.ok) throw new Error(`ADDRESS_API_${response.status}`);
  return response.json() as Promise<ApiEnvelope<T>>;
}

export async function loadProvinces(signal?: AbortSignal): Promise<LocationResult<ProvinceOption>> {
  const cached = readCache();
  try {
    const payload = await getJson<ProvinceRow>('tinh.json', signal);
    const provinces = (payload.dong ?? []).flatMap((row) => {
      if (!row.ma_tinh || !row.ten || !row.url) return [];
      const slug = new URL(row.url).pathname.split('/').filter(Boolean).at(-1);
      return slug ? [{ code: row.ma_tinh, name: row.ten, slug }] : [];
    });
    if (provinces.length === 0) throw new Error('ADDRESS_API_EMPTY_PROVINCES');
    const latest = readCache();
    writeCache({ provinces, wardsByProvince: latest?.wardsByProvince ?? cached?.wardsByProvince ?? {} });
    return { items: provinces, usedCache: false };
  } catch (error) {
    if (cached?.provinces.length) return { items: cached.provinces, usedCache: true };
    throw error;
  }
}

export async function loadWards(provinceSlug: string, signal?: AbortSignal): Promise<LocationResult<WardOption>> {
  const cached = readCache();
  try {
    const payload = await getJson<WardRow>(`xa/${encodeURIComponent(provinceSlug)}.json`, signal);
    const wards = (payload.dong ?? []).flatMap((row) => row.ma_xa && row.ten ? [{ code: row.ma_xa, name: row.ten }] : []);
    if (wards.length === 0) throw new Error('ADDRESS_API_EMPTY_WARDS');
    const latest = readCache();
    writeCache({
      provinces: latest?.provinces ?? cached?.provinces ?? [],
      wardsByProvince: { ...(latest?.wardsByProvince ?? cached?.wardsByProvince ?? {}), [provinceSlug]: wards },
    });
    return { items: wards, usedCache: false };
  } catch (error) {
    const cachedWards = cached?.wardsByProvince[provinceSlug] ?? [];
    if (cachedWards.length) return { items: cachedWards, usedCache: true };
    throw error;
  }
}
