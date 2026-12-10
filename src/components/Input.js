export default function Input({
  label,
  id,
  value,
  setValue,
  type = "text",
  className = "",
  ...props
}) {
  return (
    <div className="flex w-full flex-col gap-2">
      {label && (
        <label htmlFor={id} className="text-md font-medium text-gray-900">
          {label}
        </label>
      )}

      <input
        id={id}
        type={type}
        value={value}
        onChange={(e) => setValue(e.target.value)}
        placeholder="Enter your name"
        className={`w-full rounded-sm border-2 border-gray-300 focus:border-gray-900 px-3 py-2 outline-none transition-all ${className}`}
        {...props}
      />
    </div>
  );
}
