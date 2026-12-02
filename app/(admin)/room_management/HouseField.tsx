import Input from "@/app/components/ui/Field";

export default function HouseField({houses, value}: {
  houses: {name: string}[];
  value?: string | null;
}) {
  return (
    <>
      <Input
        id="boardingHouseName"
        label="Boarding-house name"
        className="mt-5"
        name="boardingHouseName"
        list="boarding-houses"
        defaultValue={value ?? ""}
        required
        maxLength={120}
      />
      <datalist id="boarding-houses">
        {houses.map(({name}) => <option key={name} value={name} />)}
      </datalist>
    </>
  );
}
