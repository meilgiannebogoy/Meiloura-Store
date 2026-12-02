export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { orderId, amountPhp, customerEmail, description, paymentChannel } = req.body;

    if (!orderId || !amountPhp || Number(amountPhp) <= 0) {
      return res.status(400).json({ error: 'Valid orderId and PHP amount are required' });
    }

    const authHeader = 'Basic ' + Buffer.from(`${process.env.XENDIT_SECRET_KEY}:`).toString('base64');

    // Example using Xendit Invoices / Payment Link flow with PHP currency
    const response = await fetch('https://api.xendit.co/v2/invoices', {
      method: 'POST',
      headers: {
        'Authorization': authHeader,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        external_id: orderId,
        amount: Number(amountPhp),
        currency: 'PHP',
        payer_email: customerEmail || 'customer@meiloura.ph',
        description: description || `Meiloura Order ${orderId}`,
        payment_methods: paymentChannel === 'QR' ? ['QRPH'] : undefined,
        success_redirect_url: `${req.headers.origin}/products.html?order=${orderId}&status=paid`,
        failure_redirect_url: `${req.headers.origin}/products.html?order=${orderId}&status=failed`
      })
    });

    const data = await response.json();
    if (!response.ok) {
      return res.status(response.status).json({ error: data.message || 'Xendit error' });
    }

    return res.status(200).json({
      invoiceUrl: data.invoice_url,
      qrString: data.qr_string || null,
      orderId
    });
  } catch (err) {
    return res.status(500).json({ error: 'Server error creating payment' });
  }
}