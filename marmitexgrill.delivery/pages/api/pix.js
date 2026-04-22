import crypto from "crypto";

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Método não permitido" });
  }

  try {
    const body = JSON.stringify({
      amount: 10.00, // valor dinâmico depois
      callbackUrl: "https://https://marmitex-imperio.vercel.app/marmitexgrill.delivery/shop/687ea04cfcc65d99d7010c56448a.html/api/webhook",
      externalId: "pedido_" + Date.now(),
    });

    const timestamp = Math.floor(Date.now() / 1000).toString();

    const signature = crypto
      .createHmac("sha256", process.env.CREDPIX_SECRET)
      .update(timestamp + "." + body)
      .digest("hex");

    const response = await fetch("https://api.credpix.finance/v2/payment/create", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${process.env.CREDPIX_API_KEY}`,
        "Content-Type": "application/json",
        "X-CredPix-Timestamp": timestamp,
        "X-CredPix-Signature": signature,
      },
      body,
    });

    const data = await response.json();

    return res.status(200).json({
      qrCode: data.payment.qrCodeBase64,
      copiaCola: data.payment.pixCopiaECola,
      status: data.payment.status,
      id: data.payment.id,
    });

  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: "Erro ao gerar PIX" });
  }
}