import { LuTrash2 } from "react-icons/lu";
import { ICartItemData } from "../../redux/types/cart";
import "./CartItem.css";

function CartItem({
  cartItem,
  onUpdateQuantity,
  onRemoveFromCart,
}: ICartItemData) {
  const { item, quantity } = cartItem;

  const price =
    typeof item.price === "string" ? parseFloat(item.price) : item.price;
  const lineTotal = (price * quantity).toFixed(2);

  return (
    <div className="cart-row">
      <img src={item.mainImageUrl} alt={item.name} className="cart-row-image" />
      <div className="cart-row-details">
        <h3 className="cart-row-name">{item.name}</h3>
        <div className="cart-row-qty">
          <button
            type="button"
            aria-label={`Decrease quantity for ${item.name}`}
            disabled={quantity <= 1}
            onClick={() => onUpdateQuantity(item.id, quantity - 1)}
          >
            −
          </button>
          <span>{quantity}</span>
          <button
            type="button"
            aria-label={`Increase quantity for ${item.name}`}
            onClick={() =>
              onUpdateQuantity(item.id, Math.min(99, quantity + 1))
            }
          >
            +
          </button>
        </div>
      </div>

      <div className="cart-row-aside">
        <p className="cart-row-total">${lineTotal}</p>
        {quantity > 1 && (
          <p className="cart-row-each">${price.toFixed(2)} each</p>
        )}
        <button
          type="button"
          className="cart-row-remove"
          onClick={() => onRemoveFromCart(item.id)}
        >
          <LuTrash2 aria-hidden="true" /> Remove
        </button>
      </div>
    </div>
  );
}

export default CartItem;
