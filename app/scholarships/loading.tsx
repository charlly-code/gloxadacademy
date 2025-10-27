export default function Loading() {
  return (
    <div className="w-full max-w-6xl mx-auto px-6 mt-[70px] mb-5">
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
        {Array(6).fill(null).map((_, i) => (
          <div key={i} className="p-4 bg-gray-100 rounded animate-pulse h-40" />
        ))}
      </div>
    </div>
  );
}


