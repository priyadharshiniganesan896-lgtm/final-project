import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Target, Eye, Award, Users, BookOpen, Clock, Star, Home, Utensils, Bus } from 'lucide-react';
import api from '../../services/api';

export default function About() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const { type } = useParams();

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [aboutRes, principalRes, infraRes] = await Promise.all([
        api.get('/website/page/about'),
        api.get('/website/principal'),
        type ? api.get(`/website/infrastructure/${type}`) : Promise.resolve({ data: {} })
      ]);
      setData({
        about: aboutRes.data,
        principal: principalRes.data,
        infrastructure: infraRes.data
      });
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
      </div>
    );
  }

  const isInfrastructurePage = type === 'infrastructure' || type === 'hostel' || type === 'cafeteria' || type === 'transport';

  const renderInfrastructureContent = () => {
    const fetchInfraData = async () => {
      try {
        const res = await api.get(`/website/infrastructure/${type}`);
        return res.data;
      } catch (error) {
        console.error(error);
        return null;
      }
    };

    if (type === 'hostel') {
      const infraData = data?.infrastructure?.hostel;
      return (
        <div className="max-w-4xl mx-auto">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-12 h-12 rounded-xl bg-amber-500 flex items-center justify-center">
              <Home className="w-6 h-6 text-white" />
            </div>
            <h2 className="text-3xl font-bold text-gray-800">{infraData?.title || 'Hostel Facility'}</h2>
          </div>
          <div className="bg-white rounded-2xl shadow-lg p-8">
            <p className="text-lg text-gray-600 leading-relaxed mb-6">
              {infraData?.description || 'Our college provides comfortable and safe hostel accommodation for both boys and girls. The hostels are well-maintained with modern amenities to ensure a conducive environment for studies.'}
            </p>
            <div className="grid md:grid-cols-2 gap-6">
              <div className="bg-indigo-50 p-6 rounded-xl">
                <h3 className="font-bold text-lg text-gray-800 mb-3">Boys Hostel</h3>
                <ul className="space-y-2 text-gray-600">
                  {(infraData?.boysHostel || ['Spacious rooms with attached bathrooms', '24/7 security and surveillance', 'Study rooms and recreation area', 'Wi-Fi connectivity', 'Mess facility with hygienic food']).map((item, i) => (
                    <li key={i}>• {item}</li>
                  ))}
                </ul>
              </div>
              <div className="bg-pink-50 p-6 rounded-xl">
                <h3 className="font-bold text-lg text-gray-800 mb-3">Girls Hostel</h3>
                <ul className="space-y-2 text-gray-600">
                  {(infraData?.girlsHostel || ['Safe and secure accommodation', 'Female warden and security', 'Recreation and common rooms', 'Wi-Fi connectivity', 'Mess facility with nutritious meals']).map((item, i) => (
                    <li key={i}>• {item}</li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>
      );
    }

    if (type === 'cafeteria') {
      const infraData = data?.infrastructure?.cafeteria;
      return (
        <div className="max-w-4xl mx-auto">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-12 h-12 rounded-xl bg-green-500 flex items-center justify-center">
              <Utensils className="w-6 h-6 text-white" />
            </div>
            <h2 className="text-3xl font-bold text-gray-800">{infraData?.title || 'Cafeteria'}</h2>
          </div>
          <div className="bg-white rounded-2xl shadow-lg p-8">
            <p className="text-lg text-gray-600 leading-relaxed mb-6">
              {infraData?.description || 'Our campus cafeteria provides a variety of healthy and delicious food options at affordable prices.'}
            </p>
            <div className="grid md:grid-cols-3 gap-6">
              {(infraData?.features || ['Hygienic Food', 'Flexible Timings', 'Affordable Prices']).map((feature, i) => (
                <div key={i} className="bg-indigo-50 p-6 rounded-xl text-center">
                  <Utensils className="w-12 h-12 mx-auto text-indigo-600 mb-4" />
                  <h3 className="font-bold text-lg text-gray-800 mb-2">{feature}</h3>
                </div>
              ))}
            </div>
          </div>
        </div>
      );
    }

    if (type === 'transport') {
      const infraData = data?.infrastructure?.transport;
      return (
        <div className="max-w-4xl mx-auto">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-12 h-12 rounded-xl bg-blue-500 flex items-center justify-center">
              <Bus className="w-6 h-6 text-white" />
            </div>
            <h2 className="text-3xl font-bold text-gray-800">{infraData?.title || 'Transport Facility'}</h2>
          </div>
          <div className="bg-white rounded-2xl shadow-lg p-8">
            <p className="text-lg text-gray-600 leading-relaxed mb-6">
              {infraData?.description || 'Our college provides bus transportation services covering various routes in and around the city.'}
            </p>
            <div className="grid md:grid-cols-2 gap-6">
              <div className="bg-indigo-50 p-6 rounded-xl">
                <h3 className="font-bold text-lg text-gray-800 mb-3">Bus Routes</h3>
                <ul className="space-y-2 text-gray-600">
                  {(infraData?.routes || ['Extensive route network covering major areas', 'Regular bus services with fixed timings', 'GPS enabled buses for tracking', 'Experienced and licensed drivers']).map((item, i) => (
                    <li key={i}>• {item}</li>
                  ))}
                </ul>
              </div>
              <div className="bg-pink-50 p-6 rounded-xl">
                <h3 className="font-bold text-lg text-gray-800 mb-3">Safety Features</h3>
                <ul className="space-y-2 text-gray-600">
                  {(infraData?.safety || ['Well-maintained buses with safety features', 'Female attendants on girls routes', 'Emergency contact facility', 'Insurance coverage for all passengers']).map((item, i) => (
                    <li key={i}>• {item}</li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>
      );
    }

    // General Infrastructure page
    return (
      <div className="max-w-4xl mx-auto">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-12 h-12 rounded-xl bg-purple-600 flex items-center justify-center">
            <BookOpen className="w-6 h-6 text-white" />
          </div>
          <h2 className="text-3xl font-bold text-gray-800">
            {data?.about?.sections?.infrastructure?.title || 'Infrastructure'}
          </h2>
        </div>
        <p className="text-lg text-gray-600 leading-relaxed mb-8">
          {data?.about?.sections?.infrastructure?.content ||
            'Our campus is spread across acres of lush green environment, providing an ideal setting for learning. The infrastructure includes modern classrooms, well-equipped laboratories, a comprehensive library, sports facilities, and comfortable hostel accommodation for students.'}
        </p>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <Link to="/about/infrastructure/hostel" className="bg-amber-50 p-4 rounded-xl text-center hover:shadow-lg transition-all border border-amber-100">
            <Home className="w-8 h-8 mx-auto text-amber-600 mb-2" />
            <span className="text-amber-800 font-semibold">Hostel</span>
          </Link>
          <Link to="/about/infrastructure/cafeteria" className="bg-green-50 p-4 rounded-xl text-center hover:shadow-lg transition-all border border-green-100">
            <Utensils className="w-8 h-8 mx-auto text-green-600 mb-2" />
            <span className="text-green-800 font-semibold">Cafeteria</span>
          </Link>
          <Link to="/about/infrastructure/transport" className="bg-blue-50 p-4 rounded-xl text-center hover:shadow-lg transition-all border border-blue-100">
            <Bus className="w-8 h-8 mx-auto text-blue-600 mb-2" />
            <span className="text-blue-800 font-semibold">Transport</span>
          </Link>
          <div className="bg-indigo-50 p-4 rounded-xl text-center border border-indigo-100">
            <BookOpen className="w-8 h-8 mx-auto text-indigo-600 mb-2" />
            <span className="text-indigo-800 font-semibold">Labs</span>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div>
      {/* Hero */}
      <section className={`relative py-32 bg-indigo-900 ${isInfrastructurePage ? 'hidden' : ''}`}>
        <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxnIGZpbGw9IiNmZmYiIGZpbGwtb3BhY2l0eT0iMC4wMyI+PGNpcmNsZSBjeD0iMzAiIGN5PSIzMCIgcj0iMiIvPjwvZz48L2c+PC9zdmc+')]"></div>
        <div className="relative container mx-auto px-4 text-center">
          <div className="inline-flex items-center gap-2 bg-white/20 backdrop-blur-sm px-4 py-2 rounded-full text-white text-sm font-medium mb-6">
            <Star className="w-4 h-4 text-yellow-400" /> Established 1995
          </div>
          <h1 className="text-4xl md:text-6xl font-bold text-white mb-4">About Us</h1>
          <p className="text-xl text-white/80 max-w-2xl mx-auto">
            Discover our legacy of excellence in education and our commitment to shaping future leaders
          </p>
        </div>
      </section>

      {/* Breadcrumb for infrastructure pages */}
      {isInfrastructurePage && (
        <section className="bg-indigo-900 py-8">
          <div className="container mx-auto px-4">
            <div className="flex items-center gap-2 text-sm text-gray-300">
              <Link to="/" className="hover:text-white">Home</Link>
              <ChevronRight className="w-4 h-4" />
              <Link to="/about" className="hover:text-white">About Us</Link>
              <ChevronRight className="w-4 h-4" />
              <Link to="/about/infrastructure" className="hover:text-white">Infrastructure</Link>
              <ChevronRight className="w-4 h-4" />
              <span className="text-white capitalize">{type}</span>
            </div>
          </div>
        </section>
      )}

      {/* Infrastructure Page Content */}
      {isInfrastructurePage ? (
        <section className="py-20 bg-gray-50">
          <div className="container mx-auto px-4">
            {renderInfrastructureContent()}
          </div>
        </section>
      ) : (
        <>
      {/* History */}
      <section className="py-20 bg-white">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-12 h-12 rounded-xl bg-indigo-600 flex items-center justify-center">
                <Clock className="w-6 h-6 text-white" />
              </div>
              <h2 className="text-3xl font-bold text-gray-800">
                {data?.about?.sections?.history?.title || 'Our History'}
              </h2>
            </div>
            <div className="space-y-6">
              {(data?.about?.sections?.history?.content || 
                `அரசு கலை மற்றும் அறிவியல் கல்லூரிகள் இல்லாத மாவட்டங்களே இல்லை என்ற நிலை வரவேண்டும் என்ற உயரிய நோக்கத்தோடு நமது முன்னாள் முதல்வர் மாண்புமிகு ஜெ.ஜெயலலிதா அவர்கள் கடந்த 2015 அக்டோபர் மாதத்தில் நடைபெற்ற சட்டமன்ற கூட்டத்தொடரில் பிற்படுத்தப்பட்ட, மிகவும் பிற்படுத்தப்பட்ட, தாழ்த்தப்பட்ட மற்றும் பழங்குடியின மாணவ / மாணவியர்கள் பயன்பெறும் வகையில் விதி 110ன் கீழ் அறிவிக்கப்பட்டு கடந்த 2016-17ம் கல்வி ஆண்டு முதல் தேனிமாவட்டம் வீரபாண்டியில் அரசு கல்லூரி தோற்றுவிப்பதற்கு அரசாணை வெளியிட்டு, நிதி ஒதுக்கீடு செய்யப்பட்டு, தமிழக அரசு உயர்கல்வித்துறையால் வீரபாண்டி – தப்புக்குண்டு வழித்தடத்தில் பிரமாண்டமாகக் கல்லூரிக் கட்டிடம் கட்டப்பட்டுள்ளது.

கல்லூரி தற்காலிகமாக வீரபாண்டி அரசு மேல்நிலைப்பள்ளி வளாகத்தில் 2016-17ம் கல்வி ஆண்டு முதல் இளங்கலை ஆங்கிலம், இளங்கலை பொருளியல், இளம் வணிகவியல் ஆகிய பாடப்பிரிவுகளுடன் துவக்கப்பட்டு நடைபெற்றுவந்தது. மாண்புமிகு தமிழக முதல்வர் எடப்பாடி கே. பழனிசாமி அவர்களால் புதிய கட்டிடம் திறந்துவைக்கப்பட்டது.

அரசு கலை மற்றும் அறிவியல் கல்லூரியில் அறிவியல் பாடப்பிரிவு இல்லை என்பதால் உடனடியாக அறிவியல் பாடப்பிரிவு குறிப்பாகக் கணினி அறிவியல் மற்றும் கணினி பயன்பாட்டியல் பிரிவு துவக்கவேண்டும் என்ற தேனி மாவட்ட ஆட்சியரின் கோரிக்கையை ஏற்று 2016ம் ஆண்டு தமிழக அரசின் உயர்கல்வித்துறையால் புதிதாக இளம் கணினி அறிவியல் மற்றும் கணினி பயன்பாட்டியல் ஆகிய பாடப்பிரிவுகள் துவங்கிட அரசாணை வெளியிடப்பட்டு பேராசிரியர் பணியிடங்கள் தோற்றுவிக்கப்பட்டுள்ளன. 2017-18ம் கல்வியாண்டு முதல் புதிதாக இளம் கணினி அறிவியல் மற்றும் கணினி பயன்பாட்டியல் ஆகிய பாடப்பிரிவுகள் தொடங்கப்பட்டுள்ளது.

2019 – 2020 கல்வியாண்டு முதல் இளங்கலை தமிழ், இளம் அறிவியல் கணிதவியல், முதுகலை ஆங்கிலம், பொருளியல் மற்றும் முது அறிவியல் கணிணி அறிவியல் பாடப்பிரிவுகள் துவக்கப்பட்டன.

இக்கல்லூரி மதுரை காமராஜர் பல்கலைக்கழகத்தின் இணைவிப்புடன் செயல்பட்டு வருகிறது. தற்சமயம் இக்கல்லூரியில் 580 மாணவ / மாணவியர் பயின்று வருகின்றனர். இக்கல்லூரியில் பயிலும் அனைத்து மாணவ / மாணவியர்கள் பயன்பெறும் வகையில் அரசு, கல்வி உதவித்தொகை மற்றும் இலவச விடுதி வசதி, பேருந்துவசதி என அனைத்து சலுகைகளும் தமிழக அரசால் வழங்கப்படுகிறது.`)
                .split('\n')
                .filter(p => p.trim())
                .map((paragraph, index) => (
                  <p key={index} className="text-lg text-gray-600 leading-8 text-justify indent-8">
                    {paragraph.trim()}
                  </p>
                ))}
            </div>
          </div>
        </div>
      </section>

      {/* Vision & Mission */}
      <section className="py-20 bg-indigo-50">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <div className="inline-flex items-center gap-2 bg-indigo-100 text-indigo-700 px-3 py-1 rounded-full text-sm font-medium mb-3">
              Our Purpose
            </div>
            <h2 className="text-3xl font-bold text-gray-800">Vision & Mission</h2>
          </div>
          <div className="grid md:grid-cols-2 gap-8 max-w-5xl mx-auto">
            <div className="bg-white rounded-3xl p-8 shadow-xl hover:shadow-2xl transition-shadow">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-14 h-14 rounded-2xl bg-blue-500 flex items-center justify-center">
                  <Eye className="w-7 h-7 text-white" />
                </div>
                <h3 className="text-2xl font-bold text-gray-800">Vision</h3>
              </div>
              <p className="text-gray-600 leading-relaxed text-lg">
                {data?.about?.sections?.visionMission?.vision ||
                  'To be a center of excellence in education, research, and innovation, empowering students to become responsible citizens and leaders who contribute meaningfully to society.'}
              </p>
            </div>
            <div className="bg-white rounded-3xl p-8 shadow-xl hover:shadow-2xl transition-shadow">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-14 h-14 rounded-2xl bg-orange-500 flex items-center justify-center">
                  <Target className="w-7 h-7 text-white" />
                </div>
                <h3 className="text-2xl font-bold text-gray-800">Mission</h3>
              </div>
              <p className="text-gray-600 leading-relaxed text-lg">
                {data?.about?.sections?.visionMission?.mission ||
                  'To provide quality education through innovative teaching methods, foster critical thinking and creativity, and prepare students to meet the challenges of a dynamic global environment while maintaining ethical values.'}
              </p>
            </div>
          </div>
        </div>
      </section>
      </>
      )}
    </div>
  );
}
