import { useState, type SyntheticEvent } from "react"
import { useNavigate, Link } from "react-router-dom"
import { register } from "../api/AuthApi"
import { useAuth } from "../context/AuthContext"
import "./AuthPage.css"

function RegisterPage() {
    const { autentifica } = useAuth()
    const navigate = useNavigate()

    const [username, setUsername] = useState("")
    const [password, setPassword] = useState("")
    const [confirmPassword, setConfirmPassword] = useState("")
    const [error, setError] = useState<string | null>(null)
    const [isSubmitting, setIsSubmitting] = useState(false)

    async function handleSubmit(event: SyntheticEvent<HTMLFormElement>) {
        event.preventDefault()
        if (password !== confirmPassword) {
            setError('Parolele nu coincid')
            return
        }

        try {
            setIsSubmitting(true)
            setError(null)

            await register({ username, password })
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
                <h1 className="auth-title">Inregistrare</h1>
                <p className="auth-subtitle">
                    Creeaza-ti un cont pentru a plasa comenzi si a salva produse favorite.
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
                            autoComplete="new-password"
                            minLength={4}
                            required
                        />
                    </label>

                    <label className="auth-field">
                        <span>Confirma parola</span>
                        <input
                            type="password"
                            value={confirmPassword}
                            onChange={(event) => setConfirmPassword(event.target.value)}
                            autoComplete="new-password"
                            minLength={4}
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
                        {isSubmitting ? 'Se inregistreaza...' : 'Creeaza cont'}
                    </button>
                </form>

                <p className="auth-footer">
                    Ai deja cont? <Link to="/login">Autentifica-te</Link>
                </p>
            </div>
        </main>
    )
}

export default RegisterPage