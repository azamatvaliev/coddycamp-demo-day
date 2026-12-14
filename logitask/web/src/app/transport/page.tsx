import { Suspense } from 'react';
import { ListingsPage } from '@/components/listings/ListingsPage';

export const metadata = { title: "Transport e'lonlari" };
export default function Page() {
  return <Suspense><ListingsPage type="TRANSPORT" /></Suspense>;
}
