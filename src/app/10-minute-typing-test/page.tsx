import DurationTestPage, { durationMetadata } from '@/components/tools/DurationTestPage';

export const metadata = durationMetadata(600);

export default function Page() {
  return <DurationTestPage seconds={600} />;
}
