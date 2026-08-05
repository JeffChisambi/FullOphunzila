const links = ["About Us", "Contact", "Terms & Privacy", "Help Center"];

const Footer = () => (
  <footer className="py-10 border-t">
    <div className="container flex flex-col md:flex-row items-center justify-between gap-6">
      <a href="#" className="flex items-center gap-2">
        <img src="/ophunzila-logo.png" alt="Ophunzila Logo" className="h-6 w-auto" />
      </a>
      <div className="flex flex-wrap justify-center gap-6">
        {links.map((l) => (
          <a key={l} href="#" className="text-sm text-muted-foreground hover:text-foreground transition-colors">{l}</a>
        ))}
      </div>
    </div>
    <div className="container mt-6">
      <p className="text-xs text-muted-foreground text-center">Empowering learners across Malawi through accessible, AI-supported education.</p>
    </div>
  </footer>
);

export default Footer;
