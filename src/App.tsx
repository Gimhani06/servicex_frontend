import React from 'react';
import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import Header from './components/Header';
import Footer from './components/Footer';
import MarketplaceCatalogPage from './components/MarketplaceCatalogPage';
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import ForgotPassword from './pages/ForgotPassword';
import ResetPassword from './pages/ResetPassword';
import CreateListing from './pages/CreateListing';
import Dashboard from './pages/Dashboard';
import Messages from './pages/Messages';
import Profile from './pages/Profile';
import NotFound from './pages/NotFound';

const SERVICE_CATEGORIES = [
  'Home repairs',
  'Cleaning',
  'Tutoring',
  'Creative',
  'Tech help',
  'Handyman',
  'Others',
];

const PRODUCT_CATEGORIES = [
  'Home & Living',
  'Electronics',
  'Fashion & Apparel',
  'Crafts & Decor',
  'Books & Study',
  'Custom Product',
];

const AppLayout: React.FC = () => {
  const location = useLocation();
  const hideHeader = ['/dashboard', '/create-listing'].includes(location.pathname);

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', backgroundColor: '#FAF9F6' }}>
      {!hideHeader && <Header />}
      <main style={{ flex: 1 }}>
        <Routes>
          <Route path="/" element={<Home />} />

          <Route
            path="/services"
            element={
              <MarketplaceCatalogPage
                listingType="SERVICE"
                heading="Our Services"
                subtitle="Browse our selection of services by category."
                categories={SERVICE_CATEGORIES}
                emptyMessage="No services in this category yet."
              />
            }
          />

          <Route
            path="/products"
            element={
              <MarketplaceCatalogPage
                listingType="PRODUCT"
                heading="Our Products"
                subtitle="Browse our selection of products by category."
                categories={PRODUCT_CATEGORIES}
                emptyMessage="No products in this category yet."
              />
            }
          />

          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/reset-password" element={<ResetPassword />} />

          <Route
            path="/dashboard"
            element={
              <ProtectedRoute>
                <Dashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/create-listing"
            element={
              <ProtectedRoute>
                <CreateListing />
              </ProtectedRoute>
            }
          />
          <Route
            path="/messages"
            element={
              <ProtectedRoute>
                <Messages />
              </ProtectedRoute>
            }
          />
          <Route
            path="/profile"
            element={
              <ProtectedRoute>
                <Profile />
              </ProtectedRoute>
            }
          />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
      <Footer />
    </div>
  );
};

const App: React.FC = () => {
  return (
    <AuthProvider>
      <BrowserRouter>
        <AppLayout />
      </BrowserRouter>
    </AuthProvider>
  );
};

export default App;