export const metadata = { title: "Terms and Conditions | EcoCollect" };

export default function TermsPage() {
  return (
    <div className="max-w-3xl mx-auto px-4 py-14 space-y-4">
      <h1 className="text-3xl font-bold">Terms and Conditions</h1>
      <p className="text-gray-600">
        By using EcoCollect you agree to provide accurate pickup information and to pay the final
        collection fee calculated from the actual collected weight.
      </p>
      <p className="text-gray-600">
        Requests can be cancelled before collection starts. Hazardous or unaccepted waste may be
        refused by the operator.
      </p>
      <p className="text-gray-600">EcoCollect may update these terms from time to time.</p>
    </div>
  );
}