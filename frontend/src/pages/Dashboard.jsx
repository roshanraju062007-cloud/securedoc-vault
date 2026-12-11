import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '../api'

export default function Dashboard() {
    const [user, setUser] = useState(null)
    const navigate = useNavigate()

    useEffect(() => {
        api.get('/auth/me/')
            .then((res) => setUser(res.data))
            .catch(() => navigate('/login'))
    }, [navigate])

    const logout = () => {
        localStorage.removeItem('access')
        localStorage.removeItem('refresh')
        navigate('/login')
    }

    if (!user) return <p className="p-8">Loading...</p>

    return (
        <div className="min-h-screen bg-slate-100">
            <header className="bg-white shadow px-8 py-4 flex justify-between items-center">
                <h1 className="text-xl font-bold">SecureDoc Vault</h1>
                <button onClick={logout} className="bg-red-600 text-white px-4 py-2 rounded">
                    Logout
                </button>
            </header>
            <main className="p-8">
                <h2 className="text-2xl font-semibold">Welcome, {user.username}</h2>
                <p className="text-slate-500 mt-1">{user.email}</p>
                <p className="mt-4">
                    MFA status: {user.mfa_enabled ? 'Enabled' : 'Not enabled'}
                </p>
                {!user.mfa_enabled && (
                    <button
                        onClick={() => navigate('/mfa-setup')}
                        className="mt-4 bg-blue-600 text-white px-4 py-2 rounded"
                    >
                        Setup MFA
                    </button>
                )}
            </main>
        </div>
    )
}