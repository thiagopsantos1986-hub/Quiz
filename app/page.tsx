import { connection } from 'next/server';
import { QuizApp } from '@/components/QuizApp';
import { loadPublicBank } from '@/lib/server/db';

export default async function Page() {
  await connection();
  return <QuizApp bank={await loadPublicBank()} />;
}
