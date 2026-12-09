import DurationTestPage, { durationMetadata } from '@/components/tools/DurationTestPage';

export const metadata = durationMetadata(60);

export default function Page() {
  return <DurationTestPage seconds={60} />;
}
