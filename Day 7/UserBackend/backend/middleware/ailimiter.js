import rateLimit from "express-rate-limit";
const aiLimiter = rateLimit({
  windowMs: 1 * 60 * 1000, // 15 minutes
  limit: 5,
  message: { message: "Too many requests from this IP, please try again later." },
  standardHeaders: true, // Return rate limit info in the `RateLimit-*` headers
  legacyHeaders: false, // Disable the `X-RateLimit-*` headers
});

export default aiLimiter;