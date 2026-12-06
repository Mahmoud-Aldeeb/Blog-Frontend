import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { confirmSubscription, unsubscribeFromNewsletter } from "../../services/newsletter";

interface NewsletterResultProps {
  kind: "confirm" | "unsubscribe";
}

/** The page the link in the email opens. */
const NewsletterResult = ({ kind }: NewsletterResultProps) => {
  const { token } = useParams();
  const [state, setState] = useState<"working" | "done" | "failed">("working");
  const [email, setEmail] = useState("");
  const [reason, setReason] = useState("");

  useEffect(() => {
    if (!token) return;
    const call = kind === "confirm" ? confirmSubscription : unsubscribeFromNewsletter;
    call(token)
      .then((address) => {
        setEmail(address);
        setState("done");
      })
      .catch((error) => {
        const message = error?.response?.data?.message;
        setReason(typeof message === "string" ? message : "");
        setState("failed");
      });
  }, [kind, token]);

  const copy =
    kind === "confirm"
      ? {
          title: state === "done" ? "You are on the list" : "Confirming your subscription",
          done: `New posts will go to ${email}. You can leave the list from any email.`,
          failed: "This confirmation link does not work any more.",
        }
      : {
          title: state === "done" ? "You are off the list" : "Removing you from the list",
          done: `${email} will not get new posts by email.`,
          failed: "This unsubscribe link does not work.",
        };

  return (
    <div className="page-wrapper">
      <div className="newsletter-page">
        <h1 className="notif-title">{copy.title}</h1>
        {state === "working" && <p className="newsletter-note">One moment...</p>}
        {state === "done" && <p className="newsletter-note">{copy.done}</p>}
        {state === "failed" && (
          <>
            <p className="newsletter-note">{copy.failed}</p>
            {reason && <p className="newsletter-note">{reason}</p>}
            {kind === "confirm" && (
              <p className="newsletter-note">
                Ask for a new link from the subscribe box in the footer.
              </p>
            )}
          </>
        )}
        <Link to="/" className="newsletter-back">
          Back to the posts
        </Link>
      </div>
    </div>
  );
};

export default NewsletterResult;
