import { Link, useParams } from "react-router-dom";
import { Building2, Users, Calendar, Image, ArrowLeft } from "lucide-react";

const facilities = [
  {
    key: "hostel",
    name: "Hostel",
    icon: Building2,
    color: "bg-orange-100",
    iconColor: "text-orange-600",
    description: "Our hostel provides comfortable and safe accommodation for students. The campus has separate hostel facilities for boys and girls with modern amenities, 24/7 security, and a conducive environment for academic pursuits.",
  },
  {
    key: "cafeteria",
    name: "Cafeteria",
    icon: Users,
    color: "bg-green-100",
    iconColor: "text-green-600",
    description: "The cafeteria offers hygienic and nutritious food at affordable prices. It serves a variety of South Indian and North Indian cuisines to cater to diverse student preferences.",
  },
  {
    key: "transport",
    name: "Transport",
    icon: Calendar,
    color: "bg-blue-100",
    iconColor: "text-blue-600",
    description: "Our transport facility covers major routes in and around the city. Safe and reliable buses are operated for the convenience of students and staff.",
  },
  {
    key: "library",
    name: "Library",
    icon: Image,
    color: "bg-purple-100",
    iconColor: "text-purple-600",
    description: "The library is a hub of knowledge with a vast collection of books, journals, and digital resources. It provides a quiet study environment for students and faculty.",
  },
];

export default function Facilities() {
  const { type } = useParams();
  const facility = type ? facilities.find((f) => f.key === type.toLowerCase()) : null;

  if (facility) {
    const Icon = facility.icon;
    return (
      <div className="min-h-screen pt-20">
        <div className="bg-indigo-900 text-white py-16">
          <div className="container mx-auto px-4">
            <Link
              to="/facilities"
              className="inline-flex items-center text-gray-300 hover:text-white mb-4"
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Facilities
            </Link>
            <h1 className="text-4xl font-bold mb-4">{facility.name}</h1>
          </div>
        </div>

        <div className="container mx-auto px-4 py-12">
          <div className="max-w-3xl mx-auto">
            <div className="bg-white rounded-xl shadow-lg p-8">
              <div
                className={`w-20 h-20 ${facility.color} rounded-2xl flex items-center justify-center mb-6`}
              >
                <Icon className={`w-10 h-10 ${facility.iconColor}`} />
              </div>
              <p className="text-gray-600 leading-relaxed text-lg">
                {facility.description}
              </p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen pt-20">
      <div className="bg-indigo-900 text-white py-16">
        <div className="container mx-auto px-4">
          <Link
            to="/"
            className="inline-flex items-center text-gray-300 hover:text-white mb-4"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Home
          </Link>
          <h1 className="text-4xl font-bold mb-4">Our Facilities</h1>
          <p className="text-lg text-gray-200">
            World-class infrastructure for holistic development
          </p>
        </div>
      </div>

      <div className="container mx-auto px-4 py-12">
        <div className="grid md:grid-cols-2 gap-8 max-w-5xl mx-auto">
          {facilities.map((f) => {
            const Icon = f.icon;
            return (
              <Link
                key={f.key}
                to={`/facilities/${f.key}`}
                className="bg-white rounded-xl shadow-lg p-8 hover:shadow-xl transition-shadow group"
              >
                <div
                  className={`w-16 h-16 ${f.color} rounded-2xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform`}
                >
                  <Icon className={`w-8 h-8 ${f.iconColor}`} />
                </div>
                <h2 className="text-2xl font-bold text-gray-800 mb-3">
                  {f.name}
                </h2>
                <p className="text-gray-600 leading-relaxed line-clamp-2">
                  {f.description}
                </p>
              </Link>
            );
          })}
        </div>
      </div>
    </div>
  );
}
