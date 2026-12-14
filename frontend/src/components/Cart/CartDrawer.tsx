import { useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import { LuX } from "react-icons/lu";
import { useAppDispatch, useAppSelector } from "../../redux/store";
import {
  closeCartDrawer,
  updateCartItemThunk,
  removeFromCartThunk,
  clearCartThunk,
} from "../../redux/cart";
import { ICartItem } from "../../redux/types/cart";
import CartItem from "./CartItem";
import "./CartDrawer.css";

function CartDrawer() {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const cartState = useAppSelector((state) => state.cart);
  const isOpen = useAppSelector((state) => state.cart.isDrawerOpen);
  const cart = useAppSelector((state) => state.cart.cart);
  const cartItems: ICartItem[] = cart?.cartItems ?? [];
  const totalItems = cartItems.reduce(
    (total, item) => total + item.quantity,
    0,
  );

  const close = () => dispatch(closeCartDrawer());

  useEffect(() => {
    if (!isOpen) return;

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") dispatch(closeCartDrawer());
    };
    document.addEventListener("keydown", onKeyDown);
    document.body.style.overflow = "hidden";

    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = "";
    };
  }, [isOpen, dispatch]);

  const handleUpdateQuantity = (itemId: number, quantity: number) => {
    if (quantity <= 0) {
      dispatch(removeFromCartThunk(itemId));
      return;
    }
    dispatch(updateCartItemThunk(itemId, quantity));
  };
  const handleRemove = (itemId: number) =>
    dispatch(removeFromCartThunk(itemId));
  const handleClear = () => dispatch(clearCartThunk());
  const handleCheckout = () => {
    close();
    navigate("/checkout");
  };

  return (
    <>
      <div
        className={`cart-drawer-overlay ${isOpen ? "open" : ""}`}
        onClick={close}
        aria-hidden="true"
      />
      <aside
        className={`cart-drawer ${isOpen ? "open" : ""}`}
        role="dialog"
        aria-modal="true"
        aria-label="Your knapsack"
        aria-hidden={!isOpen}
      >
        <header className="cart-drawer-header">
          <div>
            <h2 className="cart-drawer-title">Your Knapsack</h2>
            <p className="cart-drawer-count">
              {totalItems} {totalItems === 1 ? "item" : "items"}
            </p>
          </div>
          <button
            type="button"
            className="cart-drawer-close"
            onClick={close}
            aria-label="Close knapsack"
          >
            <LuX />
          </button>
        </header>

        <div className="cart-drawer-body">
          {cartItems.length === 0 ? (
            <div className="cart-drawer-empty">
              <p>Your knapsack is empty.</p>
              <Link to="/home" onClick={close}>
                Time to visit the shops
              </Link>
            </div>
          ) : (
            <div className="cart-drawer-list">
              {cartItems.map((item: ICartItem) => (
                <CartItem
                  key={item.id}
                  cartItem={item}
                  onUpdateQuantity={handleUpdateQuantity}
                  onRemoveFromCart={handleRemove}
                />
              ))}
            </div>
          )}
        </div>
        {cartItems.length > 0 && (
          <footer className="cart-drawer-footer">
            <h3 className="cart-drawer-summary-title">Order summary</h3>
            <div className="cart-drawer-line">
              <span>Subtotal</span>
              <span>${cartState.subTotal.toFixed(2)}</span>
            </div>
            <div className="cart-drawer-line">
              <span>Tax</span>
              <span>${cartState.tax.toFixed(2)}</span>
            </div>
            <div className="cart-drawer-line">
              <span>Shipping</span>
              <span>${cartState.shipping.toFixed(2)}</span>
            </div>
            <div className="cart-drawer-line total">
              <span>Total</span>
              <span>${cartState.orderTotal.toFixed(2)}</span>
            </div>

            <button
              type="button"
              className="cart-drawer-checkout"
              onClick={handleCheckout}
            >
              Checkout · ${cartState.orderTotal.toFixed(2)}
            </button>
            <div className="cart-drawer-secondary">
              <Link
                to="/cart"
                className="cart-drawer-view-full"
                onClick={close}
              >
                View full knapsack
              </Link>
              <button
                type="button"
                className="cart-drawer-clear"
                onClick={handleClear}
              >
                Empty knapsack
              </button>
            </div>
          </footer>
        )}
      </aside>
    </>
  );
}

export default CartDrawer;
