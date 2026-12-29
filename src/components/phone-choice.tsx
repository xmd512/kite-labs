import type { PhoneFilter } from "@/domain/find";

const OPTIONS: { value: PhoneFilter; label: string }[] = [
  { value: "any", label: "Any rule" },
  { value: "discouraged", label: "Better without it" },
  { value: "somewhere", label: "Phone-free in places" },
  { value: "fully", label: "Phone-free" },
];

export function PhoneChoice({ value = "any" }: { value?: PhoneFilter }) {
  return (
    <fieldset>
      <legend className="mb-2 font-semibold">And your phone?</legend>
      <div className="phone-choice">
        {OPTIONS.map((option) => (
          <label key={option.value}>
            <input type="radio" name="phone" value={option.value} defaultChecked={option.value === value} className="sr-only" />
            {option.label}
          </label>
        ))}
      </div>
    </fieldset>
  );
}
