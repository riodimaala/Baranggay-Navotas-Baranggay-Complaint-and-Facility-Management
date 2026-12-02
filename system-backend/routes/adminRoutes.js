import { Router } from "express";
import * as c from "../controllers/adminController.js";

const router = Router();

router.get("/summary", c.summary);
router.get("/analytics", c.analytics);
router.get("/tanods", c.tanods);

router.get("/accounts", c.listAccounts); // ?status=Pending|Approved|Rejected
router.patch("/accounts/:id/approve", c.approveAccount);
router.patch("/accounts/:id/reject", c.rejectAccount); // { reason }
router.get("/accounts/:id/id-file", c.accountIdFile);

router.get("/reservations", c.listReservations); // ?status=Pending,Approved
router.patch("/reservations/:id/approve", c.approveReservation);
router.patch("/reservations/:id/reject", c.rejectReservation); // { reason }
router.patch("/reservations/:id/schedule", c.scheduleReservation); // { date, time }
router.patch("/reservations/:id/pickup", c.pickupReservation);
router.post("/reservations/:id/notify-return", c.notifyReturn);
router.patch("/reservations/:id/return", c.returnReservation);

router.get("/complaints", c.listComplaints);
router.patch("/complaints/:id/dispatch", c.dispatchComplaint); // { tanodId }
router.patch("/complaints/:id/resolve", c.resolveComplaint);
router.patch("/complaints/:id/reject", c.rejectComplaint); // { reason }

router.get("/reports", c.listReports);
router.patch("/reports/:id/close", c.closeReport);

router.get("/notices", c.listNotices);
router.post("/notices", c.createNotice); // { audience, type, title, message }

export default router;
