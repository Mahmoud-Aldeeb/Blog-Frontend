import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useSelector } from "react-redux";
import AdminSidebar from "./AdminSidebar";
import "./admin-table.css";
import { EmptyBlock, PageHead } from "./adminKit";
import { fetchPostsPage } from "../../services/posts";
import {
  fetchSends,
  fetchSubscribers,
  queuePostForList,
  runSendBatch,
} from "../../services/newsletter";
import type { SendRow, SubscriberPage } from "../../services/newsletter";
import type { Post, RootState } from "../../types";

const when = (value?: string | null) =>
  value ? new Date(value).toLocaleString("en-GB", { dateStyle: "medium", timeStyle: "short" }) : "-";

const NewsletterTable = () => {
  const token = useSelector((state: RootState) => state.auth.user?.token);
  const [data, setData] = useState<SubscriberPage | null>(null);
  const [sends, setSends] = useState<SendRow[]>([]);
  const [posts, setPosts] = useState<Post[]>([]);
  const [chosen, setChosen] = useState("");
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState("");

  const load = useCallback(async () => {
    if (!token) return;
    const [subscribers, history, feed] = await Promise.all([
      fetchSubscribers(1, token).catch(() => null),
      fetchSends(token).catch(() => []),
      fetchPostsPage({ pageNumber: 1 }).catch(() => []),
    ]);
    setData(subscribers);
    setSends(history);
    setPosts(feed);
  }, [token]);

  useEffect(() => {
    load();
  }, [load]);

  const queue = async () => {
    if (!token || !chosen || busy) return;
    setBusy(true);
    setNote("");
    try {
      const result = await queuePostForList(chosen, token);
      setNote(
        `Queued for ${result.total} confirmed ${result.total === 1 ? "reader" : "readers"}. Batches go out every few minutes, or press Send the next batch now.`
      );
      await load();
    } catch {
      setNote("That did not queue. Check the post and try again.");
    } finally {
      setBusy(false);
    }
  };

  const runBatch = async (sendId: string) => {
    if (!token || busy) return;
    setBusy(true);
    try {
      const result = await runSendBatch(sendId, token);
      setNote(
        result.done
          ? `Done: ${result.sent} sent, ${result.failed} failed.`
          : `${result.sent} sent so far, ${result.remaining} still waiting.`
      );
      await load();
    } catch {
      setNote("That batch did not run. Try again.");
    } finally {
      setBusy(false);
    }
  };

  const openSend = sends.find((send) => send.status === "queued" || send.status === "sending");
  const latest = data?.subscribers.slice(0, 5) ?? [];

  return (
    <div className="mx-auto grid max-w-[1320px] grid-cols-[248px_minmax(0,1fr)] items-start gap-7 p-6 max-[980px]:grid-cols-1 max-[980px]:p-4">
      <AdminSidebar />
      <div className="min-w-0">
        <PageHead title="Newsletter" subtitle="Send a post to the list and watch the batches go out.">
          <Link
            to="/admin-dashboard/subscribers-table"
            className="inline-flex h-10 items-center gap-2 rounded-pill border border-solid border-line bg-surface px-5 text-[14px] font-semibold text-ink"
          >
            <i className="bi bi-envelope-at"></i>
            All subscribers
          </Link>
        </PageHead>

        <div className="mb-6 grid grid-cols-3 gap-4 max-[820px]:grid-cols-1">
          {[
            { label: "Confirmed", value: data?.counts.confirmed ?? 0 },
            { label: "Waiting to confirm", value: data?.counts.pending ?? 0 },
            { label: "Left the list", value: data?.counts.unsubscribed ?? 0 },
          ].map((card) => (
            <div key={card.label} className="rounded-lg border border-solid border-line bg-surface px-5 py-4">
              <p className="text-[12px] uppercase tracking-[0.06em] text-muted">{card.label}</p>
              <p className="mt-1 font-display text-[26px] font-bold text-ink">{card.value}</p>
            </div>
          ))}
        </div>

        <div className="mb-7 rounded-lg border border-solid border-line bg-surface p-5">
          <p className="mb-3 font-display text-[16px] font-bold text-ink">Send a post to the list</p>
          <div className="flex flex-wrap items-center gap-3">
            <select
              className="h-[40px] w-full min-w-0 max-w-[420px] rounded-[9px] border border-solid border-line bg-surface px-3 text-[14px] text-ink max-[820px]:max-w-full"
              value={chosen}
              onChange={(event) => setChosen(event.target.value)}
              aria-label="Choose a post"
            >
              <option value="">Choose a post</option>
              {posts.map((post) => (
                <option key={post._id} value={post._id}>
                  {post.title}
                </option>
              ))}
            </select>
            <button
              type="button"
              className="h-[40px] rounded-pill bg-accent px-5 text-[14px] font-semibold text-white disabled:opacity-60"
              onClick={queue}
              disabled={!chosen || busy}
            >
              Queue it
            </button>
            {openSend && (
              <button
                type="button"
                className="h-[40px] rounded-pill border border-solid border-line px-5 text-[14px] font-medium text-ink disabled:opacity-60"
                onClick={() => runBatch(openSend._id)}
                disabled={busy}
              >
                Send the next batch now
              </button>
            )}
          </div>
          {note && <p className="mt-3 text-[13.5px] text-muted">{note}</p>}
          <p className="mt-3 text-[12.5px] text-muted">
            Only confirmed addresses are mailed. Every message carries the footer and that reader's
            own unsubscribe link.
          </p>
        </div>

        <div className="mb-7">
          <h2 className="mb-3 font-display text-[17px] font-bold text-ink">Sent</h2>
          <div className="overflow-hidden rounded-lg border border-solid border-line bg-surface">
            {sends.length === 0 ? (
              <EmptyBlock icon="bi bi-send" title="Nothing sent yet" text="Queue a post above and its batches appear here." />
            ) : (
              <table className="admin-dash">
                <thead>
                  <tr>
                    <th>Post</th>
                    <th>State</th>
                    <th>Sent</th>
                    <th>Failed</th>
                    <th>Of</th>
                    <th>Started</th>
                  </tr>
                </thead>
                <tbody>
                  {sends.map((send) => (
                    <tr key={send._id}>
                      <td className="cell-main" data-label="Post">
                        <div className="cell-title">
                          <strong>{send.subject}</strong>
                        </div>
                      </td>
                      <td data-label="State">
                        <span className="chip">{send.status}</span>
                      </td>
                      <td data-label="Sent">
                        <span className="cell-note">{send.sent}</span>
                      </td>
                      <td data-label="Failed">
                        <span className="cell-note">{send.failed}</span>
                      </td>
                      <td data-label="Of">
                        <span className="cell-note">{send.total}</span>
                      </td>
                      <td data-label="Started">
                        <span className="cell-note">{when(send.createdAt)}</span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>

        <div>
          <div className="mb-3 flex items-center justify-between gap-3">
            <h2 className="font-display text-[17px] font-bold text-ink">Latest subscribers</h2>
            <Link to="/admin-dashboard/subscribers-table" className="text-[13.5px] font-semibold text-accent">
              See all {data?.total ?? 0}
            </Link>
          </div>
          <div className="overflow-hidden rounded-lg border border-solid border-line bg-surface">
            {latest.length === 0 ? (
              <EmptyBlock icon="bi bi-envelope" title="Nobody here yet" text="The first subscriber will appear here." />
            ) : (
              <table className="admin-dash">
                <thead>
                  <tr>
                    <th>Address</th>
                    <th>State</th>
                    <th>Joined</th>
                  </tr>
                </thead>
                <tbody>
                  {latest.map((row) => (
                    <tr key={row._id}>
                      <td className="cell-main" data-label="Address">
                        <div className="cell-title">
                          <strong>{row.email}</strong>
                        </div>
                      </td>
                      <td data-label="State">
                        <span className="chip">{row.status}</span>
                      </td>
                      <td data-label="Joined">
                        <span className="cell-note">{when(row.createdAt)}</span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default NewsletterTable;
