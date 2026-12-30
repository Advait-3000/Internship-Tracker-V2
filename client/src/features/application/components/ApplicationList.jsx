import { useEffect, useState } from "react";
import ApplicationDetails from "@/entities/application/components/ApplicationDetails";
import api from "@/shared/lib/axios";
import {
  submitApplicationApi,
  updateApplicationStatusApi,
} from "../api/application.api";

export default function ApplicationList({ student = false }) {
  const [page, setPage] = useState(1);
  const [revision, reload] = useState(0);
  const [result, setResult] = useState(null);
  const [companies, setCompanies] = useState([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  useEffect(() => {
    const controller = new AbortController();
    const signal = controller.signal;
    api
      .get("/applications", { params: { page }, signal })
      .then(({ data }) => setResult(data))
      .catch(() => {
        if (!signal.aborted) setError("Could not load applications.");
      });
    return () => controller.abort();
  }, [page, revision]);
  useEffect(() => {
    if (!student) return;
    const controller = new AbortController();
    async function load() {
      const list = [];
      for (let n = 1; n <= 100; n++) {
        const { data } = await api.get("/companies", {
          params: { page: n, limit: 100 },
          signal: controller.signal,
        });
        list.push(...data.data);
        if (!data.hasMore) break;
      }
      setCompanies(
        list.sort((a, b) => a.companyName.localeCompare(b.companyName)),
      );
    }
    load().catch(() => {
      if (!controller.signal.aborted) setError("Could not load companies.");
    });
    return () => controller.abort();
  }, [student]);
  async function perform(action) {
    setBusy(true);
    setError("");
    try {
      await action();
      reload((n) => n + 1);
    } catch (err) {
      setError(
        err.response?.data?.message || "Could not save the application.",
      );
    } finally {
      setBusy(false);
    }
  }
  function submit(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const body = Object.fromEntries(new FormData(form));
    if (!body.coverLetter.trim()) delete body.coverLetter;
    if (!body.resumeUrl) delete body.resumeUrl;
    perform(async () => {
      await submitApplicationApi(body);
      form.reset();
      setPage(1);
    });
  }
  const button =
    "rounded-md bg-blue-700 px-3 py-2 text-sm text-white disabled:opacity-50";
  return (
    <div className="space-y-4">
      {student && (
        <form onSubmit={submit} className="grid gap-3 rounded-lg border p-4">
          <h2 className="font-semibold">New application</h2>
          <select
            aria-label="Company"
            className="border rounded p-2"
            name="companyId"
            required
          >
            <option value="">Choose a company</option>
            {companies.map((c) => (
              <option value={c.id} key={c.id}>
                {c.companyName}
              </option>
            ))}
          </select>
          <input
            name="position"
            aria-label="Position"
            className="border rounded p-2"
            required
            minLength={2}
            maxLength={150}
            placeholder="Position"
          />
          <input
            name="resumeUrl"
            aria-label="Resume URL"
            className="border rounded p-2"
            type="url"
            maxLength={255}
            placeholder="Resume URL (optional)"
          />
          <textarea
            name="coverLetter"
            aria-label="Cover letter"
            className="border rounded p-2"
            maxLength={5000}
            placeholder="Cover letter (optional)"
          />
          <button className={button} disabled={busy || !companies.length}>
            Submit application
          </button>
        </form>
      )}
      {error && (
        <p role="alert" className="text-red-600">
          {error}
        </p>
      )}
      {!result && !error && <p>Loading applications…</p>}
      {result?.data.length === 0 && <p>No applications yet.</p>}
      {result?.data.map((row) => (
        <section key={row.id}>
          <ApplicationDetails
            application={{
              ...row,
              internshipTitle: row.position + " · " + row.companyName,
              appliedDate: row.createdAt,
              status: row.status.toUpperCase(),
            }}
          />
          {row.status === "pending" && (
            <div className="flex gap-2 mt-2">
              {(student
                ? [["withdrawn", "Withdraw"]]
                : [
                    ["accepted", "Accept"],
                    ["rejected", "Reject"],
                  ]
              ).map(([status, label]) => (
                <button
                  className={button}
                  key={status}
                  disabled={busy}
                  onClick={() =>
                    perform(() => updateApplicationStatusApi(row.id, status))
                  }
                >
                  {label}
                </button>
              ))}
            </div>
          )}
        </section>
      ))}
      <div className="flex gap-2">
        {page > 1 && (
          <button disabled={busy} onClick={() => setPage(page - 1)}>
            Previous
          </button>
        )}
        {result?.hasMore && (
          <button disabled={busy} onClick={() => setPage(page + 1)}>
            Next
          </button>
        )}
      </div>
    </div>
  );
}
