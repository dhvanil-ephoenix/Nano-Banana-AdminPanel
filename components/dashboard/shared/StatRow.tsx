interface StatRowProps {
  label: string;
  value: string | number;
  isAlternate?: boolean;
}

export default function StatRow({ label, value, isAlternate = false }: StatRowProps) {
  return (
    <div
      className={`px-4 py-3 transition-colors ${
        isAlternate ? 'bg-background hover:bg-background/70' : 'bg-white hover:bg-background/50'
      }`}
    >
      <div className="flex items-center justify-between">
        <p className="text-xs text-secondary font-body">{label}</p>
        <p className="text-lg font-bold text-primary font-body">{value}</p>
      </div>
    </div>
  );
}
