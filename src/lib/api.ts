import { useState, useEffect } from "react";

export type Issue = Record<string, unknown>;

export function useIssues(filters?: {
  status?: string;
  category?: string;
  area?: string;
  priority?: string;
  q?: string;
  limit?: number;
  skip?: number;
}) {
  const [issues, setIssues] = useState<Issue[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [refreshIndex, setRefreshIndex] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    const fetchIssues = async () => {
      setLoading(true);
      setError(null);
      try {
        const params = new URLSearchParams();
        if (filters?.status) params.append("status", filters.status);
        if (filters?.category) params.append("category", filters.category);
        if (filters?.area) params.append("area", filters.area);
        if (filters?.priority) params.append("priority", filters.priority);
        if (filters?.q) params.append("q", filters.q);
        if (filters?.limit) params.append("limit", String(filters.limit));
        if (filters?.skip) params.append("skip", String(filters.skip));

        const res = await fetch(`/api/issues?${params}`, { signal: controller.signal });
        if (!res.ok) throw new Error("Failed to fetch issues");
        const data = (await res.json()) as Issue[];
        setIssues(data);
      } catch (err) {
        if (err instanceof DOMException && err.name === "AbortError") return;
        setError(err instanceof Error ? err.message : "Unknown error");
      } finally {
        setLoading(false);
      }
    };

    void fetchIssues();
    return () => controller.abort();
  }, [filters?.status, filters?.category, filters?.area, filters?.priority, filters?.q, filters?.limit, filters?.skip, refreshIndex]);

  return { issues, loading, error, refresh: () => setRefreshIndex((value) => value + 1) };
}

export function useIssue(id: string) {
  const [issue, setIssue] = useState<Issue | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!id) return;

    const fetchIssue = async () => {
      try {
        const res = await fetch(`/api/issues/${id}`);
        if (!res.ok) throw new Error("Failed to fetch issue");
        const data = (await res.json()) as Issue;
        setIssue(data);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Unknown error");
      } finally {
        setLoading(false);
      }
    };

    void fetchIssue();
  }, [id]);

  return { issue, loading, error };
}

export async function createIssue(data: Record<string, unknown>) {
  const res = await fetch("/api/issues", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error("Failed to create issue");
  return res.json() as Promise<Issue>;
}

export async function toggleVote(issueId: string) {
  const res = await fetch(`/api/issues/${issueId}/vote`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({}),
  });
  if (!res.ok) throw new Error("Failed to toggle vote");
  return res.json() as Promise<Record<string, unknown>>;
}

export async function addComment(issueId: string, body: string, isOfficial = false) {
  const res = await fetch(`/api/issues/${issueId}/comments`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ body, isOfficial }),
  });
  if (!res.ok) throw new Error("Failed to add comment");
  return res.json() as Promise<Record<string, unknown>>;
}
