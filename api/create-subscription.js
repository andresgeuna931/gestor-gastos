// API Route para crear suscripción MercadoPago
// Este archivo se ejecuta en el servidor de Vercel

export default async function handler(req, res) {
    if (req.method !== 'POST') {
        return res.status(405).json({ error: 'Method not allowed' })
    }

    const { plan, userId } = req.body

    if (!plan || !userId) {
        return res.status(400).json({ error: 'Missing required fields' })
    }

    // Configuración de IDs de Plan (Preapproval Plan ID)
    // Estos deben crearse en el panel de Mercado Pago
    const planIds = {
        monthly: process.env.MP_PLAN_MONTHLY,
        yearly: process.env.MP_PLAN_YEARLY
    }

    const mpPlanId = planIds[plan]
    if (!mpPlanId) {
        console.error(`Plan ID not configured for: ${plan}`)
        return res.status(500).json({ error: 'Plan configuration missing on server' })
    }

    try {
        // Construir la URL de checkout de suscripción de Mercado Pago
        // MP maneja todo el flujo (entrada de tarjeta, autorización) de su lado.
        const checkoutUrl = new URL("https://www.mercadopago.com.ar/subscriptions/checkout");
        checkoutUrl.searchParams.set("preapproval_plan_id", mpPlanId);
        checkoutUrl.searchParams.set("external_reference", userId);
        
        // URL de retorno al dashboard después del pago
        const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://dashborad-gastoss.vercel.app';
        checkoutUrl.searchParams.set("back_url", `${baseUrl}/payment/success`);

        console.log(`Redirecting to MP subscription checkout: ${checkoutUrl.toString()}`);

        return res.status(200).json({
            init_point: checkoutUrl.toString()
        });

    } catch (error) {
        console.error('Error creating subscription checkout:', error)
        return res.status(500).json({ error: 'Internal server error' })
    }
}
