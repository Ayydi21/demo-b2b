export default function Loading() {
  return (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/30 backdrop-blur-md">

      <div className="bg-white/95 rounded-3xl shadow-2xl px-12 py-10 text-center border">

        {/* Outer Ring */}
        <div className="relative w-20 h-20 mx-auto">

          <div
            className="
              absolute inset-0
              rounded-full
              border-4
              border-amber-200
            "
          />

          <div
            className="
              absolute inset-0
              rounded-full
              border-4
              border-transparent
              border-t-amber-500
              animate-spin
            "
          />

          <div
            className="
              absolute
              inset-3
              flex
              items-center
              justify-center
              text-3xl
            "
          >
            💎
          </div>

        </div>

        <h2 className="mt-6 text-xl font-bold text-slate-800">
          RAJKOS Jewels LLP
        </h2>

        <p className="mt-2 text-gray-500">
          Loading your experience...
        </p>

        <div className="mt-5 flex justify-center gap-1">
          <span className="w-2 h-2 rounded-full bg-amber-400 animate-bounce" />
          <span
            className="w-2 h-2 rounded-full bg-amber-500 animate-bounce"
            style={{
              animationDelay: "0.15s",
            }}
          />
          <span
            className="w-2 h-2 rounded-full bg-amber-600 animate-bounce"
            style={{
              animationDelay: "0.3s",
            }}
          />
        </div>

      </div>

    </div>
  );
}