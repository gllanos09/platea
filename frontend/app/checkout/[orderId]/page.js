import Checkout from '@/components/Checkout';

export const metadata = { title: 'Pago', robots: { index: false } };

export default async function CheckoutPage({ params }) {
  const { orderId } = await params;
  return <Checkout orderId={orderId} />;
}
