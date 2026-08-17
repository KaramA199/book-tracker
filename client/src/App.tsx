import { Routes, Route, Navigate } from "react-router-dom";
import { Toaster } from "@/components/ui/sonner";
import { AppShell } from "@/components/layout/AppShell";
import { ProtectedRoute } from "@/routes/ProtectedRoute";
import { LoginPage } from "@/pages/LoginPage";
import { SignupPage } from "@/pages/SignupPage";
import { BrowsePage } from "@/pages/BrowsePage";
import { LibraryPage } from "@/pages/LibraryPage";
import { BookDetailPage } from "@/pages/BookDetailPage";
import { StatsPage } from "@/pages/StatsPage";
import { ProfilePage } from "@/pages/ProfilePage";

function App() {
  return (
    <>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/signup" element={<SignupPage />} />

        <Route element={<ProtectedRoute />}>
          <Route element={<AppShell />}>
            <Route path="/library" element={<LibraryPage />} />
            <Route path="/browse" element={<BrowsePage />} />
            <Route path="/books/:id" element={<BookDetailPage />} />
            <Route path="/stats" element={<StatsPage />} />
            <Route path="/profile" element={<ProfilePage />} />
          </Route>
        </Route>

        <Route path="/" element={<Navigate to="/library" replace />} />
        <Route path="*" element={<Navigate to="/library" replace />} />
      </Routes>
      <Toaster />
    </>
  );
}

export default App;
