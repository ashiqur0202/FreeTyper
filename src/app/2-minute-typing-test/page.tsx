import DurationTestPage, { durationMetadata } from '@/components/tools/DurationTestPage';

export const metadata = durationMetadata(2);

export default function Page() {
  return <DurationTestPage minutes={2} />;
}
