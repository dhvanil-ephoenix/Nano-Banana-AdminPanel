interface PublishingStrategyRadioProps {
  value: string;
  onChange: (value: string) => void;
}

export default function PublishingStrategyRadio({ value, onChange }: PublishingStrategyRadioProps) {
  const options = [
    { value: 'now', label: 'Publish Now' },
    { value: 'draft', label: 'Save as Draft' },
    { value: 'schedule', label: 'Schedule for Later' },
  ];

  return (
    <div>
      <label className="block text-sm font-semibold text-primary mb-2 font-body">
        Publishing Strategy
      </label>
      <ul className="items-center w-full text-sm font-medium text-primary bg-background border border-primary/10 rounded-lg sm:flex">
        {options.map((option, index) => (
          <li
            key={option.value}
            className={`w-full ${
              index < options.length - 1 ? 'border-b border-primary/10 sm:border-b-0 sm:border-r' : ''
            }`}
          >
            <div className="flex items-center ps-3">
              <input
                id={`strategy-req-${option.value}`}
                type="radio"
                value={option.value}
                name="publishingStrategyReq"
                checked={value === option.value}
                onChange={() => onChange(option.value)}
                className="w-4 h-4 border-2 border-primary/30 bg-white rounded-full appearance-none cursor-pointer checked:bg-accent checked:border-accent focus:ring-2 focus:ring-accent/20 focus:outline-none transition-all"
              />
              <label
                htmlFor={`strategy-req-${option.value}`}
                className="w-full py-3 select-none ms-2 text-sm font-medium text-primary cursor-pointer font-body"
              >
                {option.label}
              </label>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
