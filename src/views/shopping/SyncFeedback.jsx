import { useShopStore } from "../../store/useShopStore";

export function SyncNotice() {
  const notice = useShopStore((s) => s.syncNotice);
  return notice ? <p className="feedback" role="status">{notice}</p> : null;
}

export function SyncError({ message }) {
  const retry = useShopStore((s) => s.syncFromBackend);
  return (
    <section className="section text-center" role="alert">
      <p className="feedback">{message}</p>
      <button className="button button-dark" onClick={retry}>Try again</button>
    </section>
  );
}

