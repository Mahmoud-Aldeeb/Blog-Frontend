import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { getPostsCount } from "../../redux/apiCalls/postApiCall";
import { getUsersCountAll } from "../../redux/apiCalls/profileApiCall";
import { getCategoriesCount } from "../../redux/apiCalls/categoryApiCall";
import "./stats.css";
import type { AppDispatch, RootState } from "../../types";

const LoadingSkeleton = () => (
  <div className="h-[30px] w-16 animate-[skeletonPulse_1.6s_ease-in-out_infinite] rounded-lg bg-skeleton"></div>
);

const Stats = () => {
  const dispatch = useDispatch<AppDispatch>();
  const { postsCount } = useSelector((state: RootState) => state.post);
  const { usersCountAll } = useSelector((state: RootState) => state.profile);
  const { categoriesCount } = useSelector((state: RootState) => state.category);

  const [loadingStates, setLoadingStates] = useState({
    posts: true,
    users: true,
    categories: true,
  });

  useEffect(() => {
    const fetchStats = async () => {
      try {
        setLoadingStates({
          posts: true,
          users: true,
          categories: true,
        });

        await Promise.allSettled([
          dispatch(getPostsCount()).then(() =>
            setLoadingStates((prev) => ({ ...prev, posts: false })),
          ),
          dispatch(getUsersCountAll()).then(() =>
            setLoadingStates((prev) => ({ ...prev, users: false })),
          ),
          dispatch(getCategoriesCount()).then(() =>
            setLoadingStates((prev) => ({ ...prev, categories: false })),
          ),
        ]);
      } catch (error) {
        console.error("Error fetching stats:", error);
        setLoadingStates({
          posts: false,
          users: false,
          categories: false,
        });
      }
    };

    fetchStats();
  }, [dispatch]);

  return (
    <section className="pb-10 pt-2" aria-label="Community statistics">
      <div className="container">
        <div className="border-t border-line pt-6">
          <div className="grid grid-cols-3 gap-6 max-[820px]:grid-cols-3 max-[820px]:gap-0">
          <div
            className="flex items-center gap-[14px] border-0 bg-transparent p-0 shadow-none max-[820px]:justify-center max-[820px]:text-center max-[820px]:[&:not(:first-child)]:border-l max-[820px]:[&:not(:first-child)]:border-solid max-[820px]:[&:not(:first-child)]:border-line"
            role="article"
            aria-label="Published posts statistic"
          >
            <div>
              {loadingStates.posts ? (
                <LoadingSkeleton />
              ) : (
                <>
                  <h3 className="font-display text-[30px] max-[820px]:text-[26px] font-bold leading-none tracking-[-0.03em] text-ink">
                    {postsCount || 0}
                  </h3>
                  <p className="mt-[2px] text-[13.5px] text-muted">posts</p>
                </>
              )}
            </div>
          </div>

          <div
            className="flex items-center gap-[14px] border-0 bg-transparent p-0 shadow-none max-[820px]:justify-center max-[820px]:text-center max-[820px]:[&:not(:first-child)]:border-l max-[820px]:[&:not(:first-child)]:border-solid max-[820px]:[&:not(:first-child)]:border-line"
            role="article"
            aria-label="Active users statistic"
          >
            <div>
              {loadingStates.users ? (
                <LoadingSkeleton />
              ) : (
                <>
                  <h3 className="font-display text-[30px] max-[820px]:text-[26px] font-bold leading-none tracking-[-0.03em] text-ink">
                    {usersCountAll || 0}
                  </h3>
                  <p className="mt-[2px] text-[13.5px] text-muted">writers</p>
                </>
              )}
            </div>
          </div>

          <div
            className="flex items-center gap-[14px] border-0 bg-transparent p-0 shadow-none max-[820px]:justify-center max-[820px]:text-center max-[820px]:[&:not(:first-child)]:border-l max-[820px]:[&:not(:first-child)]:border-solid max-[820px]:[&:not(:first-child)]:border-line"
            role="article"
            aria-label="Categories statistic"
          >
            <div>
              {loadingStates.categories ? (
                <LoadingSkeleton />
              ) : (
                <>
                  <h3 className="font-display text-[30px] max-[820px]:text-[26px] font-bold leading-none tracking-[-0.03em] text-ink">
                    {categoriesCount || 0}
                  </h3>
                  <p className="mt-[2px] text-[13.5px] text-muted">topics</p>
                </>
              )}
            </div>
          </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Stats;
