const router = require("express").Router();
const controller = require("../controllers/shipment.controller");
const auth = require("../middleware/auth");
const role = require("../middleware/role");

router.put("/:id/assign-driver", auth, role("admin"), controller.assignDriver);

router.post("/", auth, role("admin"), controller.createShipment);
router.get("/", auth, controller.getAllShipments);
router.get("/:id", auth, controller.getShipment);
router.put("/:id/status", auth, role("admin"), controller.updateStatus);

module.exports = router;
