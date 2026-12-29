function getInitials(name) {
  console.log(name);
  const words = name.trim().split(/\s+/).filter(Boolean);
  if (!words.length) return "";

  const first = words[0][0];
  const last = words.length > 1 ? words[words.length - 1][0] : "";

  return (first + last).toUpperCase();
}

export default function Avatar({ name }) {
  return (
    <div className="avatar avatar-placeholder cursor-pointer">
      <div className="bg-black text-neutral-content w-7.5 rounded-full flex justify-center items-center">
        <span className="text-md">{getInitials(name)}</span>
      </div>
    </div>
  );
}
