// Webhook para recibir notificaciones de pago y suscripciones de MercadoPago
// Este endpoint se llama automáticamente cuando un pago o suscripción cambia de estado

import { createClient } from '@supabase/supabase-js'
import { MercadoPagoConfig, Payment, PreApproval } from 'mercadopago'

const supabase = createClient(
    process.env.VITE_SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.VITE_SUPABASE_ANON_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
)

const mpClient = new MercadoPagoConfig({
    accessToken: process.env.MERCADOPAGO_ACCESS_TOKEN
})

export default async function handler(req, res) {
    if (req.method !== 'POST') {
        return res.status(405).json({ error: 'Method not allowed' })
    }

    const { type, data, action } = req.body
    console.log('Webhook received:', JSON.stringify(req.body, null, 2))

    try {
        let userId = null
        let plan = 'monthly'
        let status = 'pending'

        // Caso 1: Notificación de Pago (puede ser el primer pago de una suscripción)
        if (type === 'payment' || action?.includes('payment')) {
            const payment = new Payment(mpClient)
            const details = await payment.get({ id: data.id })
            
            if (details.status === 'approved') {
                // El external_reference suele ser "userId|plan"
                const [refUserId, refPlan] = (details.external_reference || '').split('|')
                userId = refUserId
                plan = refPlan || 'monthly'
                status = 'active'
            }
        } 
        // Caso 2: Notificación de Suscripción (Preapproval)
        else if (type === 'preapproval' || action?.includes('subscription')) {
            const preapproval = new PreApproval(mpClient)
            const details = await preapproval.get({ id: data.id })
            
            if (details.status === 'authorized') {
                userId = details.external_reference
                status = 'active'
                // El plan se puede inferir del preapproval_plan_id si fuera necesario
            }
        }

        if (userId && status === 'active') {
            // Calcular fecha de expiración (30 días por defecto para suscripciones)
            const expiresAt = new Date()
            if (plan === 'yearly') {
                expiresAt.setFullYear(expiresAt.getFullYear() + 1)
            } else {
                expiresAt.setMonth(expiresAt.getMonth() + 1)
            }

            // Actualizar estado de suscripción en Supabase
            const { error } = await supabase
                .from('user_subscriptions')
                .upsert({
                    user_id: userId,
                    status: 'active',
                    plan: plan,
                    expires_at: expiresAt.toISOString(),
                    updated_at: new Date().toISOString()
                }, { onConflict: 'user_id' })

            if (error) {
                console.error('Error updating subscription:', error)
                return res.status(500).json({ error: 'Database update failed' })
            }
            
            console.log(`✅ Subscription activated for user ${userId}`)
        }

        return res.status(200).json({ received: true })

    } catch (error) {
        console.error('Webhook processing error:', error)
        // Respondemos 200 para que MercadoPago no siga reintentando si es un error de lógica
        return res.status(200).json({ error: 'Error but received' })
    }
}
