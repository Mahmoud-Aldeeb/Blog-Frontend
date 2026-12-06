import { useState } from "react";
import { Link } from "react-router-dom";
import { useSelector } from "react-redux";
import { toast } from "react-toastify";
import { followUser } from "../../services/users";
import { firstLetter } from "../../lib/formatDate";
import type { Person, RootState } from "../../types";

interface PeopleToFollowProps {
  /** Writers in the current feed the reader does not follow yet. */
  people: Person[];
  /** How many to show. */
  limit?: number;
}

/**
 * The follow suggestions in the side column: writers whose posts are on this
 * page, so every name here is someone with something to read.
 */
const PeopleToFollow = ({ people, limit = 5 }: PeopleToFollowProps) => {
  const { user } = useSelector((state: RootState) => state.auth);
  const [done, setDone] = useState<string[]>([]);
  const [busy, setBusy] = useState<string | null>(null);

  const visible = people.filter((p) => !done.includes(p._id)).slice(0, limit);
  if (visible.length === 0) return null;

  const follow = async (person: Person) => {
    if (!user?.token) {
      toast.error("Sign in to follow writers.");
      return;
    }
    setBusy(person._id);
    try {
      await followUser(person._id, user.token);
      setDone((ids) => [...ids, person._id]);
      toast.success(`You follow ${person.username}`);
    } catch {
      toast.error("Could not follow. Try again.");
    } finally {
      setBusy(null);
    }
  };

  return (
    <div className="side-block">
      <h2 className="side-block-title">Writers to follow</h2>
      <div>
        {visible.map((person) => (
          <div key={person._id} className="side-person">
            <span className="side-person-avatar">
              {person.profilePhoto?.url ? (
                <img src={person.profilePhoto.url} alt={person.username} />
              ) : (
                firstLetter(person.username)
              )}
            </span>
            <Link to={`/profile/${person._id}`} className="side-person-name">
              {person.username}
            </Link>
            <button
              type="button"
              className="side-follow"
              onClick={() => follow(person)}
              disabled={busy === person._id}
            >
              {busy === person._id ? "..." : "Follow"}
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};

export default PeopleToFollow;
