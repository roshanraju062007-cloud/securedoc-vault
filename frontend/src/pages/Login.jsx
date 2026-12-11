import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import api from '../api'

export default function Login() {
    const [username, setUsername] = useState('')
    const [password, setPassword] = useState('')
    const [code, setCode] = useState('')
    const [mfaRequired, setMfaRequired] = useState(false)
    const [error, setError] = useState('')
    const navigate = useNavigate()

    const handleSubmit = async (e) => {
        e.preventDefault()
        setError('')
        try {
            const res = await api.post('/auth/login/', { username, password, code })
            if (res.data.mfa_required) {
                setMfaRequired(true)
                return
            }
            localStorage.setItem('access', res.data.access)
            localStorage.setItem('refresh', res.data.refresh)
            navigate('/dashboard')
        } catch (err) {
            setError(err.response?.data?.error || 'Login failed. Try again.')
        }
    }

    return (
        <div className="min-h-screen flex items-center justify-center bg-slate-100">
            <form onSubmit={handleSubmit} className="bg-white p-8 rounded-xl shadow w-full max-w-sm">
                <h1 className="text-2xl font-bold mb-1">SecureDoc Vault</h1>
                <p className="text-slate-500 mb-6">Login to your account</p>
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
                    type="password"
                    placeholder="Password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                />
                {mfaRequired && (
                    <input
                        className="w-full border rounded p-3 mb-3"
                        placeholder="6-digit MFA code"
                        value={code}
                        onChange={(e) => setCode(e.target.value)}
                        required
                    />
                )}
                <button className="w-full bg-blue-600 text-white p-3 rounded font-semibold">
                    {mfaRequired ? 'Verify Code' : 'Login'}
                </button>
                <p className="text-center mt-4 text-slate-500">
                    No account? <Link to="/register" className="text-blue-600">Register</Link>
                </p>
            </form>
        </div>
    )
}