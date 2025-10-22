import { Property } from "@/types/property";

const STORAGE_KEY = "sp:properties";

function readAll(): Property[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as Property[];
    if (!Array.isArray(parsed)) return [];
    return parsed;
  } catch {
    return [];
  }
}

function writeAll(properties: Property[]): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(properties));
}

export const adminStore = {
  list(): Property[] {
    return readAll().sort((a, b) => b.updatedAt - a.updatedAt);
  },
  get(id: string): Property | undefined {
    return readAll().find((p) => p.id === id);
  },
  create(input: Omit<Property, "createdAt" | "updatedAt">): Property {
    const now = Date.now();
    const properties = readAll();
    const property: Property = { ...input, createdAt: now, updatedAt: now };
    properties.push(property);
    writeAll(properties);
    return property;
  },
  update(id: string, updates: Partial<Omit<Property, "id" | "createdAt">>): Property | undefined {
    const properties = readAll();
    const idx = properties.findIndex((p) => p.id === id);
    if (idx === -1) return undefined;
    const updated: Property = {
      ...properties[idx],
      ...updates,
      id,
      updatedAt: Date.now(),
    };
    properties[idx] = updated;
    writeAll(properties);
    return updated;
  },
  remove(id: string): boolean {
    const properties = readAll();
    const filtered = properties.filter((p) => p.id !== id);
    writeAll(filtered);
    return filtered.length !== properties.length;
  },
  seedIfEmpty(seed: Array<Omit<Property, "createdAt" | "updatedAt">>): void {
    const current = readAll();
    if (current.length === 0) {
      writeAll(seed.map((p) => ({ ...p, createdAt: Date.now(), updatedAt: Date.now() })) as Property[]);
    }
  },
};
