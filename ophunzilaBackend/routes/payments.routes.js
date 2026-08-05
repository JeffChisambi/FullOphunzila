const express       = require("express");
const router        = express.Router();
const pool = require("../models/db");
const { protectRoute } = require("../middleware/auth.middleware");
const { success, error } = require("../utils/response");

const PLAN_CONFIG = {
  free: { amount: 0, status: "verified" },
  monthly: { amount: 10000, status: "pending" },
  term: { amount: 25000, status: "pending" },
};

/*
  POST /payments/initiate
  Records the student's chosen payment plan so onboarding, payments,
  and admin views share the same source of truth.
*/
router.post("/initiate", protectRoute, async (req, res) => {
  const { plan } = req.body;

  if (!plan || !PLAN_CONFIG[plan]) {
    return error(res, 'plan must be "free", "monthly", or "term".');
  }

  try {
    const config = PLAN_CONFIG[plan];
    const result = await pool.query(
      `INSERT INTO payments (user_id, amount, status, plan)
       VALUES ($1, $2, $3, $4)
       RETURNING *`,
      [req.user.userId, config.amount, config.status, plan]
    );

    return success(res, {
      payment: result.rows[0],
      plan,
      message: `${plan} plan activated.`,
    });
  } catch (err) {
    console.error("initiate payment error:", err.message);
    return error(res, "Could not record payment plan.", 500);
  }
});

/*
  POST /payments/verify
  Verifies the transaction with Paychangu using the secret key.
*/
router.post("/verify", protectRoute, async (req, res) => {
  const { tx_ref } = req.body;
  if (!tx_ref) return error(res, "Missing tx_ref");

  try {
    const secretKey = process.env.PAYCHANGU_SECRET_KEY;
    const response = await fetch(`https://api.paychangu.com/verify-payment/${tx_ref}`, {
      method: "GET",
      headers: {
        Accept: "application/json",
        Authorization: `Bearer ${secretKey}`,
      },
    });

    const data = await response.json();
    
    // Paychangu returns success status in data.status
    if (data.status === "success") {
      // Extract the original payment ID if we encoded it as MSCE-{id}-{timestamp}
      const parts = tx_ref.split("-");
      const paymentId = parts[1];

      if (paymentId) {
        await pool.query(
          `UPDATE payments SET status = 'verified' WHERE id = $1 AND user_id = $2`,
          [paymentId, req.user.userId]
        );
      }

      return success(res, { verified: true, data });
    } else {
      return error(res, "Payment verification failed.");
    }
  } catch (err) {
    console.error("Verify payment error:", err.message);
    return error(res, "Server error verifying payment.", 500);
  }
});

router.get("/me", protectRoute, async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT *
       FROM payments
       WHERE user_id = $1
       ORDER BY created_at DESC`,
      [req.user.userId]
    );

    return success(res, { payments: result.rows });
  } catch (err) {
    console.error("get my payments error:", err.message);
    return error(res, "Could not retrieve payments.", 500);
  }
});

module.exports = router;
