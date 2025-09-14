export default function Home() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="max-w-md w-full space-y-8 p-8">
        <div className="text-center">
          <h2 className="mt-6 text-3xl font-extrabold text-gray-900">
            Waste Management API
          </h2>
          <p className="mt-2 text-sm text-gray-600">
            Smart training chatbot backend services
          </p>
        </div>
        <div className="mt-8 space-y-6">
          <div className="rounded-md bg-blue-50 p-4">
            <h3 className="text-lg font-medium text-blue-900">
              Available Endpoints
            </h3>
            <ul className="mt-2 text-sm text-blue-700 space-y-1">
              <li>POST /api/auth/register</li>
              <li>POST /api/auth/login</li>
              <li>GET /api/me</li>
              <li>POST /api/training/session/start</li>
              <li>POST /api/training/quiz/submit</li>
              <li>POST /api/rag/answer</li>
              <li>POST /api/vision/classify</li>
              <li>GET /api/ulb/rules</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  )
}