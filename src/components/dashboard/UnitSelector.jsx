const UNIT_TYPES = [
  { value: 'kg', label: 'kg (Kilogram)' },
  { value: 'gram', label: 'gram (g)' },
  { value: 'pcs', label: 'pcs (Pieces)' },
  { value: 'L', label: 'L (Litre)' },
  { value: 'ml', label: 'ml (Millilitre)' },
  { value: 'pack', label: 'pack' },
  { value: 'dozen', label: 'dozen' },
];

export function parseUnitString(unitStr = '1 kg') {
  const clean = String(unitStr || '1 kg').trim();
  const match = clean.match(/^(\d+(?:\.\d+)?)\s*(.+)$/);
  if (!match) return { amount: '1', unitType: 'kg' };
  const amount = match[1];
  const rawType = match[2].trim();
  const normalized = rawType.toLowerCase() === 'g' ? 'gram' : rawType;
  const matchedOption = UNIT_TYPES.find(
    (u) => u.value.toLowerCase() === normalized.toLowerCase()
  );
  return {
    amount,
    unitType: matchedOption ? matchedOption.value : 'kg',
  };
}

export default function UnitSelector({ value = '1 kg', onChange }) {
  const { amount, unitType } = parseUnitString(value);

  const handleAmountChange = (e) => {
    const nextAmount = e.target.value;
    onChange(`${nextAmount || '1'} ${unitType}`);
  };

  const handleTypeChange = (e) => {
    const nextType = e.target.value;
    onChange(`${amount || '1'} ${nextType}`);
  };

  return (
    <div className="grid grid-cols-12 gap-2">
      <input
        type="number"
        min="1"
        step="any"
        required
        value={amount}
        onChange={handleAmountChange}
        aria-label="Unit quantity"
        placeholder="1"
        className="gb-input col-span-5 px-3 py-2.5 text-sm font-semibold"
      />
      <select
        value={unitType}
        onChange={handleTypeChange}
        aria-label="Unit type"
        className="gb-input col-span-7 px-3 py-2.5 text-sm font-semibold cursor-pointer"
      >
        {UNIT_TYPES.map((u) => (
          <option key={u.value} value={u.value}>
            {u.label}
          </option>
        ))}
      </select>
    </div>
  );
}
