import { Routes, Route } from "react-router-dom";
import { AuthProvider } from "./context/AuthProvider";
import { CartProvider } from "./context/CartProvider";
import { AppNavbar } from "./components/common/Navbar";
import { AdminRoute } from "./components/common/AdminRoute";
import { Home } from "./pages/Home";
import { LoginPage } from "./pages/LoginPage";
import { RegisterPage } from "./pages/RegisterPage";
import { GamesPage } from "./pages/GamesPage";
import { GameDetailPage } from "./pages/GameDetailPage";
import { CartPage } from "./pages/CartPage";
import { CheckoutPage } from "./pages/CheckoutPage";
import { OrdersPage } from "./pages/OrdersPage";
import { OrderDetailPage } from "./pages/OrderDetailPage";
import { UserDashboard } from "./pages/UserDashboard";
import { MyReviewsPage } from "./pages/MyReviewsPage";
import { AdminDashboard } from "./pages/admin/AdminDashboard";
import { GamesManagement } from "./pages/admin/GamesManagement";
import { GameForm } from "./pages/admin/GameForm";
import { PublishersManagement } from "./pages/admin/PublishersManagement";
import { PublisherForm } from "./pages/admin/PublisherForm";
import { CategoriesManagement } from "./pages/admin/CategoriesManagement";
import { CategoryForm } from "./pages/admin/CategoryForm";
import { MechanicsManagement } from "./pages/admin/MechanicsManagement";
import { MechanicForm } from "./pages/admin/MechanicForm";
import { DesignersManagement } from "./pages/admin/DesignersManagement";
import { DesignerForm } from "./pages/admin/DesignerForm";
import { UsersManagement } from "./pages/admin/UsersManagement";
import { UserForm } from "./pages/admin/UserForm";

function App() {
  return (
    <AuthProvider>
      <CartProvider>
        <div className="app">
          <AppNavbar />
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/login" element={<main className="container py-4"><LoginPage /></main>} />
            <Route path="/register" element={<main className="container py-4"><RegisterPage /></main>} />
            <Route path="/games" element={<main className="container py-4"><GamesPage /></main>} />
            <Route path="/games/:id" element={<main className="container py-4"><GameDetailPage /></main>} />
            <Route path="/cart" element={<main className="container py-4"><CartPage /></main>} />
            <Route path="/checkout" element={<main className="container py-4"><CheckoutPage /></main>} />
            <Route path="/dashboard" element={<main className="container py-4"><UserDashboard /></main>} />
            <Route path="/orders" element={<main className="container py-4"><OrdersPage /></main>} />
            <Route path="/orders/:id" element={<main className="container py-4"><OrderDetailPage /></main>} />
            <Route path="/my-reviews" element={<main className="container py-4"><MyReviewsPage /></main>} />

            {/* Admin routes */}
            <Route
              path="/admin"
              element={
                <main className="container py-4">
                  <AdminRoute>
                    <AdminDashboard />
                  </AdminRoute>
                </main>
              }
            />
            <Route
              path="/admin/games"
              element={
                <main className="container py-4">
                  <AdminRoute>
                    <GamesManagement />
                  </AdminRoute>
                </main>
              }
            />
            <Route
              path="/admin/games/new"
              element={
                <main className="container py-4">
                  <AdminRoute>
                    <GameForm />
                  </AdminRoute>
                </main>
              }
            />
            <Route
              path="/admin/games/:id/edit"
              element={
                <main className="container py-4">
                  <AdminRoute>
                    <GameForm />
                  </AdminRoute>
                </main>
              }
            />
            <Route
              path="/admin/publishers"
              element={
                <main className="container py-4">
                  <AdminRoute>
                    <PublishersManagement />
                  </AdminRoute>
                </main>
              }
            />
            <Route
              path="/admin/publishers/new"
              element={
                <main className="container py-4">
                  <AdminRoute>
                    <PublisherForm />
                  </AdminRoute>
                </main>
              }
            />
            <Route
              path="/admin/publishers/:id/edit"
              element={
                <main className="container py-4">
                  <AdminRoute>
                    <PublisherForm />
                  </AdminRoute>
                </main>
              }
            />
            <Route
              path="/admin/categories"
              element={
                <main className="container py-4">
                  <AdminRoute>
                    <CategoriesManagement />
                  </AdminRoute>
                </main>
              }
            />
            <Route
              path="/admin/categories/new"
              element={
                <main className="container py-4">
                  <AdminRoute>
                    <CategoryForm />
                  </AdminRoute>
                </main>
              }
            />
            <Route
              path="/admin/categories/:id/edit"
              element={
                <main className="container py-4">
                  <AdminRoute>
                    <CategoryForm />
                  </AdminRoute>
                </main>
              }
            />
            <Route
              path="/admin/mechanics"
              element={
                <main className="container py-4">
                  <AdminRoute>
                    <MechanicsManagement />
                  </AdminRoute>
                </main>
              }
            />
            <Route
              path="/admin/mechanics/new"
              element={
                <main className="container py-4">
                  <AdminRoute>
                    <MechanicForm />
                  </AdminRoute>
                </main>
              }
            />
            <Route
              path="/admin/mechanics/:id/edit"
              element={
                <main className="container py-4">
                  <AdminRoute>
                    <MechanicForm />
                  </AdminRoute>
                </main>
              }
            />
            <Route
              path="/admin/designers"
              element={
                <main className="container py-4">
                  <AdminRoute>
                    <DesignersManagement />
                  </AdminRoute>
                </main>
              }
            />
            <Route
              path="/admin/designers/new"
              element={
                <main className="container py-4">
                  <AdminRoute>
                    <DesignerForm />
                  </AdminRoute>
                </main>
              }
            />
            <Route
              path="/admin/designers/:id/edit"
              element={
                <main className="container py-4">
                  <AdminRoute>
                    <DesignerForm />
                  </AdminRoute>
                </main>
              }
            />
            <Route
              path="/admin/users"
              element={
                <main className="container py-4">
                  <AdminRoute>
                    <UsersManagement />
                  </AdminRoute>
                </main>
              }
            />
            <Route
              path="/admin/users/:id/edit"
              element={
                <main className="container py-4">
                  <AdminRoute>
                    <UserForm />
                  </AdminRoute>
                </main>
              }
            />
          </Routes>
        </div>
      </CartProvider>
    </AuthProvider>
  );
}

export default App;
