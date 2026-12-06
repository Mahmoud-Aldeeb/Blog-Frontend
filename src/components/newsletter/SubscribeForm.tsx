import { useState } from "react";
import { subscribeToNewsletter } from "../../services/newsletter";

/** "New posts by email", small enough to sit in the footer. */
const SubscribeForm = () => {
  const [email, setEmail] = useState("");
  const [state, setState] = useState<"idle" | "sending" | "sent" | "error">("idle");

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!email.trim() || state === "sending") return;
    setState("sending");
    try {
      await subscribeToNewsletter(email.trim());
      setState("sent");
      setEmail("");
    } catch {
      setState("error");
    }
  };

  return (
    <div className="subscribe">
      <p className="subscribe-title">New posts by email</p>
      {state === "sent" ? (
        <p className="subscribe-note">
          Check your inbox and tap the link to confirm. Nothing is sent until you do.
        </p>
      ) : (
        <form className="subscribe-form" onSubmit={submit}>
          <input
            type="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder="you@example.com"
            aria-label="Your email address"
            required
          />
          <button type="submit" disabled={state === "sending"}>
            {state === "sending" ? "Sending..." : "Subscribe"}
          </button>
        </form>
      )}
      {state === "error" && (
        <p className="subscribe-note is-error">
          That did not go through. Check the address and try again.
        </p>
      )}
    </div>
  );
};

export default SubscribeForm;
