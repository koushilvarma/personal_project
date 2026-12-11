const GRADIENTS = [
  'from-indigo-500 to-violet-600 shadow-indigo-500/20',
  'from-cyan-500 to-blue-600 shadow-cyan-500/20',
  'from-emerald-500 to-teal-600 shadow-emerald-500/20',
  'from-amber-500 to-orange-600 shadow-amber-500/20',
  'from-rose-500 to-pink-600 shadow-rose-500/20',
  'from-fuchsia-500 to-purple-600 shadow-fuchsia-500/20',
];

function getMonogram(companyName) {
  const clean = String(companyName || '')
    .trim()
    .replace(/[^a-zA-Z0-9\s]/g, '');
  if (!clean) return 'CO';
  const words = clean.split(/\s+/).filter(Boolean);
  if (words.length >= 2) {
    return (words[0][0] + words[1][0]).toUpperCase();
  }
  return clean.slice(0, 2).toUpperCase();
}

function getGradientIndex(companyName) {
  const str = String(companyName || 'Company');
  let hash = 0;
  for (let i = 0; i < str.length; i += 1) {
    hash = (hash * 31 + str.charCodeAt(i)) % GRADIENTS.length;
  }
  return Math.abs(hash);
}

export default function CompanyAvatar({ name, size = 'md' }) {
  const monogram = getMonogram(name);
  const gradient = GRADIENTS[getGradientIndex(name)];
  const sizeClass =
    size === 'sm'
      ? 'h-8 w-8 text-[11px] rounded-lg'
      : size === 'lg'
        ? 'h-11 w-11 text-sm rounded-xl'
        : 'h-9 w-9 text-xs rounded-xl';

  return (
    <div
      className={`bg-gradient-to-br ${gradient} ${sizeClass} flex items-center justify-center font-semibold tracking-tight text-white shadow-md ring-1 ring-white/20 shrink-0 select-none`}
      aria-hidden="true"
    >
      {monogram}
    </div>
  );
}
