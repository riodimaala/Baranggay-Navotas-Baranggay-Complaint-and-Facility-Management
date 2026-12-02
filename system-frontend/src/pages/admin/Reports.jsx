import { useOutletContext } from "react-router-dom";
import Pill from "../../components/portal/Pill";
import Bt from "../../components/portal/Bt";
import KeyValue from "../../components/portal/KeyValue";
import { useToast } from "../../hooks/useToast";

export default function Reports() {
  const { rep, closeReport } = useOutletContext();
  const toast = useToast();
  const close = async (r) => {
    try { await closeReport(r.id); toast.success("Case closed", `${r.ref} - the resident was notified`); }
    catch (e) { toast.error("Action failed", e.message); }
  };
  return (
    <section className="view">
      <div className="box" style={{ marginBottom: 18 }}>
        <h2 style={{ fontSize: "1.4rem", marginBottom: 4 }}>Incident Reports</h2>
        <p className="sub">Reports submitted by tanod. Close the case once you have reviewed it.</p>
      </div>
      <div className="cards2">
        {rep.length === 0 && <div className="box"><div className="empty">No reports yet.</div></div>}
        {rep.map((r) => (
          <div className="box" key={r.id}>
            <div className="rh"><b>{r.ref}</b><Pill status={r.status} /></div>
            <KeyValue rows={[["Linked to", r.link], ["Tanod", r.tanod], ["Time", r.time], ["What was found", r.details], ["Action taken", r.action], ["Outcome", r.outcome]]} />
            {r.status === "Submitted" && <div className="acts"><Bt kind="okb" onClick={() => close(r)}>Close case</Bt></div>}
          </div>
        ))}
      </div>
    </section>
  );
}
