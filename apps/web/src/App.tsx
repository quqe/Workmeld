import { useEffect, useState } from "react";

type Info = {
  name: string;
  version: string;
  description: string;
  providers: string[];
};

export function App() {
  const [info, setInfo] = useState<Info | null>(null);
  const [online, setOnline] = useState<boolean | null>(null);

  useEffect(() => {
    fetch("/health")
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error("unhealthy"))))
      .then(() => setOnline(true))
      .catch(() => setOnline(false));

    fetch("/api/info")
      .then((r) => r.json())
      .then((data: Info) => setInfo(data))
      .catch(() => undefined);
  }, []);

  return (
    <main className="shell">
      <header>
        <p className="eyebrow">Open-source project management agent</p>
        <h1>ProjAgent</h1>
      </header>

      <section className="card">
        <h2>Chat (coming soon)</h2>
        <p>
          Ask about a project, record a meeting, or generate minutes — the
          project workspace will live here.
        </p>
        <p className="status">
          Server:{" "}
          <strong>
            {online === null ? "checking…" : online ? "online" : "offline"}
          </strong>
          {info ? ` · v${info.version} · providers: ${info.providers.join(", ")}` : ""}
        </p>
      </section>
    </main>
  );
}
