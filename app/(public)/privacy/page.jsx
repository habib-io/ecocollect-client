export const metadata = { title: "Privacy Policy | EcoCollect" };

export default function PrivacyPage() {
  return (
    <div className="max-w-3xl mx-auto px-4 py-14 space-y-4">
      <h1 className="text-3xl font-bold">Privacy Policy</h1>
      <p className="text-gray-600">
        We collect only the information needed to provide waste collection services, such as your
        name, email, phone number and pickup address.
      </p>
      <p className="text-gray-600">
        Your data is used to process requests and payments and is never sold to third parties.
        Payments are handled by a secure payment gateway and we do not store card details.
      </p>
      <p className="text-gray-600">For any privacy question, contact support@ecocollect.com.</p>
    </div>
  );
}