import { useEffect, useState } from "react";
import { useAppDispatch, useAppSelector } from "../../redux/store";
import { useParams, Link } from "react-router-dom";
import { IItem } from "../../redux/types/item";
import { ICategory } from "../../redux/types/category";
import { getSubcategoryItemsThunk } from "../../redux/items";
import { addToCartThunk } from "../../redux/cart";
import StarRoundedIcon from "@mui/icons-material/StarRounded";
import Breadcrumbs from "../Breadcrumbs/Breadcrumbs";
import "../Categories/Categories.css";

function SubcategoryItems() {
  const { categoryId, subCategoryId } = useParams<{
    categoryId: string;
    subCategoryId: string;
  }>();

  const dispatch = useAppDispatch();
  const items = useAppSelector((state) => state.items.subCategoryItems);
  const allCategories = useAppSelector((state) => state.categories.categories);
  const [addedItemId, setAddedItemId] = useState<number | null>(null);
  const [quantities, setQuantities] = useState<Record<number, number>>({});
  const getQty = (itemId: number) => quantities[itemId] ?? 1;

  const category = allCategories.find(
    (c: ICategory) => c.id === Number(categoryId),
  );
  const subCategory = category?.subcategories?.find(
    (s) => s.id === Number(subCategoryId),
  );

  useEffect(() => {
    if (categoryId && subCategoryId) {
      const numberCategory = parseInt(categoryId || "", 10);
      const numberSubcategory = parseInt(subCategoryId || "", 10);
      if (!isNaN(numberCategory) && !isNaN(numberSubcategory)) {
        dispatch(getSubcategoryItemsThunk(numberCategory, numberSubcategory));
      }
    }
  }, [dispatch, categoryId, subCategoryId]);

  const addToCart = (item: IItem) => {
    const qty = getQty(item.id);
    dispatch(addToCartThunk(item.id, qty));
    setAddedItemId(item.id);
    setTimeout(() => {
      setAddedItemId((prev) => (prev === item.id ? null : prev));
    }, 1800);
  };

  const count = items?.length ?? 0;

  return (
    <div className="category-page">
      <Breadcrumbs
        items={[
          { label: category?.name ?? "", to: `/category/${categoryId}` },
          { label: subCategory?.name ?? "" },
        ]}
      />
      <div className="category-header">
        <p className="category-eyebrow">
          {count} {count === 1 ? "result" : "results"}
        </p>
        <h1 className="category-title">{subCategory?.name ?? ""}</h1>
      </div>

      <div className="category-main-content">
        {count > 0 ? (
          <div className="category-items-grid">
            {items.map((item: IItem) => (
              <div className="item-card" key={item.id}>
                <Link
                  to={`/category/${item.categoryId}/${item.subCategoryId}/items/${item.id}`}
                >
                  <div className="item-image-wrap">
                    <img
                      src={item.mainImageUrl}
                      alt={item.name}
                      className="item-image"
                    />
                  </div>
                  <h3 className="item-title">{item.name}</h3>
                  <div className="item-rating">
                    {item.avgRating !== null &&
                    typeof item.avgRating === "number" ? (
                      <>
                        <StarRoundedIcon
                          style={{ color: "#F5C427" }}
                          aria-hidden="true"
                        />
                        <span className="item-avg-rating">
                          {item.avgRating.toFixed(1)}
                        </span>
                        {typeof item.reviewCount === "number" && (
                          <span className="item-review-count">
                            ({item.reviewCount})
                          </span>
                        )}
                      </>
                    ) : (
                      <span className="item-review-count">No ratings yet</span>
                    )}
                  </div>
                </Link>
                <div className="item-card-footer">
                  <p className="item-price">
                    $
                    {typeof item.price === "string"
                      ? parseFloat(item.price).toFixed(2)
                      : item.price.toFixed(2)}
                  </p>
                  <div className="item-add-controls">
                    <div className="item-qty-stepper">
                      <button
                        type="button"
                        className="item-qty-btn"
                        aria-label={`Decrease quantity for ${item.name}`}
                        onClick={() =>
                          setQuantities((prev) => ({
                            ...prev,
                            [item.id]: Math.max(1, (prev[item.id] ?? 1) - 1),
                          }))
                        }
                      >
                        −
                      </button>
                      <span className="item-qty-value">{getQty(item.id)}</span>
                      <button
                        type="button"
                        className="item-qty-btn"
                        aria-label={`Increase quantity for ${item.name}`}
                        onClick={() =>
                          setQuantities((prev) => ({
                            ...prev,
                            [item.id]: Math.min(99, (prev[item.id] ?? 1) + 1),
                          }))
                        }
                      >
                        +
                      </button>
                    </div>
                    <button
                      type="button"
                      className="item-add-pill"
                      onClick={() => addToCart(item)}
                    >
                      {addedItemId === item.id ? "Added!" : "+ Add"}
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="category-empty">No items in this category yet.</p>
        )}
      </div>
    </div>
  );
}

export default SubcategoryItems;
