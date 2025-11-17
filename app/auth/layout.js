// app/auth/layout.js
export default function AuthLayout({ children }) {
  return (
    <div>
      {children} {/* Pas de header/footer/navigation */}
    </div>
  );
}