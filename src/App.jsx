import { Navigate, Route, Routes } from 'react-router-dom';
import { FormAddProduct } from './components/formAddProduct';
import { MainLayout } from './components/MainLayout';
import ProductsPage from './pages/ProductsPage';
import './App.css';

export default function App() {
  return (
    <Routes>
      <Route element={<MainLayout />}>
        <Route path="/" element={<Navigate to="/products" replace />} />
        <Route path="/products" element={<ProductsPage />}>
          <Route path="new" element={<FormAddProduct />} />
          <Route path=":id/edit" element={<FormAddProduct />} />
        </Route>
      </Route>
    </Routes>
  );
}
