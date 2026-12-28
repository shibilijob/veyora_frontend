export default function PageLoader() {
  return (
    <div
      className="section flex min-h-[52vh] flex-col items-center justify-center gap-3 text-center"
      role="status"
      aria-live="polite"
    >
      <span className="animate-pulse font-(--serif) text-4xl italic text-[#a88f67]">
        V.
      </span>
      <p className="eyebrow">LOADING VEYORA.LUX</p>
    </div>
  );
}
