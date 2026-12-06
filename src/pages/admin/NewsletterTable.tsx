import { useCallback, useEffect, useState } from "react";
import { useSelector } from "react-redux";
import AdminSidebar from "./AdminSidebar";
import "./admin-table.css";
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
      setNote(`Queued for ${result.total} confirmed ${result.total === 1 ? "reader" : "readers"}. Batches go out every few minutes, or press Send the next batch now.`);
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

  return (
    <div className="mx-auto grid max-w-[1320px] grid-cols-[248px_minmax(0,1fr)] items-start gap-7 p-6 max-[980px]:grid-cols-1 max-[980px]:p-4">
      <AdminSidebar />
      <div className="min-w-0">
        <h1 className="mb-5 font-display text-[26px] font-bold tracking-[-0.02em] text-ink">
          Newsletter
        </h1>

        <div className="mb-6 grid grid-cols-3 gap-4 max-[820px]:grid-cols-1">
          {[
            { label: "Confirmed", value: data?.counts.confirmed ?? 0 },
            { label: "Waiting to confirm", value: data?.counts.pending ?? 0 },
            { label: "Left the list", value: data?.counts.unsubscribed ?? 0 },
          ].map((card) => (
            <div key={card.label} className="rounded-lg border border-line bg-surface px-5 py-4">
              <p className="text-[12px] uppercase tracking-[0.06em] text-muted">{card.label}</p>
              <p className="mt-1 font-display text-[26px] font-bold text-ink">{card.value}</p>
            </div>
          ))}
        </div>

        <div className="mb-7 rounded-lg border border-line bg-surface p-5">
          <p className="mb-3 font-display text-[16px] font-bold text-ink">Send a post to the list</p>
          <div className="flex flex-wrap items-center gap-3">
            <select
              className="h-[40px] w-full min-w-0 max-w-[420px] rounded-[9px] border border-line bg-surface px-3 text-[14px] text-ink max-[820px]:max-w-full"
              value={chosen}
              onChange={(event) => setChosen(event.target.value)}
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
                className="h-[40px] rounded-pill border border-line px-5 text-[14px] font-medium text-ink disabled:opacity-60"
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

        <h2 className="mb-3 font-display text-[17px] font-bold text-ink">Sent</h2>
        <div className="mb-8 overflow-x-auto">
          <table className="admin-table">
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
              {sends.length === 0 ? (
                <tr>
                  <td colSpan={6}>Nothing has gone out yet.</td>
                </tr>
              ) : (
                sends.map((send) => (
                  <tr key={send._id}>
                    <td>{send.subject}</td>
                    <td>{send.status}</td>
                    <td>{send.sent}</td>
                    <td>{send.failed}</td>
                    <td>{send.total}</td>
                    <td>{when(send.createdAt)}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <h2 className="mb-3 font-display text-[17px] font-bold text-ink">Subscribers</h2>
        <div className="overflow-x-auto">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Email</th>
                <th>State</th>
                <th>Joined</th>
                <th>Confirmed</th>
              </tr>
            </thead>
            <tbody>
              {!data || data.subscribers.length === 0 ? (
                <tr>
                  <td colSpan={4}>Nobody has subscribed yet.</td>
                </tr>
              ) : (
                data.subscribers.map((row) => (
                  <tr key={row._id}>
                    <td>{row.email}</td>
                    <td>{row.status}</td>
                    <td>{when(row.createdAt)}</td>
                    <td>{when(row.confirmedAt)}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default NewsletterTable;
