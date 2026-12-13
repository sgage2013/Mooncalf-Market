import { useEffect, useState, useCallback } from "react";
import { useParams, Link } from "react-router-dom";
import { IItemWithReviews } from "../../redux/types/item";
import { IReview, IExistingReview } from "../../redux/types/review";
import { useAppDispatch, useAppSelector, RootState } from "../../redux/store";
import { getOneItemThunk } from "../../redux/items";
import { getReviewByItemThunk } from "../../redux/reviews";
import { addToCartThunk } from "../../redux/cart";
import { ICategory } from "../../redux/types/category";
import StarRoundedIcon from "@mui/icons-material/StarRounded";
import { Rating } from "@mui/material";
import Breadcrumbs from "../Breadcrumbs/Breadcrumbs";
import OpenModalButton from "../OpenModalButton";
import CreateReviewModal from "../Reviews/CreateReviewModal";
import UpdateReviewModal from "../Reviews/UpdateReviewModal";
import DeleteReviewModal from "../Reviews/DeleteReviewModal";
import "./singleItem.css";

function SingleItem() {
  const { categoryId, subCategoryId, itemId } = useParams<{
    categoryId: string;
    subCategoryId: string;
    itemId: string;
  }>();

  const allCategories = useAppSelector((state) => state.categories.categories);
  const [quantity, setQuantity] = useState(1);

  const category: ICategory | undefined = allCategories.find(
    (c: ICategory) => c.id === Number(categoryId),
  );
  const subCategory = category?.subcategories?.find(
    (s) => s.id === Number(subCategoryId),
  );
  const dispatch = useAppDispatch();
  const user = useAppSelector((state) => state.session.user);
  const item: IItemWithReviews | null = useAppSelector(
    (state) => state.items.currentItem,
  );
  const reviews: IReview[] = useAppSelector((state: RootState) =>
    itemId ? state.reviews.reviewsByItem[parseInt(itemId, 10)] || [] : [],
  );
  const [currentImage, setCurrentImage] = useState(0);

  const refreshReviews = useCallback(() => {
    if (itemId) {
      const itemNumber = parseInt(itemId, 10);
      dispatch(getReviewByItemThunk(itemNumber));
    }
  }, [dispatch, itemId]);

  const getItemDetails = useCallback(() => {
    if (itemId) {
      const itemNumber = parseInt(itemId, 10);
      dispatch(getOneItemThunk(itemNumber));
    }
  }, [dispatch, itemId]);

  const handleReviewClose = useCallback(async () => {
    refreshReviews();
    getItemDetails();
  }, [refreshReviews, getItemDetails]);

  useEffect(() => {
    refreshReviews();
    getItemDetails();
  }, [refreshReviews, getItemDetails]);

  const handleAddToCart = async () => {
    if (item?.id === undefined) return;
    const res = await dispatch(addToCartThunk(item.id, quantity));
    if (res) {
      alert(`${item?.name} has been added to your knapsack!`);
    }
  };

  if (!item) {
    return <div className="product-status">Accio Item</div>;
  }

  const images = [
    item.mainImageUrl,
    item.image2Url,
    item.image3Url,
    item.image4Url,
    item.image5Url,
  ].filter((url) => Boolean(url)) as string[];

  const handleNextImage = () => {
    setCurrentImage((prevIndex) => (prevIndex + 1) % images.length);
  };

  const handlePrevImage = () => {
    setCurrentImage(
      (prevIndex) => (prevIndex - 1 + images.length) % images.length,
    );
  };

  const price =
    typeof item.price === "string" ? parseFloat(item.price) : item.price;
  const total = (price * quantity).toFixed(2);

  const reviewCount = item.reviewCount ?? reviews.length;

  return (
    <div className="product-page">
      <Breadcrumbs
        items={[
          { label: category?.name ?? "", to: `/category/${categoryId}` },
          {
            label: subCategory?.name ?? "",
            to: `/category/${categoryId}/${subCategoryId}/items`,
          },
          { label: item.name },
        ]}
      />

      <div className="product-layout">
        <div className="product-gallery">
          <div className="product-gallery-main">
            <img
              src={images[currentImage]}
              alt={item.name}
              className="product-main-image"
            />
            {images.length > 1 && (
              <>
                {" "}
                <button
                  aria-label="Previous Image"
                  onClick={handlePrevImage}
                  className="product-gallery-btn prev"
                >
                  ‹
                </button>
                <button
                  aria-label="Next Image"
                  onClick={handleNextImage}
                  className="product-gallery-btn next"
                >
                  ›
                </button>
              </>
            )}
          </div>
          {images.length > 1 && (
            <div className="product-thumbs">
              {images.map((imgUrl, index) => (
                <img
                  key={index}
                  src={imgUrl}
                  alt={`${item.name} preview ${index + 1}`}
                  className={`product-thumb ${
                    index === currentImage ? "active" : ""
                  }`}
                  onClick={() => setCurrentImage(index)}
                />
              ))}
            </div>
          )}
        </div>
        <div className="product-info">
          {category && <p className="product-eyebrow">{category.name}</p>}
          <h1 className="product-title">{item.name}</h1>
          <div className="product-price-row">
            <p className="product-price">${price.toFixed(2)}</p>
            {item.stars ? (
              <span className="product-rating-pill">
                <StarRoundedIcon
                  style={{ color: "#F5C427", fontSize: 18 }}
                  aria-hidden="true"
                />
                <span>{item.stars.toFixed(1)}</span>
                <span className="product-rating-count">
                  ({reviewCount})
                </span>
              </span>
            ) : (
              <span className="product-rating-pill muted">No ratings yet</span>
            )}
          </div>
          <p className="product-description">{item.description}</p>
          <div className="product-purchase">
            <div className="product-qty">
              <button
                type="button"
                aria-label="Decrease quantity"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
              >
                −
              </button>
              <span>{quantity}</span>
              <button
                type="button"
                aria-label="Increase quantity"
                onClick={() => setQuantity((q) => Math.min(99, q + 1))}
              >
                +
              </button>
            </div>
            <button
              type="button"
              className="product-add-btn"
              onClick={handleAddToCart}
            >
              Add to Cart · ${total}
            </button>
          </div>
        </div>
      </div>

      <div className="reviews-container">
        <h2>Recent Reviews {item.reviewCount}</h2>
        {reviews.length > 0 ? (
          <div className="recent-reviews">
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

                {user && user.id === review.userId && (
                  <div className="review-actions">
                    <OpenModalButton
                      buttonText="Edit"
                      modalComponent={
                        <UpdateReviewModal
                          itemId={item.id}
                          review={review as IExistingReview}
                          onSuccess={handleReviewClose}
                        />
                      }
                      onModalClose={handleReviewClose}
                    />
                    <OpenModalButton
                      buttonText="Delete"
                      modalComponent={
                        <DeleteReviewModal
                          review={review as IExistingReview}
                          onSuccess={handleReviewClose}
                        />
                      }
                      onModalClose={handleReviewClose}
                    />
                  </div>
                )}
              </div>
            ))}
          </div>
        ) : (
          <p className="no-reviews">No Reviews Yet</p>
        )}
        <div className="review-action">
          {item.id !== undefined && (
            <OpenModalButton
              modalComponent={
                <CreateReviewModal
                  itemId={item.id}
                  onSuccess={handleReviewClose}
                />
              }
              buttonText="Write a Review"
              onModalClose={handleReviewClose}
            />
          )}
          {reviews.length > 0 && (
            <Link to={`/items/${item.id}/reviews`} className="view-all-reviews">
              View All Reviews {item.reviewCount}
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}

export default SingleItem;
