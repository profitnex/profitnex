import ExchangeLogo from "@/components/exchange/ExchangeLogo";

export default function ExchangeSourcesGrid({
  categories = [],
  selectedCategory,
  onSelectCategory,
  selectedPlatform,
  onSelectPlatform,
  compact = false,
}) {
  const activeCategory = categories.find((item) => item.id === selectedCategory) || categories.find((item) => item.defaultSelected) || categories[0];
  const activePlatform = selectedPlatform || activeCategory?.platforms?.[0]?.name || "";

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-3">
        {categories.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => onSelectCategory?.(item.id, item.platforms?.[0]?.name || "")}
            className={`rounded-full px-5 py-2 text-sm font-semibold ${activeCategory?.id === item.id ? "bg-blue-600 text-white" : "border border-slate-200 bg-white text-slate-700"}`}
          >
            {item.label}
          </button>
        ))}
      </div>

      <div className={`grid grid-cols-1 gap-3 ${compact ? "md:grid-cols-2 xl:grid-cols-4" : "md:grid-cols-2 xl:grid-cols-4"}`}>
        {(activeCategory?.platforms || []).map((item) => {
          const isSelected = activePlatform === item.name;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectPlatform?.(item.name)}
              className={`flex items-center gap-3 rounded-[1.25rem] border px-4 py-4 text-left transition ${isSelected ? "border-blue-600 bg-blue-50" : "border-slate-200 bg-white"}`}
            >
              <ExchangeLogo src={item.logo} alt={item.name} size="md" />
              <div>
                <p className="font-semibold text-slate-900">{item.name}</p>
                <p className="text-xs text-slate-500">{item.badge}</p>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
