import { api } from "../lib/api";

export type Link = {
  id: string;
  originalUrl: string;
  shortUrl: string;
  accessCount: number;
  createdAt: string;
};

export async function getLinks() {
  const { data } = await api.get<{ links: Link[]; total: number }>("/links", {
    params: { page: 1, pageSize: 100, sortBy: "createdAt", sortDirection: "desc" },
  });

  return data;
}

export async function getLink(shortUrl: string) {
  const { data } = await api.get<Link>(`/links/${shortUrl}`);

  return data;
}

export async function deleteLink(id: string) {
  await api.delete(`/links/${id}`);
}

export async function exportLinksCsv() {
  const { data } = await api.get<{ url: string }>("/links/export");

  return data.url;
}

export async function createLink(input: { originalUrl: string; shortUrl: string }) {
  const { data } = await api.post<Link>("/links", input);

  return data;
}
