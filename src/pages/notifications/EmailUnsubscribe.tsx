import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { unsubscribeFromCommentEmails } from "../../services/notifications";

/** The page the "turn them off here" link in a comment email opens. */
const EmailUnsubscribe = () => {
  const { token } = useParams();
  const [state, setState] = useState<"working" | "off" | "unknown">("working");

  useEffect(() => {
    if (!token) return;
    unsubscribeFromCommentEmails(token)
      .then((status) => setState(status === "off" ? "off" : "unknown"))
      .catch(() => setState("unknown"));
  }, [token]);

  return (
    <div className="page-wrapper">
      <div className="newsletter-page">
        <h1 className="notif-title">
          {state === "off" ? "Comment emails are off" : "Email settings"}
        </h1>
        {state === "working" && <p className="newsletter-note">One moment...</p>}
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
