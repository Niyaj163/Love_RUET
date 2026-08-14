import { Link } from 'react-router-dom'
import {
  FiBook,
  FiMessageSquare,
  FiCalendar,
  FiCpu,
  FiArrowRight,
  FiCheckCircle,
} from 'react-icons/fi'

export default function Landing() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-50 via-white to-primary-50">
      {/* Navigation */}
      <nav className="container-custom py-6 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-10 h-10 bg-primary-600 rounded-lg flex items-center justify-center text-white font-bold text-xl">
            R
          </div>
          <span className="font-bold text-xl">RUET Hub</span>
        </div>
        <div className="flex items-center gap-3">
          <Link
            to="/login"
            className="px-4 py-2 text-sm font-medium text-gray-700 hover:text-primary-600"
          >
            Sign in
          </Link>
          <Link
            to="/signup"
            className="px-4 py-2 text-sm font-medium bg-primary-600 text-white rounded-lg hover:bg-primary-700"
          >
            Get Started
          </Link>
        </div>
      </nav>

      {/* Hero */}
      <section className="container-custom py-20 text-center">
        <div className="inline-flex items-center gap-2 px-4 py-1.5 bg-primary-100 text-primary-700 rounded-full text-sm font-medium mb-6">
          <FiCpu className="w-4 h-4" />
          AI-Powered Study Hub
        </div>
        <h1 className="text-5xl md:text-6xl font-extrabold text-gray-900 mb-6 leading-tight">
          One Hub for All Your
          <br />
          <span className="text-primary-600">Academic Needs</span>
        </h1>
        <p className="text-xl text-gray-600 max-w-2xl mx-auto mb-8">
          Access notes, get answers, stay updated with events, and chat with an AI
          study buddy — all in one platform built for RUET students.
        </p>
        <div className="flex items-center justify-center gap-4">
          <Link
            to="/signup"
            className="inline-flex items-center gap-2 px-6 py-3 bg-primary-600 text-white rounded-lg font-semibold hover:bg-primary-700 transition-colors"
          >
            Get Started Free
            <FiArrowRight className="w-4 h-4" />
          </Link>
          <Link
            to="/login"
            className="inline-flex items-center gap-2 px-6 py-3 bg-white text-gray-900 rounded-lg font-semibold border-2 border-gray-200 hover:border-primary-600 transition-colors"
          >
            Sign In
          </Link>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-4 max-w-2xl mx-auto mt-16">
          <div>
            <p className="text-3xl font-bold text-primary-600">1000+</p>
            <p className="text-sm text-gray-600">Resources</p>
          </div>
          <div>
            <p className="text-3xl font-bold text-primary-600">500+</p>
            <p className="text-sm text-gray-600">Students</p>
          </div>
          <div>
            <p className="text-3xl font-bold text-primary-600">24/7</p>
            <p className="text-sm text-gray-600">AI Support</p>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="container-custom py-20">
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-3">
            Everything you need to succeed
          </h2>
          <p className="text-gray-600 max-w-2xl mx-auto">
            Built specifically for RUET students by RUET students
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
          <FeatureCard
            icon={FiBook}
            title="Resource Library"
            description="Access notes, slides, and past papers organized by course and semester"
            color="blue"
          />
          <FeatureCard
            icon={FiMessageSquare}
            title="Q&A Forum"
            description="Ask questions, share knowledge, and help your peers succeed"
            color="green"
          />
          <FeatureCard
            icon={FiCalendar}
            title="Events Board"
            description="Stay updated with hackathons, workshops, and club activities"
            color="purple"
          />
          <FeatureCard
            icon={FiCpu}
            title="AI Study Buddy"
            description="Get instant answers powered by AI trained on your course materials"
            color="pink"
          />
        </div>
      </section>

      {/* Benefits */}
      <section className="container-custom py-20">
        <div className="bg-white rounded-2xl shadow-lg p-8 md:p-12">
          <h2 className="text-3xl font-bold text-gray-900 mb-8 text-center">
            Why students love RUET Hub
          </h2>
          <div className="grid md:grid-cols-2 gap-6">
            {[
              'No more scattered WhatsApp groups',
              'AI-powered search finds what you need',
              'Real-time updates from classmates',
              'Mobile-friendly, works everywhere',
              'Secure and privacy-focused',
              'Free for all RUET students',
            ].map((benefit, i) => (
              <div key={i} className="flex items-start gap-3">
                <FiCheckCircle className="w-6 h-6 text-green-500 flex-shrink-0 mt-0.5" />
                <p className="text-gray-700">{benefit}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="container-custom py-20 text-center">
        <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
          Ready to boost your studies?
        </h2>
        <p className="text-gray-600 mb-8 max-w-2xl mx-auto">
          Join hundreds of RUET students already using RUET Hub
        </p>
        <Link
          to="/signup"
          className="inline-flex items-center gap-2 px-8 py-4 bg-primary-600 text-white rounded-lg font-semibold text-lg hover:bg-primary-700 transition-colors shadow-lg"
        >
          Create Free Account
          <FiArrowRight className="w-5 h-5" />
        </Link>
      </section>

      {/* Footer */}
      <footer className="container-custom py-8 border-t border-gray-200">
        <p className="text-center text-sm text-gray-600">
          &copy; {new Date().getFullYear()} RUET Resource Hub. Built with ❤️ for RUET students.
        </p>
      </footer>
    </div>
  )
}

function FeatureCard({ icon: Icon, title, description, color }) {
  const colors = {
    blue: 'bg-blue-100 text-blue-600',
    green: 'bg-green-100 text-green-600',
    purple: 'bg-purple-100 text-purple-600',
    pink: 'bg-pink-100 text-pink-600',
  }

  return (
    <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200 hover:shadow-md transition-shadow">
      <div className={`w-12 h-12 ${colors[color]} rounded-lg flex items-center justify-center mb-4`}>
        <Icon className="w-6 h-6" />
      </div>
      <h3 className="font-bold text-lg mb-2">{title}</h3>
      <p className="text-gray-600 text-sm">{description}</p>
    </div>
  )
}