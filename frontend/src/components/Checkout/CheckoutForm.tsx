import { useState, useEffect, useCallback } from "react";
import { useStripe, useElements, CardElement } from "@stripe/react-stripe-js";
import { useNavigate } from "react-router-dom";
import { useAppSelector, useAppDispatch } from "../../redux/store";
import { useModal } from "../../context/Modal";
import { createOrderThunk } from "../../redux/order";
import { csrfFetch } from "../../redux/csrf";
import "./CheckoutForm.css";

function CheckoutForm() {
  const stripe = useStripe();
  const elements = useElements();
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const user = useAppSelector((state) => state.session.user);
  const { closeModal } = useModal();
  const [address, setAddress] = useState<string>("");
  const [city, setCity] = useState<string>("");
  const [state, setState] = useState<string>("");
  const [zip, setZip] = useState<string>("");
  const [errors, setErrors] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [clientSecret, setClientSecret] = useState<string | null>(null);
  const backendUrl =
    import.meta.env.VITE_BACKEND_URL || "https://mooncalf-market.onrender.com";

  const fetchClientSecret = useCallback(async () => {
    try {
      const res = await csrfFetch(
        `${backendUrl}/api/checkout/create-payment-intent`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
        },
      );
      const data = await res.json();
      if (res.ok && data.clientSecret) {
        setClientSecret(data.clientSecret);
      }
    } catch (error) {
      setErrors("Failed to connect to payment server");
    }
  }, [backendUrl, csrfFetch]);

  useEffect(() => {
    if (user && stripe && !clientSecret) {
      fetchClientSecret();
    }
  }, [user, stripe, clientSecret, fetchClientSecret]);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (isLoading) return;
    setErrors(null);

    if (!stripe || !elements || !clientSecret) {
      setErrors("Unable to load Stripe");
      return;
    }
    if (!address || !city || !state || !zip || zip.length < 5) {
      setErrors("Please enter a valid address");
      return;
    }
    const cardElement = elements.getElement(CardElement);

    if (!cardElement) {
      setErrors("Card element not found.");
      return;
    }

    setIsLoading(true);
    try {
      const { error: stripeError, paymentIntent } =
        await stripe.confirmCardPayment(clientSecret!, {
          payment_method: {
            card: cardElement,
          },
        });
      if (stripeError) {
        if (stripeError.decline_code === "insufficient_funds") {
          setErrors("Insufficient funds, please try a different card.");
        } else if (stripeError.decline_code === "generic_decline") {
          setErrors("Payment declined, please try a different card.");
        } else {
          setErrors("Invalid card details");
        }
        return;
      }

      if (!paymentIntent || paymentIntent.status !== "succeeded") {
        setErrors("Payment failed");
        return;
      }

      const shippingInfo = {
        address,
        city,
        state,
        zip,
      };

      const createdOrder = await (dispatch as any)(
        createOrderThunk(paymentIntent.id, shippingInfo),
      );

      if (createdOrder?.id) {
        closeModal();
        navigate(`/checkout/success/${createdOrder.id}`);
        setAddress("");
        setCity("");
        setState("");
        setZip("");
        setErrors(null);
        setIsLoading(false);
      } else {
        setErrors(
          `Your payment went through, but we couldn't save your order. Please keep this reference: ${paymentIntent.id}`,
        );
      }
    } catch {
      setErrors("Something went wrong. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleDemo = () => {
    setAddress("123 Demo St");
    setCity("Demo City");
    setState("MS");
    setZip("12345");
    setErrors(null);
    setIsLoading(false);
  };

  return (
    <div className="checkout-form">
      <h2>Checkout</h2>
      <form onSubmit={handleSubmit}>
        <div className="card-element-container">
          <CardElement
            options={{
              style: {
                base: {
                  fontSize: "16px",
                  color: "#f4f1ea",
                  iconColor: "#a39fb2",
                  fontFamily: "serif",
                  "::placeholder": { color: "#6d6a7a" },
                },
                invalid: {
                  color: "#ff8a8a", iconColor: "#ff8a8a",
                },
              },
            }}
          />
        </div>
        {errors && <div className="errors">{errors}</div>}
        <details className="demo-cards-details">
          <summary>View Demo Card Numbers</summary>
          <div className="demo-cards">
            <ul>
              <li>
                Success: 4242 4242 4242 4242 | Exp: 12/34 | CVC: 123 | Zip:
                12345
              </li>
              <li>
                Declined: 4000 0000 0000 0002 | Exp: 12/34 | CVC: 123 | Zip:
                12345
              </li>
              <li>
                No Funds: 4000 0000 0000 9995 | Exp: 12/34 | CVC: 123 | Zip:
                12345
              </li>
            </ul>
          </div>
        </details>

        <div className="shipping-info">
          <h3>Shipping Information</h3>
          <label>
            Address:
            <input
              type="text"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              required
            />
          </label>
          <div className="shipping-grid">
            <label>
              City:
              <input
                type="text"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                required
              />
            </label>
            <label>
              State:
              <input
                type="text"
                value={state}
                onChange={(e) => setState(e.target.value)}
                required
              />
            </label>
          </div>
          <label>
            Zip Code:
            <input
              type="text"
              value={zip}
              onChange={(e) => setZip(e.target.value)}
              required
            />
          </label>
        </div>
        <button type="button" onClick={handleDemo}>
          Demo Shipping
        </button>
        <button type="submit" disabled={!stripe || isLoading}>
          {isLoading ? "Processing..." : "Pay"}
        </button>
      </form>
    </div>
  );
}

export default CheckoutForm;
