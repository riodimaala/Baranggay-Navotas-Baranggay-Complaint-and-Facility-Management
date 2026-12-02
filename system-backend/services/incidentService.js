import { query } from "../config/db.js";
import { HttpError } from "../utils/errors.js";
import { refNo, nowHHMM, todayStr, TIME_RE } from "../utils/format.js";
import { notify, notifyRole } from "./notificationService.js";

export const INCIDENT_TYPES = ["Disturbance or fight", "Theft", "Accident", "Fire", "Flooding", "Other"];

const SELECT = `SELECT i.*, t.name AS tanod_name FROM incident_reports i JOIN users t ON t.id = i.tanod_id`;

const dto = (i) => ({
  id: i.id,
  reference: refNo("INC", i.id),
  linkedTo: i.complaint_id ? refNo("CMP", i.complaint_id) : "Self-reported",
  type: i.type,
  house: i.house,
  tanod: i.tanod_name,
  time: i.incident_time,
  details: i.details,
  action: i.action,
  outcome: i.outcome,
  status: i.status,
  createdAt: i.created_at,
});

// ---------------- tanod ----------------
// An incident the tanod saw himself (nobody dispatched him).
export async function createSelf(tanod, body) {
  const e = {};
  const type = String(body.type ?? "").trim();
  const house = String(body.house ?? "").trim();
  const details = String(body.description ?? "").trim();
  const action = String(body.action ?? "").trim();
  const rawTime = String(body.time ?? "").trim();
  let time = nowHHMM();
  if (rawTime) {
    if (TIME_RE.test(rawTime)) time = rawTime;
    else {
      const d = new Date(rawTime);
      if (!Number.isNaN(d.getTime())) time = d.toTimeString().slice(0, 5);
      else e.time = "Enter a valid time.";
    }
  }
  if (!type) e.type = "Choose the type of incident.";
  else if (type.length > 40) e.type = "Type is too long (max 40 characters).";
  if (!house) e.house = "Enter the house number or place.";
  else if (house.length > 60) e.house = "Too long.";
  if (!details) e.description = "Describe what happened.";
  else if (details.length > 1000) e.description = "Too long (max 1000 characters).";
  if (!action) e.action = "Enter the action you took.";
  else if (action.length > 1000) e.action = "Too long (max 1000 characters).";
  if (Object.keys(e).length) throw new HttpError(400, "Please fix the highlighted fields.", e);

  const r = await query(
    `INSERT INTO incident_reports (complaint_id, tanod_id, type, house, incident_time, details, action, outcome, source, status)
     VALUES (NULL, ?, ?, ?, ?, ?, ?, 'Self-reported', 'Self-reported', 'Submitted')`,
    [tanod.id, type, house, `${todayStr()} ${time}:00`, details, action]
  );
  await notifyRole("admin", "info", "Incident report submitted", `${refNo("INC", r.insertId)} by ${tanod.name} (${type}) is waiting for review.`);
  return { reference: refNo("INC", r.insertId), status: "Submitted" };
}

export async function history(tanodId) {
  const rows = await query(SELECT + " WHERE i.tanod_id = ? ORDER BY i.id DESC", [tanodId]);
  return rows.map(dto);
}

// ---------------- admin ----------------
export async function listAll(status) {
  const rows = await query(SELECT + (status ? " WHERE i.status = ?" : "") + " ORDER BY i.id DESC", status ? [status] : []);
  return rows.map(dto);
}

// Close the case: the report is closed and the complaint it came from is marked resolved.
export async function close(id) {
  const r = await query("UPDATE incident_reports SET status = 'Closed' WHERE id = ? AND status = 'Submitted'", [id]);
  if (!r.affectedRows) throw new HttpError(409, "This report is already closed or does not exist.");
  const [i] = await query(SELECT + " WHERE i.id = ?", [id]);
  if (i.complaint_id) {
    await query("UPDATE complaints SET status = 'Resolved' WHERE id = ? AND status = 'Report submitted'", [i.complaint_id]);
    const [c] = await query("SELECT user_id FROM complaints WHERE id = ?", [i.complaint_id]);
    if (c) await notify(c.user_id, "success", "Complaint resolved", `${refNo("CMP", i.complaint_id)} · the barangay closed your case.`);
  }
  await notify(i.tanod_id, "success", "Case closed", `The admin closed ${refNo("INC", id)}. Thank you for your report.`);
  return dto(i);
}
