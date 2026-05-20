import { GraduationCap, ArrowRight } from 'lucide-react';

export default function WebsiteLogin() {
  const handleLogin = () => {
    window.location.href = '/admin-login';
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-600 via-blue-700 to-blue-600 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="bg-white rounded-2xl shadow-2xl overflow-hidden">
          <div className="bg-orange-500 p-8 text-center">
            <div className="flex justify-center mb-4">
              <div className="p-4 bg-white/20 rounded-full">
                <GraduationCap className="w-12 h-12 text-white" />
              </div>
            </div>
            <h1 className="text-2xl font-bold text-white">Trinity College</h1>
            <p className="text-white/80">Arts & Science College</p>
          </div>

          <div className="p-8">
            <h2 className="text-2xl font-bold text-gray-800 text-center mb-2">Portal Login</h2>
            <p className="text-gray-600 text-center mb-8">
              Select your portal to continue
            </p>

            <div className="space-y-4">
              <button
                onClick={handleLogin}
                className="w-full flex items-center justify-between p-4 bg-blue-50 hover:bg-blue-100 rounded-xl transition-colors group"
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-blue-600 rounded-lg flex items-center justify-center">
                    <span className="text-white font-bold">A</span>
                  </div>
                  <div className="text-left">
                    <div className="font-medium text-gray-800">Admin Portal</div>
                    <div className="text-sm text-gray-500">Principal, HOD, Faculty</div>
                  </div>
                </div>
                <ArrowRight className="w-5 h-5 text-blue-600 group-hover:translate-x-1 transition-transform" />
              </button>

              <button
                onClick={handleLogin}
                className="w-full flex items-center justify-between p-4 bg-green-50 hover:bg-green-100 rounded-xl transition-colors group"
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-green-600 rounded-lg flex items-center justify-center">
                    <span className="text-white font-bold">S</span>
                  </div>
                  <div className="text-left">
                    <div className="font-medium text-gray-800">Student Portal</div>
                    <div className="text-sm text-gray-500">View marks, attendance, results</div>
                  </div>
                </div>
                <ArrowRight className="w-5 h-5 text-green-600 group-hover:translate-x-1 transition-transform" />
              </button>

              <button
                onClick={handleLogin}
                className="w-full flex items-center justify-between p-4 bg-purple-50 hover:bg-purple-100 rounded-xl transition-colors group"
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-purple-600 rounded-lg flex items-center justify-center">
                    <span className="text-white font-bold">L</span>
                  </div>
                  <div className="text-left">
                    <div className="font-medium text-gray-800">Librarian Portal</div>
                    <div className="text-sm text-gray-500">Library management</div>
                  </div>
                </div>
                <ArrowRight className="w-5 h-5 text-purple-600 group-hover:translate-x-1 transition-transform" />
              </button>
            </div>

            <div className="mt-8 pt-6 border-t text-center">
              <p className="text-sm text-gray-500">
                Need help? Contact IT support
              </p>
            </div>
          </div>
        </div>

        <div className="text-center mt-6">
          <a href="/" className="text-white/70 hover:text-white text-sm">
            ← Back to Website
          </a>
        </div>
      </div>
    </div>
  );
}
