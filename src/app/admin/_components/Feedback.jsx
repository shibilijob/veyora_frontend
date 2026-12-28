export default function Feedback({ bannerError, bannerSuccess }) {
  return (
    <>
      {bannerError && (
        <div
          className="mb-5 border border-[#d6aca6] bg-[#f7ecea] px-4 py-3 text-[11px] text-[#8f3f36]"
          role="alert"
        >
          {bannerError}
        </div>
      )}
      {bannerSuccess && (
        <div
          className="mb-5 border border-[#b4cbb9] bg-[#ebf2ec] px-4 py-3 text-[11px] text-[#285437]"
          role="status"
        >
          {bannerSuccess}
        </div>
      )}
    </>
  );
}
