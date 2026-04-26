export default function SocialLogin() {
  return (
    <div className="mt-5">
      <div className="relative py-3">
        <div className="absolute inset-0 flex items-center">
          <span className="w-full border-t border-slate-200" />
        </div>
        <p className="relative mx-auto w-fit bg-white px-3 text-xs font-medium text-slate-500">
          Hoặc tiếp tục với
        </p>
      </div>

      <div className="mt-3 grid grid-cols-2 gap-3">
        <button
          type="button"
          className="rounded-xl border border-slate-300 px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:border-blue-500 hover:text-blue-700"
        >
          Google
        </button>
        <button
          type="button"
          className="rounded-xl border border-slate-300 px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:border-blue-500 hover:text-blue-700"
        >
          Facebook
        </button>
      </div>
    </div>
  );
}
