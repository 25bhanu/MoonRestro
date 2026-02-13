
async function loadCart() {
  try {
    let res = await fetch("/cart");
    if (!res.ok) throw new Error("Failed to fetch cart data");
    let cart = await res.json();
    if (!Array.isArray(cart)) cart = [];

    let container = document.getElementById("cart-container");
    container.innerHTML = "";

    if (cart.length === 0) {
      container.innerHTML = "<p>Your cart is empty 🛒</p>";
      return;
    }

    cart.forEach(item => {
      container.innerHTML += `
        <div class="cart-item">
          <h3>${item.name}</h3>
          <p>Price: ₹${item.price}</p>
          <p>Qty: ${item.qty}</p>
          <p>Total: ₹${item.price * item.qty}</p>
        </div>
      `;
    });
  } catch (error) {
    let container = document.getElementById("cart-container");
    container.innerHTML = "<p>Error loading cart. Please try again later.</p>";
    console.error(error);
  }
}

loadCart();
