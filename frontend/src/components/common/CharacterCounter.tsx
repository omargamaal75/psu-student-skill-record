interface CharacterCounterProps {
  current: number;
  max: number;
}

export function CharacterCounter({ current, max }: CharacterCounterProps) {
  const nearLimit = current >= max * 0.9;
  const overLimit = current > max;
  return (
    <span
      className={`text-xs ${
        overLimit ? 'font-semibold text-red-600' : nearLimit ? 'text-amber-600' : 'text-slate-400'
      }`}
    >
      {current}/{max}
    </span>
  );
}
