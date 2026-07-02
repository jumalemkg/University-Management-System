export default function Loading({ label = 'Loading…' }) {
  return (
    <div className="flex min-h-[40vh] flex-col items-center justify-center gap-3 text-neutral">
      <span className="h-9 w-9 animate-spin rounded-full border-[3px] border-slate-200 border-t-gold" />
      <p className="text-sm">{label}</p>
    </div>
  )
}
