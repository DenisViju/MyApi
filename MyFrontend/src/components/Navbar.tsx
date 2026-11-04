import { Link } from 'react-router-dom'
import { useCart } from '../context/CartContext'
import { useAuth } from '../context/AuthContext'
import { ShoppingCart } from 'lucide-react'
import './Navbar.css'

function Navbar() {
  const { items } = useCart()
  const { user, delogheaza } = useAuth()

  const numarProduseInCos = items.reduce(
    (total, item) => total + item.cantitate,
    0
  )

  return (
    <header className="navbar">
      <div className="navbar-inner">

        <Link to="/" className="navbar-logo">
          Magazin Online
        </Link>

        <nav
          className="navbar-navigation"
          aria-label="Navigare principala"
        >
          <Link to="/">Acasa</Link>
          <Link to="/products">Produse</Link>
          {user?.role === 'Admin' && <Link to="/admin/products">Administrare</Link>}
        </nav>

        <div className="navbar-actions">
          {user ? (
            <div className="navbar-account">
              <Link to="/profile" className="navbar-profile">
                Profilul meu
              </Link>

              <span className="navbar-greeting">
                Salut, {user.username}
              </span>

              <button
                type="button"
                onClick={delogheaza}
                className="navbar-logout"
              >
                Deconectare
              </button>
            </div>
          ) : (
            <Link to="/login" className="navbar-login">
              Autentificare
            </Link>
          )}

          <Link to="/cart" className="navbar-cart">
            <ShoppingCart size={22} strokeWidth={2} />
            <span>Cos</span>
            <span className="navbar-cart-count">
              {numarProduseInCos}
            </span>
          </Link>
        </div>

      </div>
    </header>
  )
}

export default Navbar
