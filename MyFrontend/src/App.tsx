import './App.css'
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { CartProvider } from './context/CartContext'
import { AuthProvider } from './context/AuthContext'
import { FavoritesProvider } from './context/FavoritesContext'

import HomePage from './pages/HomePage'
import ProductsPage from './pages/ProductsPage'
import ProductDetailsPage from './pages/ProductDetailsPage'
import Navbar from './components/Navbar'
import CartPage from './pages/CartPage'
import LoginPage from './pages/LoginPage'
import RegisterPage from './pages/RegisterPage'
import CheckoutPage from './pages/CheckoutPage'
import AddAddressPage from './pages/AddAddressPage'
import ProfilePage from './pages/ProfilePage'
import AddressesPage from './pages/AddressesPage'
import EditAddressPage from './pages/EditAddressPage'
import OrdersPage from './pages/OrdersPage'
import OrderDetailsPage from './pages/OrderDetailsPage'
import ProtectedRoute from './components/ProtectedRoute'
import AdminRoute from './components/AdminRoute'
import AdminProductsPage from './pages/AdminProductsPage'
import FavoritesPage from './pages/FavoritesPage'


function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <FavoritesProvider>
          <CartProvider>
            <Navbar />

            <Routes>
              <Route path="/" element={<HomePage />}></Route>
              <Route path="/products" element={<ProductsPage />}></Route>
              <Route path="/products/:id" element={<ProductDetailsPage />}></Route>
              <Route path="/cart" element={<CartPage />} ></Route>
              <Route path="/login" element={<LoginPage />}></Route>
              <Route path="/register" element={<RegisterPage />}></Route>
              <Route element={<ProtectedRoute />}>
                <Route path="/checkout" element={<CheckoutPage />} />
                <Route path="/addresses/new" element={<AddAddressPage />} />
                <Route path="/profile" element={<ProfilePage />} />
                <Route path="/addresses" element={<AddressesPage />} />
                <Route path="/addresses/:id/edit" element={<EditAddressPage />} />
                <Route path="/orders" element={<OrdersPage />} />
                <Route path="/orders/:id" element={<OrderDetailsPage />} />
                <Route path="/favorites" element={<FavoritesPage />} />
              </Route>
              <Route element={<AdminRoute />}>
                <Route path="/admin/products" element={<AdminProductsPage />} />
              </Route>
            </Routes>
          </CartProvider>
        </FavoritesProvider>
      </AuthProvider>
    </BrowserRouter>

  )
}

export default App
