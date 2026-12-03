import { useState, type SyntheticEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import './AuthPage.css'

function LoginPage() {
    const { autentifica } = useAuth()
    const navigate = useNavigate()

    const [username, setUsername] = useState('')
    const [password, setPassword] = useState('')
    const [error, setError] = useState<string | null>(null)
    const [isSubmitting, setIsSubmitting] = useState(false)

    async function handleSubmit(event: SyntheticEvent<HTMLFormElement>) {
        event.preventDefault()

        try {
            setIsSubmitting(true)
            setError(null)

            await autentifica({ username, password })
            navigate('/products')
        } catch (error: unknown) {
            if (error instanceof Error) {
                setError(error.message)
            } else {
                setError('A aparut o eroare necunoscuta')
            }
        } finally {
            setIsSubmitting(false)
        }

    }

    return (
        <main className="auth-page">
            <div className="auth-card">
                <h1 className="auth-title">Autentificare</h1>
                <p className="auth-subtitle">
                    Intra in cont pentru a-ti vedea comenzile si produsele favorite.
                </p>

                <form className="auth-form" onSubmit={handleSubmit}>
                    <label className="auth-field">
                        <span>Nume utilizator</span>
                        <input
                            type="text"
                            value={username}
                            onChange={(event) => setUsername(event.target.value)}
                            autoComplete="username"
                            required
                        />
                    </label>

                    <label className="auth-field">
                        <span>Parola</span>
                        <input
                            type="password"
                            value={password}
                            onChange={(event) => setPassword(event.target.value)}
                            autoComplete="current-password"
                            required
                        />
                    </label>

                    {error && (
                        <p className="auth-error" role="alert">
                            {error}
                        </p>
                    )}

                    <button
                        type="submit"
                        className="auth-submit"
                        disabled={isSubmitting}
                    >
                        {isSubmitting ? 'Se autentifica...' : 'Autentificare'}
                    </button>
                </form>

                <p className="auth-footer">
                    Nu ai cont? <Link to="/register">Inregistreaza-te</Link>
                </p>
            </div>
        </main>
    )

}

export default LoginPage