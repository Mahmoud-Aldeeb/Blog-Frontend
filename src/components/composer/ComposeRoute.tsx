import { useEffect } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import { useComposer } from "./ComposerContext";
import type { RootState } from "../../types";

/**
 * The old /posts/create-post address: go Home and open the editor over it, so
 * bookmarks and the Write links keep working.
 */
const ComposeRoute = () => {
  const { user } = useSelector((state: RootState) => state.auth);
  const { openComposer } = useComposer();
  const navigate = useNavigate();

  useEffect(() => {
    if (!user) return;
    openComposer();
    navigate("/", { replace: true });
  }, [user, openComposer, navigate]);

  return user ? null : <Navigate to="/" />;
};

export default ComposeRoute;
