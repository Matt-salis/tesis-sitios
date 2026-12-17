export function BrandBoard() {
  return (
    <div className="brand-board" aria-label="Identidad de marca">
      <div className="bb-row bb-colors">
        <span className="bb-swatch red" />
        <span className="bb-swatch gold" />
        <span className="bb-swatch ink" />
        <span className="bb-swatch paper" />
      </div>
      <div className="bb-row bb-type">
        <p className="bb-barlow">
          Barlow
          <strong> Bold</strong>
        </p>
        <p className="bb-script">Avallon</p>
      </div>
      <div className="bb-row bb-marks">
        <span className="bb-block gold" />
        <span className="bb-block red" />
        <span className="bb-zig" aria-hidden="true">
          Z
        </span>
      </div>
      <p className="bb-line">
        En nuestro <em>desorden</em> nos entendemos
      </p>
    </div>
  );
}
