import { NextResponse } from "next/server";
import crypto from "crypto";

function isValidHttpUrl(s: string) {
  try {
    const u = new URL(s);
    return u.protocol === "http:" || u.protocol === "https:";
  } catch {
    return false;
  }
}

export async function POST(req: Request) {
  const { gameUrl } = await req.json().catch(() => ({}));

  if (!gameUrl || typeof gameUrl !== "string" || !isValidHttpUrl(gameUrl)) {
    return NextResponse.json({ error: "gameUrl invalid" }, { status: 400 });
  }

  const owner = process.env.GH_OWNER!;
  const repo = process.env.GH_REPO!;
  const workflowFile = process.env.GH_WORKFLOW_FILE!; // ví dụ: "conformance.yml"
  const token = process.env.GH_TOKEN!;

  if (!owner || !repo || !workflowFile || !token) {
    return NextResponse.json({ error: "Missing GH env vars" }, { status: 500 });
  }

  const runName = `conformance-${crypto.randomUUID().slice(0, 8)}`;

  const dispatchUrl = `https://api.github.com/repos/${owner}/${repo}/actions/workflows/${workflowFile}/dispatches`;

  const r = await fetch(dispatchUrl, {
    method: "POST",
    headers: {
      "Authorization": `Bearer ${token}`,
      "Accept": "application/vnd.github+json",
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      ref: "main",
      inputs: {
        game_url: gameUrl,
        run_name: runName,
      },
    }),
  });

  if (!r.ok) {
    const text = await r.text().catch(() => "");
    return NextResponse.json({ error: `GitHub dispatch failed: ${r.status} ${text}` }, { status: 500 });
  }

  const actionsUrl = `https://github.com/${owner}/${repo}/actions/workflows/${workflowFile}`;
  return NextResponse.json({ runName, actionsUrl });
}
