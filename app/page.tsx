"use client";

import { useState } from "react";

export default function Home() {
  const [gameUrl, setGameUrl] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<{ runName: string; actionsUrl: string } | null>(null);
  const [err, setErr] = useState<string | null>(null);

  async function onRun() {
    setErr(null);
    setResult(null);
    setLoading(true);
    try {
      const res = await fetch("/api/run", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ gameUrl }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || "Run failed");
      setResult(data);
    } catch (e: any) {
      setErr(e?.message || "Unknown error");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main style={{ maxWidth: 720, margin: "40px auto", padding: 16, fontFamily: "system-ui" }}>
      <h1>Iruka Game Conformance Test</h1>
      <p>Nhập URL game (khuyến nghị thêm <code>?e2e=1</code> nếu game bật runtime spy/driver theo mode test).</p>

      <div style={{ display: "flex", gap: 8 }}>
        <input
          value={gameUrl}
          onChange={(e) => setGameUrl(e.target.value)}
          placeholder="https://your-game-domain/index.html?e2e=1"
          style={{ flex: 1, padding: 10, borderRadius: 10, border: "1px solid #ccc" }}
        />
        <button
          onClick={onRun}
          disabled={loading}
          style={{ padding: "10px 14px", borderRadius: 10, border: "1px solid #ccc", cursor: "pointer" }}
        >
          {loading ? "Running..." : "Run"}
        </button>
      </div>

      {err && <p style={{ color: "crimson" }}>{err}</p>}

      {result && (
        <div style={{ marginTop: 16, padding: 12, border: "1px solid #ddd", borderRadius: 12 }}>
          <div><b>Triggered:</b> {result.runName}</div>
          <div style={{ marginTop: 8 }}>
            <a href={result.actionsUrl} target="_blank" rel="noreferrer">
              Open GitHub Actions (report nằm trong artifact của run mới)
            </a>
          </div>
          <p style={{ marginTop: 8, color: "#555" }}>
            Vào run mới nhất có tên đúng <code>{result.runName}</code> → tải artifact <code>playwright-report</code>.
          </p>
        </div>
      )}
    </main>
  );
}
