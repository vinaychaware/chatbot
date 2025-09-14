import Link from 'next/link'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@wm/ui'
import { BookOpen, MessageSquare, Award, Recycle } from 'lucide-react'

export default function HomePage() {
  return (
    <div className="max-w-6xl mx-auto">
      {/* Hero Section */}
      <div className="text-center mb-12">
        <h1 className="text-4xl font-bold text-gray-900 mb-4">
          Smart Waste Management Training
        </h1>
        <p className="text-xl text-gray-600 mb-8">
          Learn proper waste segregation and management through interactive AI-powered training
        </p>
        <Link
          href="/chat"
          className="btn-primary text-lg px-8 py-3 rounded-xl inline-flex items-center gap-2"
        >
          <MessageSquare className="h-5 w-5" />
          Start Learning
        </Link>
      </div>

      {/* Features Grid */}
      <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
        <Card className="text-center hover:shadow-lg transition-shadow">
          <CardHeader>
            <BookOpen className="h-8 w-8 text-blue-600 mx-auto mb-2" />
            <CardTitle className="text-lg">Interactive Learning</CardTitle>
          </CardHeader>
          <CardContent>
            <CardDescription>
              Learn through engaging modules and interactive content
            </CardDescription>
          </CardContent>
        </Card>

        <Card className="text-center hover:shadow-lg transition-shadow">
          <CardHeader>
            <MessageSquare className="h-8 w-8 text-green-600 mx-auto mb-2" />
            <CardTitle className="text-lg">AI Chatbot</CardTitle>
          </CardHeader>
          <CardContent>
            <CardDescription>
              Get instant answers to your waste management questions
            </CardDescription>
          </CardContent>
        </Card>

        <Card className="text-center hover:shadow-lg transition-shadow">
          <CardHeader>
            <Award className="h-8 w-8 text-yellow-600 mx-auto mb-2" />
            <CardTitle className="text-lg">Earn Badges</CardTitle>
          </CardHeader>
          <CardContent>
            <CardDescription>
              Complete modules and quizzes to earn achievement badges
            </CardDescription>
          </CardContent>
        </Card>

        <Card className="text-center hover:shadow-lg transition-shadow">
          <CardHeader>
            <Recycle className="h-8 w-8 text-purple-600 mx-auto mb-2" />
            <CardTitle className="text-lg">Waste Classification</CardTitle>
          </CardHeader>
          <CardContent>
            <CardDescription>
              Upload photos to identify waste types and disposal methods
            </CardDescription>
          </CardContent>
        </Card>
      </div>

      {/* Quick Actions */}
      <div className="bg-white rounded-xl p-8 shadow-md">
        <h2 className="text-2xl font-bold text-gray-900 mb-6">Quick Actions</h2>
        <div className="grid md:grid-cols-3 gap-4">
          <Link
            href="/learn"
            className="block p-4 rounded-lg border-2 border-gray-200 hover:border-blue-300 hover:bg-blue-50 transition-colors"
          >
            <h3 className="font-semibold text-gray-900 mb-2">Browse Modules</h3>
            <p className="text-gray-600 text-sm">
              Explore all available training modules and track your progress
            </p>
          </Link>
          
          <Link
            href="/chat"
            className="block p-4 rounded-lg border-2 border-gray-200 hover:border-green-300 hover:bg-green-50 transition-colors"
          >
            <h3 className="font-semibold text-gray-900 mb-2">Chat with Bot</h3>
            <p className="text-gray-600 text-sm">
              Ask questions and get personalized guidance on waste management
            </p>
          </Link>
          
          <Link
            href="/badges"
            className="block p-4 rounded-lg border-2 border-gray-200 hover:border-yellow-300 hover:bg-yellow-50 transition-colors"
          >
            <h3 className="font-semibold text-gray-900 mb-2">View Badges</h3>
            <p className="text-gray-600 text-sm">
              See your achievements and progress in the training program
            </p>
          </Link>
        </div>
      </div>

      {/* Stats Section */}
      <div className="mt-12 bg-gradient-to-r from-blue-600 to-green-600 rounded-xl p-8 text-white">
        <h2 className="text-2xl font-bold mb-6 text-center">Our Impact</h2>
        <div className="grid md:grid-cols-3 gap-8 text-center">
          <div>
            <div className="text-3xl font-bold mb-2">10,000+</div>
            <div className="text-blue-100">Citizens Trained</div>
          </div>
          <div>
            <div className="text-3xl font-bold mb-2">50+</div>
            <div className="text-blue-100">Cities Covered</div>
          </div>
          <div>
            <div className="text-3xl font-bold mb-2">75%</div>
            <div className="text-blue-100">Waste Reduction</div>
          </div>
        </div>
      </div>
    </div>
  )
}