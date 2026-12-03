package com.rktech.rk_foodiehub_backend.controller;

import com.razorpay.Order;
import com.razorpay.RazorpayClient;
import com.razorpay.Utils;
import com.rktech.rk_foodiehub_backend.entity.FoodOrder;
import com.rktech.rk_foodiehub_backend.repository.FoodOrderRepository;
import org.json.JSONObject;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;



@RestController
@RequestMapping("/api/orders")
@CrossOrigin(origins = "*")
public class PaymentOrderController {

    private final FoodOrderRepository foodOrderRepository;

    @Value("${razorpay.key.id}")
    private String razorpayKeyId;

    @Value("${razorpay.key.secret}")
    private String razorpayKeySecret;

    public PaymentOrderController(FoodOrderRepository foodOrderRepository) {
        this.foodOrderRepository = foodOrderRepository;
    }

    // 1. Create Razorpay Payment Order (Amount in INR)
    @PostMapping("/create-payment")
    public ResponseEntity<?> createPaymentOrder(@RequestBody Map<String, Object> data) {
        try {
            double amount = Double.parseDouble(data.get("amount").toString());
            int amountInPaise = (int) Math.round(amount * 100); // Razorpay takes paise (₹1 = 100 paise)

            Map<String, Object> response = new HashMap<>();
            response.put("keyId", razorpayKeyId);
            response.put("amount", amountInPaise);
            response.put("currency", "INR");

            // Check if real Razorpay test keys are configured
            if (razorpayKeyId.startsWith("rzp_test_") && !razorpayKeyId.contains("demo")) {
                RazorpayClient client = new RazorpayClient(razorpayKeyId, razorpayKeySecret);
                JSONObject orderRequest = new JSONObject();
                orderRequest.put("amount", amountInPaise);
                orderRequest.put("currency", "INR");
                orderRequest.put("receipt", "rk_rcpt_" + System.currentTimeMillis());

                Order razorpayOrder = client.orders.create(orderRequest);
                response.put("razorpayOrderId", razorpayOrder.get("id"));
                response.put("mode", "RAZORPAY_LIVE_TEST");
            } else {
                // Built-in Bank/UPI Simulation Mode if keys not yet added
                response.put("razorpayOrderId", "order_rk_" + UUID.randomUUID().toString().substring(0, 10));
                response.put("mode", "SIMULATED_BANK_UPI");
            }

            return ResponseEntity.ok(response);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of("message", "Payment order creation failed: " + e.getMessage()));
        }
    }

    // 2. Verify Payment & Save Confirmed Order to MySQL
    @PostMapping("/verify-and-place")
    public ResponseEntity<?> verifyAndPlaceOrder(@RequestBody Map<String, Object> payload) {
        try {
            String razorpayOrderId = (String) payload.get("razorpayOrderId");
            String razorpayPaymentId = (String) payload.get("razorpayPaymentId");
            String razorpaySignature = (String) payload.get("razorpaySignature");

            // Verify HMAC Signature if real Razorpay signature is sent
            if (razorpaySignature != null && !razorpaySignature.equals("SIMULATED_SIG")) {
                JSONObject options = new JSONObject();
                options.put("razorpay_order_id", razorpayOrderId);
                options.put("razorpay_payment_id", razorpayPaymentId);
                options.put("razorpay_signature", razorpaySignature);

                boolean isValid = Utils.verifyPaymentSignature(options, razorpayKeySecret);
                if (!isValid) {
                    return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                            .body(Map.of("message", "Payment signature verification failed!"));
                }
            }

            // Build & Save FoodOrder
            FoodOrder order = new FoodOrder();
            order.setUserId(payload.get("userId") != null ? Long.valueOf(payload.get("userId").toString()) : 1L);
            order.setCustomerName((String) payload.get("customerName"));
            order.setCustomerPhone((String) payload.get("customerPhone"));
            order.setDeliveryAddress((String) payload.get("deliveryAddress"));
            order.setTotalAmount(Double.valueOf(payload.get("totalAmount").toString()));
            order.setRazorpayOrderId(razorpayOrderId);
            order.setRazorpayPaymentId(razorpayPaymentId);
            order.setPaymentStatus("PAID");
            order.setOrderStatus("PLACED");

            // Map cart items
            Object rawItems = payload.get("items");
if (rawItems instanceof List) {
    for (Object itemObj : (List<?>) rawItems) {
        Map<?, ?> itemMap = (Map<?, ?>) itemObj;
        com.rktech.rk_foodiehub_backend.entity.OrderItem oi = new com.rktech.rk_foodiehub_backend.entity.OrderItem();
        oi.setFoodItemId(Long.valueOf(itemMap.get("foodItemId").toString()));
        oi.setFoodName(itemMap.get("foodName").toString());
        oi.setQuantity(Integer.valueOf(itemMap.get("quantity").toString()));
        oi.setPrice(Double.valueOf(itemMap.get("price").toString()));
        order.getItems().add(oi);
    }
}
            
            

            FoodOrder savedOrder = foodOrderRepository.save(order);
            return new ResponseEntity<>(savedOrder, HttpStatus.CREATED);

        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of("message", "Order placement failed: " + e.getMessage()));
        }
    }

    // 3. Get Orders for a User
    @GetMapping("/user/{userId}")
    public ResponseEntity<List<FoodOrder>> getUserOrders(@PathVariable Long userId) {
        return ResponseEntity.ok(foodOrderRepository.findByUserIdOrderByOrderTimeDesc(userId));
    }

    // 4. Get All Orders (Admin Dashboard)
    @GetMapping
    public ResponseEntity<List<FoodOrder>> getAllOrders() {
        return ResponseEntity.ok(foodOrderRepository.findAllByOrderByOrderTimeDesc());
    }

    // 5. Update Order Delivery Status (Admin)
    @PutMapping("/{orderId}/status")
    public ResponseEntity<?> updateOrderStatus(@PathVariable Long orderId, @RequestParam String status) {
        return foodOrderRepository.findById(orderId).map(order -> {
            order.setOrderStatus(status);
            return ResponseEntity.ok(foodOrderRepository.save(order));
        }).orElse(ResponseEntity.notFound().build());
    }
}