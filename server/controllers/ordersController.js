// import Order from "../models/Orders.js";
// import Product from "../models/Product.js";
// import stripe from "stripe"


// // Place Order COD : /api/order/cod
// export const placeOrderCOD = async (req, res) => {
//   try {
//     const userId = req.userId;
//     const { items, address } = req.body;
//     if (!address || items.length === 0) {
//       res.json({ success: false, message: "Invalid Data" });
//     }

//     // Calculate Amount Usnig Items
//     let amount = await items.reduce(async (acc, item) => {
//       const product = await Product.findById(item.product);
//       return (await acc) + product.offerPrice * item.quantity;
//     }, 0);

//     // Add Tax charge (2%)
//     amount += Math.floor(amount * 0.02);

//     await Order.create({
//       userId,
//       items,
//       amount,
//       address,
//       paymentType: "COD",
//     });

//     res.json({ success: true, message: "Order placed Successfully" });
//   } catch (error) {
//     console.log(error.message);
//     res.json({ success: false, message: error.message });
//   }
// };

// // Get Orders by User ID : /api/order/user

// export const getUserOrders = async (req, res) => {
//   try {
//     const userId = req.userId;
//     const orders = await Order.find({
//         userId,
//         $or: [{ paymentType : "COD"}, { isPaid: true}]
//     }).populate("items.product address").sort({ createdAt : -1 });

//     res.json({ success: true, message: orders });
//   } catch (error) {
//     console.log(error.message);
//     res.json({ success: false, message: error.message });
//   }
// };

// // Get All orders for seller / admin : /api/order/seller

// export const getAllOrders = async (req, res) => {
//   try {
//     const orders = await Order.find({
//         $or: [{ paymentType : "COD"}, { isPaid: true}]
//     }).populate("items.product address").sort({ createdAt : -1 });
//     res.json({ success: true, orders });
//   } catch (error) {
//     console.log(error.message);
//     res.json({ success: false, message: error.message });
//   }
// };



import Order from "../models/Orders.js";
import Product from "../models/Product.js";
import stripe from "stripe";
import { sendEmail } from "../utils/sendEmail.js";
import User from "../models/User.js";

// Place Order COD : /api/order/cod
export const placeOrderCOD = async (req, res) => {
  try {
    const userId = req.userId;
    const { items, address } = req.body;
    if (!address || items.length === 0) {
      return res.json({ success: false, message: "Invalid Data" });
    }

    // Calculate Amount Using Items
    let amount = await items.reduce(async (acc, item) => {
      const product = await Product.findById(item.product);
      return (await acc) + product.offerPrice * item.quantity;
    }, 0);

    // Add Tax charge (2%)
    amount += Math.floor(amount * 0.02);

    // ✅ Create order
    const order = await Order.create({
      userId,
      items,
      amount,
      address,
      paymentType: "COD",
    });

    // ✅ Get user details for email
    const user = await User.findById(userId);

    // ✅ Prepare Email (HTML)
    let orderItemsHTML = "";

    for (const item of items) {
      const product = await Product.findById(item.product);
      orderItemsHTML += `
        <tr>
          <td style="padding: 8px; border-bottom: 1px solid #ddd;">${product.name}</td>
          <td style="padding: 8px; border-bottom: 1px solid #ddd;">${item.quantity}</td>
          <td style="padding: 8px; border-bottom: 1px solid #ddd;">$${product.offerPrice}</td>
          <td style="padding: 8px; border-bottom: 1px solid #ddd;">$${product.offerPrice * item.quantity}</td>
        </tr>
      `;
    }

    const message = `
      <div style="background-color: #121212; color: white; padding: 20px; border-radius: 8px;">
        <h2>Thank you for your order, ${user.name || "Customer"}!</h2>
        <p>Your order ID is <b>${order._id}</b>.</p>
        <p>We’ll notify you once your items are shipped.</p>

        <h3>Order Summary:</h3>
        <table width="100%" style="border-collapse: collapse; margin-top: 10px; color: white;">
          <thead>
            <tr style="background-color: #4fbf8b;">
              <th style="padding: 8px; text-align: left;">Product</th>
              <th style="padding: 8px; text-align: left;">Qty</th>
              <th style="padding: 8px; text-align: left;">Price</th>
              <th style="padding: 8px; text-align: left;">Total</th>
            </tr>
          </thead>
          <tbody>
            ${orderItemsHTML}
          </tbody>
        </table>

        <p style="margin-top: 15px; font-size: 16px;"><b>Total Amount: $${amount}</b></p>
        <br/>
        <p>– The GreenCart Team 🌱</p>
      </div>
    `;

    // ✅ Send confirmation email
    if (user.email) {
      await sendEmail(
        user.email,
        "GreenCart Order Confirmation ✅",
        message
      );
    }

    res.json({
      success: true,
      message: "Order placed successfully and confirmation email sent!",
    });
  } catch (error) {
    console.log("Order Error:", error.message);
    res.json({ success: false, message: error.message });
  }
};

// Get Orders by User ID : /api/order/user
export const getUserOrders = async (req, res) => {
  try {
    const userId = req.userId;
    const orders = await Order.find({
      userId,
      $or: [{ paymentType: "COD" }, { isPaid: true }],
    })
      .populate("items.product address")
      .sort({ createdAt: -1 });

    res.json({ success: true, message: orders });
  } catch (error) {
    console.log(error.message);
    res.json({ success: false, message: error.message });
  }
};

// Get All orders for seller / admin : /api/order/seller
export const getAllOrders = async (req, res) => {
  try {
    const orders = await Order.find({
      $or: [{ paymentType: "COD" }, { isPaid: true }],
    })
      .populate("items.product address")
      .sort({ createdAt: -1 });

    res.json({ success: true, orders });
  } catch (error) {
    console.log(error.message);
    res.json({ success: false, message: error.message });
  }
};
