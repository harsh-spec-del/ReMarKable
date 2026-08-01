export function generateStaticParams() {
  return [{ id: 'init' }];
}

export default function StudentDetailLayout({ children }: { children: React.ReactNode }) {
  return children;
}
