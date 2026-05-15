import { useEffect, useState } from 'react'
import { useSearchParams, useNavigate } from 'react-router-dom'
import { CheckCircle, XCircle, Clock, ArrowRight } from 'lucide-react'
import { supabase } from '../lib/supabase'

export function PaymentSuccess() {
    const navigate = useNavigate()

    return (
        <div className="min-h-screen flex items-center justify-center p-4">
            <div className="glass p-8 text-center max-w-md">
                <CheckCircle className="w-20 h-20 text-green-400 mx-auto mb-4" />
                <h1 className="text-2xl font-bold text-white mb-2">¡Pago exitoso!</h1>
                <p className="text-gray-400 mb-6">
                    Tu suscripción está siendo procesada. En unos instantes se activará automáticamente y podrás acceder a todas las funciones.
                </p>
                <button
                    onClick={() => navigate('/')}
                    className="btn-primary flex items-center gap-2 mx-auto"
                >
                    Ir al Dashboard
                    <ArrowRight className="w-4 h-4" />
                </button>
            </div>
        </div>
    )
}

export function PaymentFailure() {
    const navigate = useNavigate()

    return (
        <div className="min-h-screen flex items-center justify-center p-4">
            <div className="glass p-8 text-center max-w-md">
                <XCircle className="w-20 h-20 text-red-400 mx-auto mb-4" />
                <h1 className="text-2xl font-bold text-white mb-2">Pago no completado</h1>
                <p className="text-gray-400 mb-6">
                    Hubo un problema con tu pago. Podés intentar nuevamente.
                </p>
                <button
                    onClick={() => navigate('/subscribe')}
                    className="btn-primary flex items-center gap-2 mx-auto"
                >
                    Intentar de nuevo
                    <ArrowRight className="w-4 h-4" />
                </button>
            </div>
        </div>
    )
}

export function PaymentPending() {
    const navigate = useNavigate()

    return (
        <div className="min-h-screen flex items-center justify-center p-4">
            <div className="glass p-8 text-center max-w-md">
                <Clock className="w-20 h-20 text-yellow-400 mx-auto mb-4" />
                <h1 className="text-2xl font-bold text-white mb-2">Pago pendiente</h1>
                <p className="text-gray-400 mb-6">
                    Tu pago está siendo procesado. Te avisaremos cuando se confirme.
                </p>
                <button
                    onClick={() => navigate('/')}
                    className="btn-secondary flex items-center gap-2 mx-auto"
                >
                    Volver al inicio
                    <ArrowRight className="w-4 h-4" />
                </button>
            </div>
        </div>
    )
}
