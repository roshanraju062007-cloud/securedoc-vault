import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import api from '../api'

export default function Register() {
    const [username, setUsername] = useState('')
    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')
    const [error, setError] = useState('')
    const navigate = useNavigate()

    const handleSubmit = async (e) => {
        e.preventDefault()
        setError('')
        try {
            await api.post('/auth/register/', { username, email, password })
            navigate('/login')
        } catch (err) {
            const data = err.response?.data
            const firstError = data ? Object.values(data)[0] : null
            setError(Array.isArray(firstError) ? firstError[0] : 'Registration failed. Try again.')
        }
    }

    return (
        <div className="min-h-screen flex items-center justify-center bg-slate-100">
            <form onSubmit={handleSubmit} className="bg-white p-8 rounded-xl shadow w-full max-w-sm">
                <h1 className="text-2xl font-bold mb-1">SecureDoc Vault</h1>
                <p className="text-slate-500 mb-6">Create your account</p>
                {error && <p className="bg-red-100 text-red-700 p-3 rounded mb-4">{error}</p>}
                <input
                    className="w-full border rounded p-3 mb-3"
                    placeholder="Username"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    required
                />
                <input
                    className="w-full border rounded p-3 mb-3"
                    type="email"
                    placeholder="Email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                />
                <input
                    className="w-full border rounded p-3 mb-3"
                    type="password"
                    placeholder="Password (min 8 characters)"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                />
                <button className="w-full bg-blue-600 text-white p-3 rounded font-semibold">
                    Register
                </button>
                <p className="text-center mt-4 text-slate-500">
                    Already have account? <Link to="/login" className="text-blue-600">Login</Link>
                </p>
            </form>
        </div>
    )
}