import { useCallback } from "react";
import swal from "sweetalert";

interface ConfirmDeleteOptions {
  title: string;
  text: string;
  /** Runs only when the reader confirms. */
  onConfirm: () => void;
}

/**
 * The "are you sure" box behind every delete button. One place for the warning
 * styling, so five tables cannot drift into five different confirmations.
 */
export const useConfirmDelete = () =>
  useCallback(({ title, text, onConfirm }: ConfirmDeleteOptions) => {
    swal({
      title,
      text,
      icon: "warning",
      // sweetalert's own types do not accept `true` here, but that is the
      // option that renders the plain confirm/cancel pair. Runtime unchanged.
      buttons: true as unknown as (string | boolean)[],
      dangerMode: true,
    }).then((confirmed) => {
      if (confirmed) onConfirm();
    });
  }, []);
