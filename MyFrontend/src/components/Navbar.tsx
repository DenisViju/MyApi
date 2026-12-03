import { Link } from 'react-router-dom'
import { useCart } from '../context/CartContext'
import { useAuth } from '../context/AuthContext'
import { useFavorites } from '../context/FavoritesContext'
import { Heart, ShoppingCart, UserRound } from 'lucide-react'
import './Navbar.css'

function Navbar() {
  const { items } = useCart()
  const { favorite } = useFavorites()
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
              <span className="navbar-greeting">
                Salut, {user.username}
              </span>

              <Link
                to="/favorites"
                className="navbar-icon-link navbar-favorites"
                aria-label={`Favorite: ${favorite.length} produse`}
                title="Favorite"
              >
                <Heart size={22} strokeWidth={1.7} />

                {favorite.length > 0 && (
                  <span className="navbar-favorites-count">
                    {favorite.length}
                  </span>
                )}
              </Link>

              <Link
                to="/profile"
                className="navbar-icon-link"
                aria-label="Profilul meu"
                title="Profilul meu"
              >
                <UserRound size={22} strokeWidth={1.7} />
              </Link>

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
