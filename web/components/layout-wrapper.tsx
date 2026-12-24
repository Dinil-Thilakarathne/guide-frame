export default function LayoutWrapper({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="relative min-h-svh" id="scrollable">
      {children}
    </div>
  );
}
