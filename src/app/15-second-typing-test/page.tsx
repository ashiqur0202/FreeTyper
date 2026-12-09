import DurationTestPage, { durationMetadata } from '@/components/tools/DurationTestPage';

export const metadata = durationMetadata(15);

export default function Page() {
  return <DurationTestPage seconds={15} />;
}
