import * as accounts from "../services/accountService.js";
import * as reservations from "../services/reservationService.js";
import * as complaints from "../services/complaintService.js";
import * as incidents from "../services/incidentService.js";
import * as notices from "../services/noticeService.js";
import * as stats from "../services/analyticsService.js";

import { idParam as id } from "../utils/format.js";
const body = (req) => req.body || {};

export const summary = async (_req, res) => res.json(await stats.summary());
export const analytics = async (_req, res) => res.json(await stats.analytics());
export const tanods = async (_req, res) => res.json(await stats.tanods());

export const listAccounts = async (req, res) => res.json(await accounts.list(req.query.status));
export const approveAccount = async (req, res) => res.json(await accounts.approve(id(req)));
export const rejectAccount = async (req, res) => res.json(await accounts.reject(id(req), body(req).reason));
export const accountIdFile = async (req, res) => res.sendFile(await accounts.idFilePath(id(req)));

export const listReservations = async (req, res) => res.json(await reservations.listAll(req.query.status));
export const approveReservation = async (req, res) => res.json(await reservations.approve(id(req)));
export const rejectReservation = async (req, res) => res.json(await reservations.reject(id(req), body(req).reason));
export const scheduleReservation = async (req, res) => res.json(await reservations.schedule(id(req), body(req)));
export const pickupReservation = async (req, res) => res.json(await reservations.pickedUp(id(req)));
export const notifyReturn = async (req, res) => res.json(await reservations.notifyReturn(id(req)));
export const returnReservation = async (req, res) => res.json(await reservations.returned(id(req)));

export const listComplaints = async (req, res) => res.json(await complaints.listAll(req.query.status));
export const dispatchComplaint = async (req, res) => res.json(await complaints.dispatch(id(req), body(req).tanodId));
export const resolveComplaint = async (req, res) => res.json(await complaints.resolve(id(req)));
export const rejectComplaint = async (req, res) => res.json(await complaints.reject(id(req), body(req).reason));

export const listReports = async (req, res) => res.json(await incidents.listAll(req.query.status));
export const closeReport = async (req, res) => res.json(await incidents.close(id(req)));

export const listNotices = async (_req, res) => res.json(await notices.listAll());
export const createNotice = async (req, res) => res.status(201).json(await notices.create(req.user, body(req)));
