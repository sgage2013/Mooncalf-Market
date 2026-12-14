import { useEffect, useState } from "react";
import { useNavigate, NavLink } from "react-router-dom";
import { useAppDispatch, useAppSelector } from "../../redux/store";
import {
  getCartItemsThunk,
  updateCartItemThunk,
  removeFromCartThunk,
  clearCartThunk,
} from "../../redux/cart";
import { ICartItem, ICartState } from "../../redux/types/cart";
import CartItem  from "./CartItem";
import "./Cart.css";

function Cart() {
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const cartState: ICartState = useAppSelector((state) => state.cart);
  const cartItems: ICartItem[] = cartState.cart?.cartItems || [];
  const [loading, setLoading] = useState(true);
  const totalItems = cartItems.reduce((total, item) => total + item.quantity, 0);

  useEffect(() => {
    dispatch(getCartItemsThunk());
    setLoading(false);
  }, [dispatch]);

  const handleUpdateQuantity = (itemId: number, quantity: number) => {
    if (quantity <= 0) {
      handleRemoveFromCart(itemId);
      return;
    } else {
      dispatch(updateCartItemThunk(itemId, quantity));
    }
  };

  const handleRemoveFromCart = (itemId: number) => {
    dispatch(removeFromCartThunk(itemId));
  };

  const handleClearCart = () => {
    dispatch(clearCartThunk());
  };
  if (loading) {
    return <div>Loading...</div>;
  }

    return (
    <div className="cart-page">
      <header className="cart-page-header">
        <p className="cart-page-eyebrow">
          {totalItems} {totalItems === 1 ? "item" : "items"}
        </p>
        <h1 className="cart-page-title">Your Wares</h1>
      </header>

      {cartItems.length === 0 ? (
        <div className="cart-page-empty">
          <p>Your knapsack is empty.</p>
          <NavLink to="/home">Time to visit the shops</NavLink>
        </div>
      ) : (
        <div className="cart-page-layout">
          <section className="cart-page-items">
            {cartItems.map((item: ICartItem) => (
              <CartItem
                key={item.id}
                cartItem={item}
                onUpdateQuantity={handleUpdateQuantity}
                onRemoveFromCart={handleRemoveFromCart}
              />
            ))}
          </section>

          <aside className="cart-page-summary">
            <h2>Order summary</h2>
            <div className="cart-page-line">
              <span>Subtotal</span>
              <span>${cartState.subTotal.toFixed(2)}</span>
            </div>
            <div className="cart-page-line">
              <span>Tax</span>
              <span>${cartState.tax.toFixed(2)}</span>
            </div>
            <div className="cart-page-line">
              <span>Shipping</span>
              <span>${cartState.shipping.toFixed(2)}</span>
            </div>
            <div className="cart-page-line total">
              <span>Total</span>
              <span>${cartState.orderTotal.toFixed(2)}</span>
            </div>

            <button
              type="button"
              className="cart-page-checkout"
              onClick={() => navigate("/checkout")}
            >
              Checkout · ${cartState.orderTotal.toFixed(2)}
            </button>
            <button
              type="button"
              className="cart-page-clear"
              onClick={handleClearCart}
            >
              Empty Knapsack
            </button>
          </aside>
        </div>
      )}
    </div>
  );
}
export default Cart;