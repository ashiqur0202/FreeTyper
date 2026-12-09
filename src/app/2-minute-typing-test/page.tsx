import DurationTestPage, { durationMetadata } from '@/components/tools/DurationTestPage';

export const metadata = durationMetadata(120);

export default function Page() {
  return <DurationTestPage seconds={120} />;
}
