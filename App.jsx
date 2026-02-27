import { BrowserRouter as Router, Routes, Route, Link } from "react-router-dom";
import ChatPage from "./pages/ChatPage";
import QuizPage from "./pages/QuizPage";
import DashboardPage from "./pages/DashboardPage";
import UploadPage from "./pages/UploadPage";
import ManagerPage from "./pages/ManagerPage";

export default function App() {
  return (
    <Router>
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 text-slate-800">

        {/* Top Navigation */}
        <nav className="sticky top-0 backdrop-blur-md bg-white/70 border-b border-slate-200 px-8 py-4 flex justify-between items-center z-50">

          <h1 className="text-xl font-semibold tracking-tight">
            AI Training Suite
          </h1>

          <div className="flex gap-6 text-sm font-medium">
            <Link className="hover:text-blue-600 transition" to="/">Chat</Link>
            <Link className="hover:text-blue-600 transition" to="/quiz">Quiz</Link>
            <Link className="hover:text-blue-600 transition" to="/dashboard">Dashboard</Link>
            <Link className="hover:text-blue-600 transition" to="/manager">Manager</Link>
            <Link className="hover:text-blue-600 transition" to="/upload">Upload</Link>
          </div>
        </nav>

        {/* Page Content */}
        <div className="max-w-6xl mx-auto py-10 px-6">
          <Routes>
            <Route path="/" element={<ChatPage />} />
            <Route path="/quiz" element={<QuizPage />} />
            <Route path="/dashboard" element={<DashboardPage />} />
            <Route path="/upload" element={<UploadPage />} />
            <Route path="/manager" element={<ManagerPage />} />
          </Routes>
        </div>

      </div>
    </Router>
  );
}