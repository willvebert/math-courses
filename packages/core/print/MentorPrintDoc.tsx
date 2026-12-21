/** Lazy-loaded Mentor print preview (Call Sheet / Portfolio). */
import { CallSheetView, PortfolioView, type CallSheetData, type PortfolioData } from "./PrintSheets.tsx";
import { PrintPreview } from "./PrintPreview.tsx";

export function MentorPrintDoc(props: { kind: "call" | "portfolio"; callData: CallSheetData; portfolio: PortfolioData; onClose: () => void }) {
  return (
    <PrintPreview title={props.kind === "call" ? "Call Sheet" : "Portfolio"} onClose={props.onClose}>
      {props.kind === "call" ? <CallSheetView data={props.callData} /> : <PortfolioView data={props.portfolio} />}
    </PrintPreview>
  );
}
