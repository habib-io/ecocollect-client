import { Leaf, Users, Target } from "lucide-react";

export const metadata = { title: "About Us | EcoCollect" };

const items = [
  { icon: Target, title: "Our Mission", text: "Make waste collection easy and encourage more households and businesses to recycle." },
  { icon: Leaf, title: "Our Vision", text: "Cleaner neighbourhoods and less waste going to landfills." },
  { icon: Users, title: "Our Team", text: "Admins, operators and customers working together on one transparent platform." },
];

export default function AboutPage() {
  return (
    <div className="max-w-5xl mx-auto px-4 py-14">
      <h1 className="text-4xl font-bold text-center">About EcoCollect</h1>
      <p className="text-gray-600 text-center mt-3 max-w-2xl mx-auto">
        EcoCollect connects customers who have waste with a waste management company that collects,
        sorts and recycles it. Every step is tracked, from request to recycling summary.
      </p>
      <div className="grid gap-6 md:grid-cols-3 mt-10">
        {items.map((x) => (
          <div key={x.title} className="border rounded-2xl p-6 text-center bg-white">
            <x.icon className="w-10 h-10 text-green-600 mx-auto" />
            <h3 className="font-bold mt-3">{x.title}</h3>
            <p className="text-sm text-gray-600 mt-2">{x.text}</p>
          </div>
        ))}
      </div>
    </div>
  );
}