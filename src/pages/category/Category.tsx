import { Navigate, useParams } from "react-router-dom";

// Old category links still work: the filter now lives on the posts page.
const Category = () => {
  const { category } = useParams<{ category: string }>();
  return (
    <Navigate
      to={category ? `/posts?category=${encodeURIComponent(category)}` : "/posts"}
      replace
    />
  );
};

export default Category;
