import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { getPostsCount } from "../../redux/apiCalls/postApiCall";
import { getUsersCountAll } from "../../redux/apiCalls/profileApiCall";
import { getCategoriesCount } from "../../redux/apiCalls/categoryApiCall";
import type { AppDispatch, RootState } from "../../types";

/** One quiet line of site numbers above the feed. */
const StatsLine = () => {
  const dispatch = useDispatch<AppDispatch>();
  const { postsCount } = useSelector((state: RootState) => state.post);
  const { usersCountAll } = useSelector((state: RootState) => state.profile);
  const { categoriesCount } = useSelector((state: RootState) => state.category);

  useEffect(() => {
    dispatch(getPostsCount());
    dispatch(getUsersCountAll());
    dispatch(getCategoriesCount());
  }, [dispatch]);

  if (postsCount === null || usersCountAll === null || categoriesCount === null) return null;

  return (
    <p className="stats-line">
      {postsCount} posts <span aria-hidden="true">·</span> {usersCountAll} writers{" "}
      <span aria-hidden="true">·</span> {categoriesCount} topics
    </p>
  );
};

export default StatsLine;
