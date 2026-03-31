// import cookieParser from "cookie-parser"
// import express from "express"
// import cors from 'cors'
// import connectDb from "./config/db.js"
// import 'dotenv/config'
// import userRouter from "./routes/userRoute.js"
// import sellerRouter from "./routes/sellerroute.js"
// import connectCloudinary from "./config/cloudinary.js"
// import productRouter from "./routes/productRoutes.js"
// import cartRouter from "./routes/cartRoute.js"
// import addressRouter from "./routes/addressRoute.js"
// import orderRouter from "./routes/orderRoute.js"

// const app = express()
// const port = process.env.PORT || 4000

// await connectDb()
// await connectCloudinary()

// // Allow multiple origins 
// const allowedOrigins = ['http://localhost:5173']

// //MiddleWare Configuration
// app.use(express.json())
// app.use(cookieParser())
// app.use(cors({origin: allowedOrigins, credentials: true}))


// app.get('/',(req,res)=> res.send("API Working...."))
// app.use('/api/user', userRouter)
// app.use('/api/seller', sellerRouter)
// app.use('/api/product', productRouter)
// app.use('/api/cart', cartRouter)
// app.use('/api/address', addressRouter)
// app.use('/api/order', orderRouter)


// app.listen(port, ()=> {
//     console.log(`Server is running on http://localhost:${port}`)
// })

import cookieParser from "cookie-parser";
import express from "express";
import cors from "cors";
import connectDb from "./config/db.js";
import "dotenv/config";
import userRouter from "./routes/userRoute.js";
import sellerRouter from "./routes/sellerRoute.js";
import connectCloudinary from "./config/cloudinary.js";
import productRouter from "./routes/productRoutes.js";
import cartRouter from "./routes/cartRoute.js";
import addressRouter from "./routes/addressRoute.js";
import orderRouter from "./routes/orderRoute.js";
import feedbackRoutes from "./routes/feedbackRoute.js";
import path from "path";                    // ✅ added
import { fileURLToPath } from "url";        // ✅ added

const app = express();
const port = process.env.PORT || 4000;

// ✅ Fix __dirname for ES Modules
const __filename = fileURLToPath(import.meta.url);
//const __dirname = path.dirname(__filename);
const __dirname = path.resolve();

await connectDb();
await connectCloudinary();

// Allow multiple origins
const allowedOrigins = ["http://localhost:5173", "http://localhost:5174"];

// Middleware Configuration
app.use(express.json());
app.use(cookieParser());
app.use(cors({ origin: allowedOrigins, credentials: true }));

// ✅ Serve Invoice PDFs
app.use("/invoices", express.static(path.join(__dirname, "invoices")));  // <-- added line

app.get("/", (req, res) => res.send("API Working...."));
app.use("/api/user", userRouter);
app.use("/api/seller", sellerRouter);
app.use("/api/product", productRouter);
app.use("/api/cart", cartRouter);
app.use("/api/address", addressRouter);
app.use("/api/order", orderRouter);
app.use("/api/contact", feedbackRoutes);

app.listen(port, () => console.log(`Server running on port ${port}`));
