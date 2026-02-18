const router = require("express").Router();
const pool = require("../config/db");
const auth = require("../middleware/auth");

router.get("/summary", auth, async (req, res, next) => {
  try {
    const total = await pool.query("SELECT COUNT(*) FROM shipments");
    const delivered = await pool.query(
      "SELECT COUNT(*) FROM shipments WHERE status='DELIVERED'"
    );

    res.json({
      totalShipments: total.rows[0].count,
      deliveredShipments: delivered.rows[0].count
    });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
