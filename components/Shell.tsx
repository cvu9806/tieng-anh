import BottomNav from "./BottomNav";

export default function Shell({ children, nav = true, wide = false }: { children: React.ReactNode; nav?: boolean; wide?: boolean }) {
  return (
    <>
      <main className={`shell${wide ? " wide" : ""}`}>{children}</main>
      {nav && <BottomNav />}
    </>
  );
}
