export default function Footer() {
  return (
    <footer className="bg-white border-t border-gray-200 mt-auto">
      <div className="container-custom py-6">
        <div className="flex flex-col md:flex-row items-center justify-between gap-3">
          <p className="text-sm text-gray-600">
            &copy; {new Date().getFullYear()} RUET Resource Hub. Built for Hackathon '25.
          </p>
          <div className="flex items-center gap-4 text-sm text-gray-600">
            <a href="#" className="hover:text-primary-600">About</a>
            <a href="#" className="hover:text-primary-600">Privacy</a>
            <a href="#" className="hover:text-primary-600">Contact</a>
          </div>
        </div>
      </div>
    </footer>
  )
}