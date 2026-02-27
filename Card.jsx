export default function Card({ children }) {
  return (
    <div className="
      bg-white/80
      backdrop-blur-md
      border border-slate-200
      rounded-2xl
      shadow-sm
      p-6
      transition
      hover:shadow-md
    ">
      {children}
    </div>
  );
}