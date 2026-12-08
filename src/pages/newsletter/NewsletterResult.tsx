import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  confirmSubscription,
  confirmUnsubscribe,
  fetchUnsubscribeStatus,
} from "../../services/newsletter";

const confirmButton =
  "inline-flex h-11 items-center justify-center gap-2 rounded-pill border border-solid border-accent bg-accent px-[22px] text-[15px] font-semibold text-white transition-colors hover:border-accent-ink hover:bg-accent-ink active:translate-y-px disabled:cursor-not-allowed disabled:opacity-50";

/** The page the confirmation link in a subscription email opens. */
const ConfirmSubscription = () => {
  const { token } = useParams();
  const [state, setState] = useState<"working" | "done" | "failed">("working");
  const [email, setEmail] = useState("");
  const [reason, setReason] = useState("");

  useEffect(() => {
    if (!token) return;
    confirmSubscription(token)
      .then((address) => {
        setEmail(address);
        setState("done");
      })
      .catch((error) => {
        const message = error?.response?.data?.message;
        setReason(typeof message === "string" ? message : "");
        setState("failed");
      });
  }, [token]);

  return (
    <div className="page-wrapper">
      <div className="newsletter-page">
        <h1 className="notif-title">
          {state === "done" ? "You are on the list" : "Confirming your subscription"}
        </h1>
        {state === "working" && <p className="newsletter-note">One moment...</p>}
        {state === "done" && (
          <p className="newsletter-note">
            New posts will go to {email}. You can leave the list from any email.
          </p>
        )}
        {state === "failed" && (
          <>
            <p className="newsletter-note">This confirmation link does not work any more.</p>
            {reason && <p className="newsletter-note">{reason}</p>}
            <p className="newsletter-note">
              Ask for a new link from the subscribe box in the footer.
            </p>
          </>
        )}
        <Link to="/" className="newsletter-back">
          Back to the posts
        </Link>
      </div>
    </div>
  );
};

/**
 * The page the "Leave the list" link in a newsletter opens. Opening it changes
 * nothing: the link arrives in an email the reader may never have asked for,
 * and mail scanners and link previews open links before a person reads them.
 * The reader leaves the list with the button, which is what the POST is for.
 */
const LeaveTheList = () => {
  const { token } = useParams();
  const [state, setState] = useState<"checking" | "confirm" | "off" | "unknown">("checking");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!token) {
      setState("unknown");
      return;
    }
    fetchUnsubscribeStatus(token)
      .then((status) => {
        if (status === "confirm") setState("confirm");
        else if (status === "unsubscribed") setState("off");
        else setState("unknown");
      })
      .catch(() => setState("unknown"));
  }, [token]);

  const leave = () => {
    if (!token) return;
    setSaving(true);
    confirmUnsubscribe(token)
      .then((status) => setState(status === "unsubscribed" ? "off" : "unknown"))
      .catch(() => setState("unknown"))
      .finally(() => setSaving(false));
  };

  return (
    <div className="page-wrapper">
      <div className="newsletter-page">
        <h1 className="notif-title">
          {state === "off" ? "You are off the list" : "The newsletter"}
        </h1>
        {state === "checking" && <p className="newsletter-note">One moment...</p>}
        {state === "confirm" && (
          <>
            <p className="newsletter-note">
              You get an email when a new post goes up. Leaving the list stops those emails.
              Nothing else about your account changes.
            </p>
            <button type="button" className={confirmButton} onClick={leave} disabled={saving}>
              {saving ? "Leaving the list..." : "Leave the list"}
            </button>
          </>
        )}
        {state === "off" && (
          <p className="newsletter-note">This address will not get new posts by email.</p>
        )}
        {state === "unknown" && (
          <p className="newsletter-note">
            This unsubscribe link does not work. If you still get newsletter emails, open the
            latest one and use the link at the bottom.
          </p>
        )}
        <Link to="/" className="newsletter-back">
          Back to the posts
        </Link>
      </div>
    </div>
  );
};

interface NewsletterResultProps {
  kind: "confirm" | "unsubscribe";
}

/** The page the link in a newsletter email opens. */
const NewsletterResult = ({ kind }: NewsletterResultProps) =>
  kind === "confirm" ? <ConfirmSubscription /> : <LeaveTheList />;

export default NewsletterResult;
