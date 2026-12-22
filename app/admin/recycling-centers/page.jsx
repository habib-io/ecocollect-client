import CrudPage from "@/components/admin/CrudPage";

export default function CentersPage() {
  return (
    <CrudPage
      title="Recycling Centers"
      endpoint="/api/recycling-centers"
      fields={[
        { name: "name", label: "Center name", required: true },
        { name: "location", label: "Location" },
      ]}
      columns={[
        { key: "name", label: "Center" },
        { key: "location", label: "Location" },
      ]}
    />
  );
}