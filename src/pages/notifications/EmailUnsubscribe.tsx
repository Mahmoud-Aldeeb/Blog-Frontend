import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { confirmUnsubscribe, fetchUnsubscribeStatus } from "../../services/notifications";

const confirmButton =
  "inline-flex h-11 items-center justify-center gap-2 rounded-pill border border-solid border-accent bg-accent px-[22px] text-[15px] font-semibold text-white transition-colors hover:border-accent-ink hover:bg-accent-ink active:translate-y-px disabled:cursor-not-allowed disabled:opacity-50";

/**
 * The page the "turn them off here" link in a comment email opens. Opening it
 * changes nothing: the link is one the reader never asked to receive, and mail
 * scanners and link previews open links before a person reads them. The reader
 * turns the emails off with the button, which is what the POST is for.
 */
const EmailUnsubscribe = () => {
  const { token } = useParams();
  const [state, setState] = useState<"checking" | "confirm" | "off" | "unknown">("checking");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!token) {
      setState("unknown");
      return;
    }
    fetchUnsubscribeStatus(token)
      .then((status) => setState(status === "confirm" ? "confirm" : "unknown"))
      .catch(() => setState("unknown"));
  }, [token]);

  const turnOff = () => {
    if (!token) return;
    setSaving(true);
    confirmUnsubscribe(token)
      .then((status) => setState(status === "off" ? "off" : "unknown"))
      .catch(() => setState("unknown"))
      .finally(() => setSaving(false));
  };

  return (
    <div className="page-wrapper">
      <div className="newsletter-page">
        <h1 className="notif-title">
          {state === "off" ? "Comment emails are off" : "Comment emails"}
        </h1>
        {state === "checking" && <p className="newsletter-note">One moment...</p>}
        {state === "confirm" && (
          <>
            <p className="newsletter-note">
              You get an email when someone comments on your writing or replies to you. Turning
              them off stops those emails. Your notifications in the app stay exactly as they are.
            </p>
            <button type="button" className={confirmButton} onClick={turnOff} disabled={saving}>
              {saving ? "Turning them off..." : "Turn off comment emails"}
            </button>
          </>
        )}
        {state === "off" && (
          <p className="newsletter-note">
            You will not get an email when someone comments on your writing. Your notifications
            in the app stay exactly as they are.
          </p>
        )}
        {state === "unknown" && (
          <p className="newsletter-note">
            This link does not work. If you still get comment emails, open the latest one and use
            the link at the bottom.
          </p>
        )}
        <Link to="/notifications" className="newsletter-back">
          Back to notifications
        </Link>
      </div>
    </div>
  );
};

export default EmailUnsubscribe;
