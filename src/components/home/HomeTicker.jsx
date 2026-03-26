"use client";

function normalizePosts(posts, text) {
  const list = Array.isArray(posts) ? posts : [];
  const clean = list.map((item) => String(item || "").trim()).filter(Boolean);
  if (clean.length) return clean;
  if (text) return [String(text).trim()];
  return [];
}

export default function HomeTicker({ posts, text }) {
  const items = normalizePosts(posts, text);
  if (!items.length) return null;

  const marqueeItems = [...items, ...items, ...items];

  return (
    <section className="border-y border-slate-200 text-black">
      <div className="mx-auto flex max-w-full items-center overflow-hidden px-4 py-3 sm:px-6 lg:px-8">
        <span className="mr-4 rounded-full bg-rose-600 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.24em] text-white">
          Live Post
        </span>
        <div className="relative flex-1 overflow-hidden">
          <div className="home-marquee whitespace-nowrap text-sm font-medium text-black">
            {marqueeItems.map((item, index) => (
              <span key={`${index}-${item}`} className="mx-8">
                {item}
                <span className="ml-8 text-rose-500">•</span>
              </span>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
