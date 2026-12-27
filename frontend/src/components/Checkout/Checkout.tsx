import { useState, useEffect } from "react";
import { useAppDispatch, useAppSelector } from "../../redux/store";
import { useNavigate, Link } from "react-router-dom";
import { ICartState, ICartItem } from "../../redux/types/cart";
import { getCartItemsThunk } from "../../redux/cart";
import { Elements } from "@stripe/react-stripe-js";
import { loadStripe } from "@stripe/stripe-js";
import OpenModalButton from "../OpenModalButton";
import CheckoutForm from "./CheckoutForm";
import "./Checkout.css";

const stripePromise = loadStripe(
  import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY
);

function Checkout() {
  const dispatch: any = useAppDispatch();
  const navigate = useNavigate();
  const cartState: ICartState = useAppSelector((state) => state.cart);
  const cartItems: ICartItem[] = cartState.cart?.cartItems || [];
  const [loaded, setLoaded] = useState(false);
  const ready = loaded || cartState.cart !== null;

  useEffect(() => {
    if (!cartState.cart) {
      dispatch(getCartItemsThunk());
    }
  }, [cartState.cart, dispatch]);

  useEffect(() => {
    if (ready && cartItems.length === 0) {
      navigate("/cart");
    }
  }, [ready, cartItems.length, navigate]);


  const totalItems = cartItems.reduce(
    (total, item) => total + item.quantity,
    0,
  );


   if (!ready) {
    return (
      <div className="checkout-page">
        <p className="checkout-status">Loading your order…</p>
      </div>
    );
  }

   if (cartItems.length === 0) return null;

    return (
    <div className="checkout-page">
      <header className="checkout-header">
        <p className="checkout-eyebrow">
  Final check · {totalItems} {totalItems === 1 ? "item" : "items"}
</p>
        <h1 className="checkout-title">Review your order</h1>
      </header>

      <div className="checkout-card">
        <div className="checkout-items">
          {cartItems.map((cartItem) => {
            const price =
              typeof cartItem.item.price === "string"
                ? parseFloat(cartItem.item.price)
                : cartItem.item.price;

            return (
              <div key={cartItem.id} className="checkout-item">
                <img
                  src={cartItem.item.mainImageUrl}
                  alt={cartItem.item.name}
                  className="checkout-item-image"
                />
                <div className="checkout-item-details">
                  <p className="checkout-item-name">{cartItem.item.name}</p>
                  <p className="checkout-item-qty">
                    Quantity: {cartItem.quantity}
                  </p>
                </div>
                <p className="checkout-item-total">
                  ${(price * cartItem.quantity).toFixed(2)}
                </p>
              </div>
            );
          })}
        </div>

        <div className="checkout-totals">
          <div className="checkout-line">
            <span>Subtotal</span>
            <span>${cartState.subTotal.toFixed(2)}</span>
          </div>
          <div className="checkout-line">
            <span>Tax</span>
            <span>${cartState.tax.toFixed(2)}</span>
          </div>
          <div className="checkout-line">
            <span>Shipping</span>
            <span>${cartState.shipping.toFixed(2)}</span>
          </div>
          <div className="checkout-line total">
            <span>Total</span>
            <span>${cartState.orderTotal.toFixed(2)}</span>
          </div>
        </div>

        <div className="checkout-place-order">
          <OpenModalButton
            buttonText="Place Order"
            modalComponent={
              <Elements stripe={stripePromise}>
                <CheckoutForm />
              </Elements>
            }
            onModalClose={() => {}}
          />
          <Link to="/cart" className="checkout-back">
            Back to knapsack
          </Link>
        </div>
      </div>
    </div>
  );
}

export default Checkout;