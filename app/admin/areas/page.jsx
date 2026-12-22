import CrudPage from "@/components/admin/CrudPage";

export default function AreasPage() {
  return (
    <CrudPage
      title="Service Areas"
      endpoint="/api/areas"
      fields={[
        { name: "name", label: "Area name (e.g. Tongi)", required: true },
        { name: "city", label: "City / District (e.g. Gazipur)", required: true },
        { name: "description", label: "Short description" },
      ]}
      columns={[
        { key: "name", label: "Area" },
        { key: "city", label: "City" },
        { key: "description", label: "Description" },
      ]}
    />
  );
}