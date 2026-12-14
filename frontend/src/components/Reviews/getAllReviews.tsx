import { useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import { Rating } from "@mui/material";
import StarRoundedIcon from "@mui/icons-material/StarRounded";
import { useAppDispatch, useAppSelector, RootState } from "../../redux/store";
import { getReviewByItemThunk } from "../../redux/reviews";
import { getOneItemThunk } from "../../redux/items";
import { IReview } from "../../redux/types/review";
import { IItemWithReviews } from "../../redux/types/item";
import { ICategory } from "../../redux/types/category";
import Breadcrumbs from "../Breadcrumbs/Breadcrumbs";
import "./getAllReviews.css";

function GetAllReviews() {
  const { itemId } = useParams<{ itemId: string }>();
  const dispatch = useAppDispatch();
  const storedItem: IItemWithReviews | null = useAppSelector(
    (state) => state.items.currentItem,
  );
  const allCategories = useAppSelector((state) => state.categories.categories);
  const reviews: IReview[] = useAppSelector((state: RootState) =>
    itemId ? state.reviews.reviewsByItem[parseInt(itemId, 10)] || [] : [],
  );

  useEffect(() => {
    if (itemId) {
      const itemNumber = parseInt(itemId, 10);
      dispatch(getOneItemThunk(itemNumber));
      dispatch(getReviewByItemThunk(itemNumber));
    }
  }, [dispatch, itemId]);

  if (!itemId) {
    return <div className="all-reviews-status">Loading reviews…</div>;
  }

  const item =
    storedItem && storedItem.id === Number(itemId) ? storedItem : null;

  const category: ICategory | undefined = allCategories.find(
    (c: ICategory) => c.id === item?.categoryId,
  );
  const subCategory = category?.subcategories?.find(
    (s) => s.id === item?.subcategoryId,
  );

  const itemPath = item
    ? `/category/${item.categoryId}/${item.subcategoryId}/items/${item.id}`
    : "/home";
  const reviewCount = item?.reviewCount ?? reviews.length;

  return (
    <div className="all-reviews-page">
      <Breadcrumbs
        items={[
          { label: category?.name ?? "", to: `/category/${item?.categoryId}` },
          {
            label: subCategory?.name ?? "",
            to: `/category/${item?.categoryId}/${item?.subcategoryId}/items`,
          },
          { label: item?.name ?? "", to: itemPath },
          { label: "Reviews" },
        ]}
      />

      <header className="all-reviews-header">
        <div>
          <p className="all-reviews-eyebrow">All reviews</p>
          <h1 className="all-reviews-title">
            {item?.name ?? `Item ${itemId}`}
          </h1>
          <div className="all-reviews-summary">
            {item?.stars ? (
              <span className="all-reviews-pill">
                <StarRoundedIcon
                  style={{ color: "#F5C427", fontSize: 18 }}
                  aria-hidden="true"
                />
                <span>{item.stars.toFixed(1)}</span>
              </span>
            ) : null}
            <span className="all-reviews-count">
              {reviewCount} {reviewCount === 1 ? "review" : "reviews"}
            </span>
          </div>
        </div>
        <Link to={itemPath} className="all-reviews-back">
          Back to item
        </Link>
      </header>

      {reviews.length > 0 ? (
        <div className="all-reviews-list">
          {reviews.map((review: IReview) => (
            <div key={review.id} className="review-card">
              <Rating
                name={`review-stars${review.id}`}
                value={review.stars}
                readOnly
                size="small"
              />
              <p className="review-body">{review.reviewBody}</p>
              <span className="review-author">
                {review.user ? review.user.username : "unknown"}
              </span>
              <span className="review-date">
                {new Date(review.createdAt).toLocaleDateString()}
              </span>
            </div>
          ))}
        </div>
      ) : (
        <p className="all-reviews-empty">No reviews available for this item.</p>
      )}
    </div>
  );
}

export default GetAllReviews;
