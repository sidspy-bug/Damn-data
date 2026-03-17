export function BusinessLogosStrip() {
  const brands = [
    { name: "Sales Ops", color: "from-blue-500 to-cyan-400" },
    { name: "Finance", color: "from-emerald-500 to-teal-400" },
    { name: "Marketing", color: "from-violet-500 to-fuchsia-400" },
    { name: "Operations", color: "from-amber-500 to-orange-400" }
  ];

  return (
    <div className="ui-panel mb-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">Business Insight Workspace</p>
          <h2 className="mt-1 text-lg font-semibold text-slate-900 dark:text-slate-100">Unified analytics across business teams</h2>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {brands.map((brand) => (
            <div
              key={brand.name}
              className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 shadow-sm dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
            >
              <span className={`h-4 w-4 rounded-full bg-gradient-to-br ${brand.color}`} />
              {brand.name}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
