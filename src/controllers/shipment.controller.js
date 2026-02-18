const pool = require("../config/db");

exports.createShipment = async (req, res, next) => {
  try {
    const { title, origin, destination } = req.body;

    const shipment = await pool.query(
      "INSERT INTO shipments (title,origin,destination) VALUES ($1,$2,$3) RETURNING *",
      [title, origin, destination]
    );

    res.status(201).json(shipment.rows[0]);
  } catch (err) {
    next(err);
  }
};

exports.getShipment = async (req, res, next) => {
  try {
    const shipment = await pool.query(
      "SELECT * FROM shipments WHERE id=$1",
      [req.params.id]
    );

    if (!shipment.rows.length)
      return res.status(404).json({ message: "Not found" });

    res.json(shipment.rows[0]);
  } catch (err) {
    next(err);
  }
};

exports.updateStatus = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    const shipmentResult = await pool.query(
      "SELECT status FROM shipments WHERE id=$1",
      [id]
    );

    if (!shipmentResult.rows.length) {
      return res.status(404).json({ message: "Shipment not found" });
    }

    const currentStatus = shipmentResult.rows[0].status;

    const validTransitions = {
      CREATED: "IN_TRANSIT",
      IN_TRANSIT: "DELIVERED"
    };

    if (validTransitions[currentStatus] !== status) {
      return res.status(400).json({
        message: `Invalid status transition from ${currentStatus} to ${status}`
      });
    }

    const updatedShipment = await pool.query(
      "UPDATE shipments SET status=$1 WHERE id=$2 RETURNING *",
      [status, id]
    );

    res.json(updatedShipment.rows[0]);
  } catch (err) {
    next(err);
  }
};

exports.getAllShipments = async (req, res, next) => {
  try {
    const { page = 1, limit = 5, status } = req.query;
    const offset = (page - 1) * limit;

    let query = "SELECT * FROM shipments";
    let values = [];
    let count = 1;

    if (status) {
      query += ` WHERE status=$${count}`;
      values.push(status);
      count++;
    }

    query += ` ORDER BY created_at DESC LIMIT $${count} OFFSET $${count + 1}`;
    values.push(limit, offset);

    const shipments = await pool.query(query, values);

    res.json(shipments.rows);
  } catch (err) {
    next(err);
  }
};

exports.assignDriver = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { driverId } = req.body;

    const driverCheck = await pool.query(
      "SELECT * FROM users WHERE id=$1 AND role='driver'",
      [driverId]
    );

    if (!driverCheck.rows.length) {
      return res.status(400).json({ message: "Driver not found" });
    }

    const updatedShipment = await pool.query(
      "UPDATE shipments SET driver_id=$1 WHERE id=$2 RETURNING *",
      [driverId, id]
    );

    res.json(updatedShipment.rows[0]);
  } catch (err) {
    next(err);
  }
};

