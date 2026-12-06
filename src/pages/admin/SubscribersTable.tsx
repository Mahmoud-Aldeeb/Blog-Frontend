import { useCallback, useEffect, useState } from "react";
import { useSelector } from "react-redux";
import { toast } from "react-toastify";
import AdminSidebar from "./AdminSidebar";
import "./admin-table.css";
import { EmptyBlock, PageHead, SortHead, Toolbar, useTableState } from "./adminKit";
import { apiErrorMessage } from "../../lib/apiError";
import { useConfirmDelete } from "../../hooks/useConfirmDelete";
import {
  fetchAllSubscribers,
  removeSubscriber,
  setSubscriberStatus,
} from "../../services/newsletter";
import type { SubscriberCounts, SubscriberRow } from "../../services/newsletter";
import type { RootState } from "../../types";

const when = (value?: string | null) =>
  value
    ? new Date(value).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })
    : "-";

const stateLabel: Record<SubscriberRow["status"], string> = {
  confirmed: "Confirmed",
  pending: "Waiting",
  unsubscribed: "Left",
};

const stateClass: Record<SubscriberRow["status"], string> = {
  confirmed: "chip is-confirmed",
  pending: "chip is-pending",
  unsubscribed: "chip is-gone",
};

const SubscribersTable = () => {
  const token = useSelector((state: RootState) => state.auth.user?.token);
  const confirmDelete = useConfirmDelete();

  const [rows, setRows] = useState<SubscriberRow[]>([]);
  const [counts, setCounts] = useState<SubscriberCounts>({ pending: 0, confirmed: 0, unsubscribed: 0 });
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<{ id: string; status: SubscriberRow["status"] } | null>(null);
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    if (!token) return;
    try {
      const data = await fetchAllSubscribers(token);
      setRows(data.subscribers);
      setCounts(data.counts);
    } catch (error) {
      toast.error(apiErrorMessage(error));
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    load();
  }, [load]);

  const table = useTableState<SubscriberRow>(rows, {
    matches: (row, needle) => row.email.toLowerCase().includes(needle) || row.status.includes(needle),
    sorters: {
      email: (row) => row.email,
      state: (row) => row.status,
      joined: (row) => new Date(row.createdAt).getTime(),
      confirmed: (row) => (row.confirmedAt ? new Date(row.confirmedAt).getTime() : 0),
    },
    initialSort: "joined",
    initialDir: "desc",
  });

  const save = async (row: SubscriberRow) => {
    if (!editing || !token) return;
    setSaving(true);
    try {
      await setSubscriberStatus(row._id, editing.status, token);
      setEditing(null);
      toast.success(`${row.email} is now ${stateLabel[editing.status].toLowerCase()}`);
      await load();
    } catch (error) {
      toast.error(apiErrorMessage(error));
    } finally {
      setSaving(false);
    }
  };

  const remove = (row: SubscriberRow) =>
    confirmDelete({
      title: "Remove this address?",
      text: `${row.email} will be deleted from the list. They can subscribe again later with a new confirmation.`,
      onConfirm: async () => {
        if (!token) return;
        try {
          await removeSubscriber(row._id, token);
          toast.success(`${row.email} removed`);
          await load();
        } catch (error) {
          toast.error(apiErrorMessage(error));
        }
      },
    });

  return (
    <div className="mx-auto grid max-w-[1320px] grid-cols-[248px_minmax(0,1fr)] items-start gap-7 p-6 max-[980px]:grid-cols-1 max-[980px]:p-4">
      <AdminSidebar />
      <div className="min-w-0">
        <PageHead
          title="Subscribers"
          subtitle="Everyone on the newsletter list, with the state each address is in."
        />

        <div className="mb-5 grid grid-cols-3 gap-4 max-[820px]:grid-cols-1">
          {[
            { label: "Confirmed", value: counts.confirmed },
            { label: "Waiting to confirm", value: counts.pending },
            { label: "Left the list", value: counts.unsubscribed },
          ].map((card) => (
            <div key={card.label} className="rounded-lg border border-solid border-line bg-surface px-5 py-4">
              <p className="text-[12px] uppercase tracking-[0.06em] text-muted">{card.label}</p>
              <p className="mt-1 font-display text-[26px] font-bold text-ink">{card.value}</p>
            </div>
          ))}
        </div>

        <Toolbar state={table} placeholder="Search an address" unit="addresses" />

        <div className="overflow-hidden rounded-lg border border-solid border-line bg-surface">
          {loading ? (
            <EmptyBlock icon="bi bi-hourglass-split" title="Loading the list" text="One moment." />
          ) : table.rows.length === 0 ? (
            <EmptyBlock
              icon="bi bi-envelope"
              title="Nobody here yet"
              text={table.query ? "No address matches that search." : "The first subscriber will appear here."}
            />
          ) : (
            <table className="admin-dash">
              <thead>
                <tr>
                  <SortHead label="Address" sortKey="email" state={table} />
                  <SortHead label="State" sortKey="state" state={table} />
                  <SortHead label="Joined" sortKey="joined" state={table} />
                  <SortHead label="Confirmed" sortKey="confirmed" state={table} />
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {table.rows.map((row) => {
                  const isEditing = editing?.id === row._id;
                  return (
                    <tr key={row._id}>
                      <td className="cell-main" data-label="Address">
                        <div className="cell-title">
                          <strong>{row.email}</strong>
                        </div>
                      </td>
                      <td data-label="State">
                        {isEditing ? (
                          <select
                            className="field"
                            value={editing.status}
                            aria-label="Subscriber state"
                            onChange={(event) =>
                              setEditing({ ...editing, status: event.target.value as SubscriberRow["status"] })
                            }
                          >
                            <option value="confirmed">Confirmed</option>
                            <option value="pending">Waiting</option>
                            <option value="unsubscribed">Left</option>
                          </select>
                        ) : (
                          <span className={stateClass[row.status]}>{stateLabel[row.status]}</span>
                        )}
                      </td>
                      <td data-label="Joined">
                        <span className="cell-note">{when(row.createdAt)}</span>
                      </td>
                      <td data-label="Confirmed">
                        <span className="cell-note">{when(row.confirmedAt)}</span>
                      </td>
                      <td className="cell-actions" data-label="Actions">
                        <div className="row-actions">
                          {isEditing ? (
                            <>
                              <button
                                type="button"
                                className="btn-mini is-save"
                                onClick={() => save(row)}
                                disabled={saving}
                              >
                                <i className="bi bi-check2"></i>
                                {saving ? "Saving" : "Save"}
                              </button>
                              <button type="button" className="btn-mini" onClick={() => setEditing(null)}>
                                Cancel
                              </button>
                            </>
                          ) : (
                            <>
                              <button
                                type="button"
                                className="btn-mini"
                                onClick={() => setEditing({ id: row._id, status: row.status })}
                              >
                                <i className="bi bi-pencil"></i>
                                Edit
                              </button>
                              <button type="button" className="btn-mini is-danger" onClick={() => remove(row)}>
                                <i className="bi bi-trash"></i>
                                Remove
                              </button>
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
};

export default SubscribersTable;
