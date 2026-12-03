import { useState, useEffect } from "react";
import {
  ShoppingBag, Search, Plus, Minus, CheckCircle,
  CreditCard, Building2, Smartphone, User, ShieldCheck
} from "lucide-react";
import {
  getAllFoods, searchFoods, filterVegFoods,
  loginUser, registerUser, createPaymentOrder,
  verifyAndPlaceOrder, getAllOrders, updateOrderStatus
} from "./services/api";
import "./App.css";

function App() {
  // [React Hook - useState] Menu, Cart & Navigation States
  const [foods, setFoods] = useState([]);
  const [cart, setCart] = useState([]);
  const [activeTab, setActiveTab] = useState("menu"); // menu | orders | admin
  const [searchTerm, setSearchTerm] = useState("");
  const [vegOnly, setVegOnly] = useState(false);
  const [isCartOpen, setIsCartOpen] = useState(false);

  // [React Hook - useState] User Auth States
  const [currentUser, setCurrentUser] = useState({
    id: 1,
    name: "Rajeshkanna",
    email: "rajeshkannadit@gmail.com",
    phone: "9876543210",
    address: "BTM Layout 2nd Stage, Bengaluru",
  });
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [isRegisterMode, setIsRegisterMode] = useState(false);
  const [authForm, setAuthForm] = useState({ name: "", email: "", password: "", phone: "", address: "" });

  // [React Hook - useState] Payment & Orders States
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState("UPI"); // UPI | BANK | CARD
  const [upiId, setUpiId] = useState("rajesh@okicici");
  const [selectedBank, setSelectedBank] = useState("HDFC Bank");
  const [orders, setOrders] = useState([]);
  const [orderSuccessMsg, setOrderSuccessMsg] = useState("");

  // [React Hook - useEffect] Screen load aagumbodhu MySQL-la irundhu foods & orders fetch pannum
  useEffect(() => {
    fetchFoods();
    fetchOrders();
  }, []);

  const fetchFoods = async () => {
    try {
      const res = await getAllFoods();
      setFoods(res.data);
    } catch (err) {
      console.error("Failed to fetch foods:", err);
    }
  };

  const fetchOrders = async () => {
    try {
      const res = await getAllOrders();
      setOrders(res.data);
    } catch (err) {
      console.error("Failed to fetch orders:", err);
    }
  };

  const handleSearch = async (e) => {
    const val = e.target.value;
    setSearchTerm(val);
    if (val.trim() === "") {
      fetchFoods();
    } else {
      const res = await searchFoods(val);
      setFoods(res.data);
    }
  };

  const handleVegToggle = async () => {
    const nextState = !vegOnly;
    setVegOnly(nextState);
    if (nextState) {
      const res = await filterVegFoods(true);
      setFoods(res.data);
    } else {
      fetchFoods();
    }
  };

  const addToCart = (food) => {
    setCart((prev) => {
      const existing = prev.find((item) => item.id === food.id);
      if (existing) {
        return prev.map((item) =>
          item.id === food.id ? { ...item, quantity: item.quantity + 1 } : item
        );
      }
      return [...prev, { ...food, quantity: 1 }];
    });
  };

  const updateQty = (id, delta) => {
    setCart((prev) =>
      prev
        .map((item) => (item.id === id ? { ...item, quantity: item.quantity + delta } : item))
        .filter((item) => item.quantity > 0)
    );
  };

  const itemTotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const gstAmount = Math.round(itemTotal * 0.05);
  const deliveryFee = itemTotal > 0 ? 30 : 0;
  const grandTotal = itemTotal + gstAmount + deliveryFee;

  const handleAuthSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = isRegisterMode
        ? await registerUser(authForm)
        : await loginUser({ email: authForm.email, password: authForm.password });
      setCurrentUser(res.data);
      setShowAuthModal(false);
    } catch (err) {
      alert(err.response?.data?.message || "Authentication failed");
    }
  };

  const initiatePayment = async () => {
    try {
      const orderRes = await createPaymentOrder(grandTotal);
      const { razorpayOrderId, keyId, amount, currency, mode } = orderRes.data;

      if (mode === "RAZORPAY_LIVE_TEST" && window.Razorpay) {
        const options = {
          key: keyId,
          amount,
          currency,
          name: "RK FoodieHub",
          description: "Food Order Payment",
          order_id: razorpayOrderId,
          handler: async function (response) {
            await finalizeOrderInDB(
              response.razorpay_order_id,
              response.razorpay_payment_id,
              response.razorpay_signature
            );
          },
          prefill: {
            name: currentUser.name,
            email: currentUser.email,
            contact: currentUser.phone,
          },
          theme: { color: "#ff5200" },
        };
        const rzp = new window.Razorpay(options);
        rzp.open();
      } else {
        setShowPaymentModal(true);
      }
    } catch (err) {
      alert("Payment initialization error. Check Spring Boot server!");
    }
  };

  const handleSimulatedBankPayment = async () => {
    const fakeOrderId = "order_rk_" + Date.now();
    const fakePaymentId = "pay_" + paymentMethod.toLowerCase() + "_" + Math.floor(100000 + Math.random() * 900000);
    await finalizeOrderInDB(fakeOrderId, fakePaymentId, "SIMULATED_SIG");
    setShowPaymentModal(false);
  };

  const finalizeOrderInDB = async (razorpayOrderId, razorpayPaymentId, razorpaySignature) => {
    const payload = {
      userId: currentUser.id,
      customerName: currentUser.name,
      customerPhone: currentUser.phone,
      deliveryAddress: currentUser.address,
      totalAmount: grandTotal,
      razorpayOrderId,
      razorpayPaymentId,
      razorpaySignature,
      items: cart.map((c) => ({
        foodItemId: c.id,
        foodName: c.name,
        quantity: c.quantity,
        price: c.price,
      })),
    };

    const res = await verifyAndPlaceOrder(payload);
    setCart([]);
    setIsCartOpen(false);
    setOrderSuccessMsg(`Order #${res.data.id} Confirmed! Payment ID: ${razorpayPaymentId}`);
    fetchOrders();
    setActiveTab("orders");
    setTimeout(() => setOrderSuccessMsg(""), 6000);
  };

  const handleStatusChange = async (orderId, newStatus) => {
    await updateOrderStatus(orderId, newStatus);
    fetchOrders();
  };

  return (
    <div className="app-container">
      {/* Navbar */}
      <header className="navbar">
        <div className="brand">
          <span className="logo-badge">RK</span>
          <div>
            <h1>RK FoodieHub</h1>
            <small>Delivering to {currentUser.address}</small>
          </div>
        </div>

        <nav className="nav-links">
          <button className={activeTab === "menu" ? "active" : ""} onClick={() => setActiveTab("menu")}>
            Menu
          </button>
          <button className={activeTab === "orders" ? "active" : ""} onClick={() => setActiveTab("orders")}>
            My Orders ({orders.length})
          </button>
          <button className={activeTab === "admin" ? "active" : ""} onClick={() => setActiveTab("admin")}>
            Restaurant Admin
          </button>
        </nav>

        <div className="nav-actions">
          <button className="user-btn" onClick={() => setShowAuthModal(true)}>
            <User size={18} /> {currentUser.name}
          </button>
          <button className="cart-btn" onClick={() => setIsCartOpen(true)}>
            <ShoppingBag size={18} /> Cart ({cart.reduce((s, i) => s + i.quantity, 0)})
          </button>
        </div>
      </header>

      {orderSuccessMsg && (
        <div className="success-banner">
          <CheckCircle size={20} /> {orderSuccessMsg}
        </div>
      )}

      {/* MENU TAB */}
      {activeTab === "menu" && (
        <main className="main-content">
          <div className="filter-bar">
            <div className="search-box">
              <Search size={18} />
              <input
                type="text"
                placeholder="Search Biryani, Ghee Roast, Paneer..."
                value={searchTerm}
                onChange={handleSearch}
              />
            </div>
            <button className={`veg-toggle ${vegOnly ? "veg-active" : ""}`} onClick={handleVegToggle}>
              <span className="veg-dot"></span> Pure Veg Only
            </button>
          </div>

          <div className="food-grid">
            {foods.map((food) => (
              <div key={food.id} className="food-card">
                <img src={food.imageUrl} alt={food.name} />
                <div className="food-info">
                  <div className="food-header">
                    <span className={food.isVeg ? "badge-veg" : "badge-nonveg"}>
                      {food.isVeg ? "● VEG" : "▲ NON-VEG"}
                    </span>
                    <span className="restaurant-tag">{food.restaurantName}</span>
                  </div>
                  <h3>{food.name}</h3>
                  <p>{food.description}</p>
                  <div className="food-footer">
                    <span className="price">₹{food.price}</span>
                    <button className="add-btn" onClick={() => addToCart(food)}>
                      + Add to Cart
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </main>
      )}

      {/* ORDERS TAB */}
      {activeTab === "orders" && (
        <main className="main-content">
          <h2>Order History & Live Tracking</h2>
          {orders.length === 0 ? (
            <p className="empty-text">No orders placed yet. Order your favorite meal from Menu!</p>
          ) : (
            <div className="orders-list">
              {orders.map((order) => (
                <div key={order.id} className="order-card">
                  <div className="order-top">
                    <div>
                      <h3>Order #{order.id}</h3>
                      <small>Payment ID: {order.razorpayPaymentId} • {order.paymentStatus}</small>
                    </div>
                    <span className={`status-pill status-${order.orderStatus}`}>
                      {order.orderStatus}
                    </span>
                  </div>
                  <div className="order-items">
                    {order.items?.map((item, idx) => (
                      <span key={idx} className="item-chip">
                        {item.foodName} × {item.quantity} (₹{item.price * item.quantity})
                      </span>
                    ))}
                  </div>
                  <div className="order-bottom">
                    <span>Deliver to: {order.deliveryAddress}</span>
                    <strong>Total Paid: ₹{order.totalAmount}</strong>
                  </div>
                </div>
              ))}
            </div>
          )}
        </main>
      )}

      {/* ADMIN TAB */}
      {activeTab === "admin" && (
        <main className="main-content">
          <h2>Restaurant Kitchen — Live Order Control</h2>
          <div className="orders-list">
            {orders.map((order) => (
              <div key={order.id} className="order-card">
                <div className="order-top">
                  <div>
                    <h3>Order #{order.id} — {order.customerName}</h3>
                    <small>{order.deliveryAddress} | ₹{order.totalAmount} ({order.paymentStatus})</small>
                  </div>
                  <select
                    value={order.orderStatus}
                    onChange={(e) => handleStatusChange(order.id, e.target.value)}
                    className="status-select"
                  >
                    <option value="PLACED">PLACED</option>
                    <option value="PREPARING">PREPARING</option>
                    <option value="OUT_FOR_DELIVERY">OUT_FOR_DELIVERY</option>
                    <option value="DELIVERED">DELIVERED</option>
                  </select>
                </div>
              </div>
            ))}
          </div>
        </main>
      )}

      {/* CART DRAWER */}
      {isCartOpen && (
        <div className="modal-overlay">
          <div className="cart-drawer">
            <div className="drawer-header">
              <h2>Your Cart</h2>
              <button onClick={() => setIsCartOpen(false)}>✕</button>
            </div>

            {cart.length === 0 ? (
              <p className="empty-text">Your cart is empty.</p>
            ) : (
              <>
                <div className="cart-items">
                  {cart.map((item) => (
                    <div key={item.id} className="cart-row">
                      <div>
                        <h4>{item.name}</h4>
                        <small>₹{item.price} each</small>
                      </div>
                      <div className="qty-controls">
                        <button onClick={() => updateQty(item.id, -1)}><Minus size={14} /></button>
                        <span>{item.quantity}</span>
                        <button onClick={() => updateQty(item.id, 1)}><Plus size={14} /></button>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="bill-box">
                  <div><span>Item Total</span><span>₹{itemTotal}</span></div>
                  <div><span>GST (5%)</span><span>₹{gstAmount}</span></div>
                  <div><span>Delivery Partner Fee</span><span>₹{deliveryFee}</span></div>
                  <div className="grand-total"><span>To Pay</span><span>₹{grandTotal}</span></div>
                </div>

                <button className="pay-now-btn" onClick={initiatePayment}>
                  <ShieldCheck size={18} /> Proceed to Bank / UPI Payment (₹{grandTotal})
                </button>
              </>
            )}
          </div>
        </div>
      )}

      {/* BANK / UPI PAYMENT POPUP */}
      {showPaymentModal && (
        <div className="modal-overlay">
          <div className="payment-modal">
            <div className="razorpay-header">
              <h3>RK FoodieHub Secure Checkout</h3>
              <p>Amount Payable: <strong>₹{grandTotal}</strong></p>
            </div>

            <div className="payment-tabs">
              <button className={paymentMethod === "UPI" ? "active" : ""} onClick={() => setPaymentMethod("UPI")}>
                <Smartphone size={16} /> UPI / GPay / PhonePe
              </button>
              <button className={paymentMethod === "BANK" ? "active" : ""} onClick={() => setPaymentMethod("BANK")}>
                <Building2 size={16} /> NetBanking
              </button>
              <button className={paymentMethod === "CARD" ? "active" : ""} onClick={() => setPaymentMethod("CARD")}>
                <CreditCard size={16} /> Debit / Credit Card
              </button>
            </div>

            <div className="payment-body">
              {paymentMethod === "UPI" && (
                <div>
                  <label>Enter UPI ID (Bank Linked)</label>
                  <input type="text" value={upiId} onChange={(e) => setUpiId(e.target.value)} />
                  <small>Supports GPay, PhonePe, Paytm, BHIM UPI</small>
                </div>
              )}

              {paymentMethod === "BANK" && (
                <div>
                  <label>Select Your Bank</label>
                  <select value={selectedBank} onChange={(e) => setSelectedBank(e.target.value)}>
                    <option>HDFC Bank</option>
                    <option>State Bank of India (SBI)</option>
                    <option>ICICI Bank</option>
                    <option>Axis Bank</option>
                    <option>Indian Bank</option>
                  </select>
                </div>
              )}

              {paymentMethod === "CARD" && (
                <div className="card-inputs">
                  <input type="text" placeholder="Card Number (4111 •••• •••• 1111)" defaultValue="4111 2222 3333 4444" />
                  <div className="card-row">
                    <input type="text" placeholder="MM/YY" defaultValue="09/29" />
                    <input type="password" placeholder="CVV" defaultValue="123" />
                  </div>
                </div>
              )}
            </div>

            <div className="payment-actions">
              <button className="cancel-btn" onClick={() => setShowPaymentModal(false)}>Cancel</button>
              <button className="confirm-pay-btn" onClick={handleSimulatedBankPayment}>
                Pay ₹{grandTotal} Securely
              </button>
            </div>
          </div>
        </div>
      )}

      {/* LOGIN / REGISTER MODAL */}
      {showAuthModal && (
        <div className="modal-overlay">
          <div className="payment-modal">
            <h3>{isRegisterMode ? "Create RK FoodieHub Account" : "Login to RK FoodieHub"}</h3>
            <form onSubmit={handleAuthSubmit} className="auth-form">
              {isRegisterMode && (
                <input
                  type="text"
                  placeholder="Full Name"
                  required
                  onChange={(e) => setAuthForm({ ...authForm, name: e.target.value })}
                />
              )}
              <input
                type="email"
                placeholder="Email"
                required
                onChange={(e) => setAuthForm({ ...authForm, email: e.target.value })}
              />
              <input
                type="password"
                placeholder="Password"
                required
                onChange={(e) => setAuthForm({ ...authForm, password: e.target.value })}
              />
              {isRegisterMode && (
                <>
                  <input
                    type="text"
                    placeholder="Phone Number"
                    onChange={(e) => setAuthForm({ ...authForm, phone: e.target.value })}
                  />
                  <input
                    type="text"
                    placeholder="Delivery Address"
                    onChange={(e) => setAuthForm({ ...authForm, address: e.target.value })}
                  />
                </>
              )}
              <button type="submit" className="confirm-pay-btn">
                {isRegisterMode ? "Register" : "Login"}
              </button>
            </form>
            <p className="switch-auth" onClick={() => setIsRegisterMode(!isRegisterMode)}>
              {isRegisterMode ? "Already have an account? Login" : "New user? Create account"}
            </p>
            <button className="cancel-btn" onClick={() => setShowAuthModal(false)}>Close</button>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;