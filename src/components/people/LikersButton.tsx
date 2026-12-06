import { useCallback, useState } from "react";
import PeopleModal from "./PeopleModal";
import type { PeoplePage } from "./PeopleModal";
import request from "../../utils/request";

interface LikersButtonProps {
  kind: "posts" | "comments";
  id?: string;
  count: number;
  className?: string;
}

// "See who liked": opens the list of people behind a like count.
const LikersButton = ({ kind, id, count, className }: LikersButtonProps) => {
  const [open, setOpen] = useState(false);

  const load = useCallback(
    async (page: number) =>
      (await request.get<PeoplePage>(`/api/${kind}/${id}/likes?page=${page}`)).data,
    [kind, id]
  );

  if (!id || count <= 0) return null;

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className={
          className ||
          "cursor-pointer border-0 bg-transparent p-0 text-[13px] font-medium text-muted underline-offset-2 hover:text-ink hover:underline"
        }
      >
        See who liked
      </button>
      {open && (
        <PeopleModal
          title="Liked by"
          emptyText="No likes yet."
          load={load}
          onClose={() => setOpen(false)}
        />
      )}
    </>
  );
};

export default LikersButton;
