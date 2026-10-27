export function Footer() {
  return (
    <footer className="border-t border-line bg-footer py-7 text-center text-sm text-onbg">
      <div className="page-wrap">
        <p>
          <strong>Escuadrón Alfa Lobo</strong> · Universidad Nacional Santiago Antúnez de Mayolo (UNASAM)
        </p>
        <p className="mt-1 text-xs text-onbg-muted">© {new Date().getFullYear()} Alfa Lobo – Preselección de postulantes</p>
      </div>
    </footer>
  );
}
