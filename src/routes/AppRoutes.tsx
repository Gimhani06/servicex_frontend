
import { Routes, Route } from "react-router-dom";
import MainLayout from "../components/layout/MainLayout";

const Placeholder = ({ title }: { title: string }) => {
  return (
    <section className="placeholder-page">
      <h1>{title}</h1>
      <p>This ServiceX page is under development.</p>
    </section>
  );
};

const AppRoutes = () => {
  return (
    <Routes>
      <Route element={<MainLayout />}>
        <Route
          path="/"
          element={<Placeholder title="Welcome to ServiceX" />}
        />

        <Route
          path="/services"
          element={<Placeholder title="Browse Services" />}
        />

        <Route
          path="/products"
          element={<Placeholder title="Browse Products" />}
        />

        <Route
          path="/assistant"
          element={<Placeholder title="Marketplace Assistant" />}
        />

        <Route
          path="/login"
          element={<Placeholder title="Login" />}
        />

        <Route
          path="/register"
          element={<Placeholder title="Register" />}
        />
      </Route>
    </Routes>
  );
};

export default AppRoutes;
