import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '../api'

export default function MfaSetup() {
    const [qrCode, setQrCode] = useState('')
    const [code, setCode] = useState('')
    const [error, setError] = useState('')
    const [message, setMessage] = useState('')
    const navigate = useNavigate()

    const generateQr = async () => {
        setError('')
        try {
            const res = await api.post('/auth/mfa/setup/')
            setQrCode(res.data.qr_code)
        } catch (err) {
            setError(err.response?.data?.error || 'Could not generate QR code.')
        }
    }

    const verifyCode = async (e) => {
        e.preventDefault()
        setError('')
        try {
            await api.post('/auth/mfa/verify-setup/', { code })
            setMessage('MFA enabled successfully.')
            setTimeout(() => navigate('/dashboard'), 1500)
        } catch (err) {
            setError(err.response?.data?.error || 'Invalid code.')
        }
    }

    return (
        <div className="min-h-screen flex items-center justify-center bg-slate-100">
            <div className="bg-white p-8 rounded-xl shadow w-full max-w-sm text-center">
                <h1 className="text-2xl font-bold mb-1">Setup MFA</h1>
                <p className="text-slate-500 mb-6">Scan QR with Google Authenticator</p>
                {error && <p className="bg-red-100 text-red-700 p-3 rounded mb-4">{error}</p>}
                {message && <p className="bg-green-100 text-green-700 p-3 rounded mb-4">{message}</p>}
                {!qrCode && (
                    <button onClick={generateQr} className="w-full bg-blue-600 text-white p-3 rounded font-semibold">
                        Generate QR Code
                    </button>
                )}
                {qrCode && (
                    <form onSubmit={verifyCode}>
                        <img
                            src={`data:image/png;base64,${qrCode}`}
                            alt="MFA QR Code"
                            className="mx-auto mb-4 w-52 h-52"
                        />
                        <input
                            className="w-full border rounded p-3 mb-3 text-center"
                            placeholder="6-digit code from app"
                            value={code}
                            onChange={(e) => setCode(e.target.value)}
                            required
                        />
                        <button className="w-full bg-blue-600 text-white p-3 rounded font-semibold">
                            Verify and Enable MFA
                        </button>
                    </form>
                )}
            </div>
        </div>
    )
}