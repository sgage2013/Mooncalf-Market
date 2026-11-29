import { useEffect, useState } from "react";
import { useParams, NavLink, Link } from "react-router-dom";
import { useAppDispatch, useAppSelector } from "../../redux/store";
import { getCategoryItemsThunk } from "../../redux/items";
import { addToCartThunk } from "../../redux/cart";
import { IItem } from "../../redux/types/item";
import { ISubCategory, ICategory } from "../../redux/types/category";
import StarRoundedIcon from "@mui/icons-material/StarRounded"
import type { IconType } from "react-icons";
import {
  LuFlaskConical,
  LuSparkles,
  LuLeaf,
  LuFlaskRound,
  LuShirt,
  LuWandSparkles,
  LuWind,
  LuCat,
  LuBookOpen,
  LuCandy,
  LuLayoutGrid,
} from "react-icons/lu";
import "./Categories.css";

const categoryIcons: Record<number, IconType> = {
  1: LuFlaskConical,
  2: LuShirt,
  3: LuWandSparkles,
  4: LuWind,
  5: LuCat,
  6: LuBookOpen,
  7: LuCandy,
};
const subCategoryIcons: Record<string, IconType> = {
  Cauldrons: LuFlaskConical,
  "Cauldron Accessories": LuSparkles,
  "Potion Ingredients": LuLeaf,
  "Bottles and Vials": LuFlaskRound,
};

function CategoryPage() {
  const { categoryId } = useParams<{ categoryId: string }>();
  const dispatch = useAppDispatch();
  const categoryItems = useAppSelector((state) => state.items.categoryItems);
  const allCategories = useAppSelector((state) => state.categories.categories);
  const currentCategory: ICategory | undefined = allCategories.find(
    (category: ICategory) => category.id === parseInt(categoryId || "", 10),
  );
  const subcategories: ISubCategory[] = currentCategory?.subcategories || [];
  const [errors, seterrors] = useState<string | null>(null);
    const [addedItemId, setAddedItemId] = useState<number | null>(null);
  const [quantities, setQuantities] = useState<Record<number, number>>({});
  const getQty = (itemId: number) => quantities[itemId] ?? 1;

  useEffect(() => {
    if (categoryId) {
      const numberId = parseInt(categoryId, 10);
      if (!isNaN(numberId)) {
        dispatch(getCategoryItemsThunk(numberId));
      }
    } else {
      seterrors("Failed to load categories");
    }
  }, [dispatch, categoryId]);

   const addToCart = (item: IItem) => {
      const qty = getQty(item.id);
      dispatch(addToCartThunk(item.id, qty));
      setAddedItemId(item.id);
      setTimeout(() => {
        setAddedItemId((prev) => (prev === item.id ? null : prev));
      }, 1800);
    };

  if (errors) {
    return <div className="errors"> Error: {errors}</div>;
  }
  if (!categoryId || !currentCategory) {
    return "Loading category info....";
  }

  const FallbackIcon = categoryIcons[currentCategory.id] ?? LuSparkles;

  return (
    <div className="category-page">
      <header className="category-header">
        <p className="category-eyebrow">Shop by Category</p>
        <h1 className="category-title">{currentCategory.name}</h1>
      </header>

      <nav className="subcategory-tiles" aria-label="Subcategories">
        <NavLink
          to={`/category/${categoryId}`}
          end
          className="subcategory-tile"
        >
          <span className="subcategory-tile-icon">
            <LuLayoutGrid />
          </span>
          <span className="subcategory-tile-label">All</span>
        </NavLink>

        {subcategories.map((subCategory: ISubCategory) => {
          const Icon = subCategoryIcons[subCategory.name] ?? FallbackIcon;
          return (
            <NavLink
              key={subCategory.id}
              to={`/category/${categoryId}/${subCategory.id}/items`}
              className="subcategory-tile"
            >
              <span className="subcategory-tile-icon">
                <Icon />
              </span>
              <span className="subcategory-tile-label">{subCategory.name}</span>
            </NavLink>
          );
        })}
      </nav>

      <div className="category-main-content">
        <h2 className="new-arrivals">New Arrivals</h2>
        {categoryItems?.items && categoryItems.items.length > 0 ? (
          <div className="category-items-grid">
            {categoryItems.items.map((item: IItem) => (
              <div key={item.id} className="item-card">
                <Link
                  to={`/category/${categoryId}/${item.subCategoryId}/items/${item.id}`}
                >
                   <div className="item-image-wrap">
                    <span className="item-badge">NEW</span>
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
          <p className="category-empty">No new arrivals yet.</p>
        )}
      </div>
    </div>
  );
}

export default CategoryPage;