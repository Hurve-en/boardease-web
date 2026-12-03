type Variant = "dashboard" | "rooms" | "bills" | "payments" | "history" | "archived" | "profile" | "form" | "billDetail" | "paymentDetail" | "roomDetail" | "tenants";

function Block({ className = "", width, height }: { className?: string; width?: string; height?: number }) {
  return (
    <span
      aria-hidden="true"
      className={`tenant-skeleton-block page-skeleton-block ${className}`}
      style={{ width, height }}
    />
  );
}

function StatCards({ count = 3 }: { count?: number }) {
  return (
    <div className={`page-skeleton-stats${count === 4 ? " is-four" : count === 2 ? " is-two" : ""}`} aria-hidden="true">
      {Array.from({ length: count }, (_, index) => (
        <div className="stat-card" key={index}>
          <Block className="page-skeleton-stat-label" />
          <Block className="page-skeleton-stat-figure" />
        </div>
      ))}
    </div>
  );
}

function TablePanel({ rows = 6, columns = 6, filters = false }: { rows?: number; columns?: number; filters?: boolean }) {
  return (
    <section className="page-skeleton-panel" aria-hidden="true">
      <div className="page-skeleton-panel-head">
        <Block width="125px" height={17} />
        <Block width="82px" height={27} />
      </div>
      <div className="page-skeleton-tools">
        {filters && <Block width="215px" height={34} />}
        <Block width="180px" height={36} />
      </div>
      <div className="page-skeleton-table">
        <div className="page-skeleton-table-row is-head" style={{ gridTemplateColumns: `repeat(${columns}, minmax(56px, 1fr))` }}>
          {Array.from({ length: columns }, (_, index) => <Block key={index} width="72%" height={10} />)}
        </div>
        {Array.from({ length: rows }, (_, row) => (
          <div className="page-skeleton-table-row" key={row} style={{ gridTemplateColumns: `repeat(${columns}, minmax(56px, 1fr))` }}>
            {Array.from({ length: columns }, (_, column) => <Block key={column} width={column === 0 ? "84%" : "64%"} height={column === 0 ? 14 : 12} />)}
          </div>
        ))}
      </div>
    </section>
  );
}

function FormPanel({ fields = 4 }: { fields?: number }) {
  return (
    <section className="page-skeleton-form" aria-hidden="true">
      {Array.from({ length: fields }, (_, index) => (
        <div className="page-skeleton-field" key={index}>
          <Block width={index === 0 ? "112px" : "84px"} height={12} />
          <Block className="page-skeleton-input" height={40} />
        </div>
      ))}
      <Block className="page-skeleton-button" width="150px" height={40} />
    </section>
  );
}

// The tenants page has its own skeleton styles (tenant-skeleton-*).
function TenantsShape() {
  return (
    <>
      <section className="tenant-page-heading" aria-hidden="true">
        <div>
          <TenantBlock className="tenant-skeleton-title" />
          <TenantBlock className="tenant-skeleton-description" />
        </div>
        <TenantBlock className="tenant-skeleton-button" />
      </section>

      <div className="tenants-layout" aria-hidden="true">
        <div className="tenant-directory-toolbar">
          <TenantBlock className="tenant-skeleton-count" />
          <TenantBlock className="tenant-skeleton-summary" />
        </div>
        <div className="tenants-directory-column">
          <div className="tenant-skeleton-table">
            <div className="tenant-skeleton-table-head">
              {Array.from({ length: 4 }, (_, index) => <TenantBlock key={index} className="tenant-skeleton-cell" />)}
            </div>
            {Array.from({ length: 5 }, (_, row) => (
              <div className="tenant-skeleton-row" key={row}>
                {Array.from({ length: 4 }, (_, column) => <TenantBlock key={column} className="tenant-skeleton-cell" />)}
              </div>
            ))}
          </div>
        </div>

        <div className="tenant-side-column">
          <section className="tenant-skeleton-profile">
            <div className="tenant-skeleton-profile-head">
              <TenantBlock className="tenant-skeleton-avatar" />
              <div>
                <TenantBlock className="tenant-skeleton-name" />
                <TenantBlock className="tenant-skeleton-subtitle" />
              </div>
              <TenantBlock className="tenant-skeleton-status" />
            </div>
            <div className="tenant-skeleton-details">
              <div className="tenant-skeleton-detail is-wide"><TenantBlock className="tenant-skeleton-detail-label" /><TenantBlock className="tenant-skeleton-detail-value" /></div>
              <div className="tenant-skeleton-detail"><TenantBlock className="tenant-skeleton-detail-label" /><TenantBlock className="tenant-skeleton-detail-value" /></div>
              <div className="tenant-skeleton-detail"><TenantBlock className="tenant-skeleton-detail-label" /><TenantBlock className="tenant-skeleton-detail-value" /></div>
              <div className="tenant-skeleton-detail is-wide"><TenantBlock className="tenant-skeleton-detail-label" /><div className="tenant-skeleton-stay-range"><TenantBlock className="tenant-skeleton-detail-value" /><TenantBlock className="tenant-skeleton-detail-value" /></div></div>
              <div className="tenant-skeleton-detail"><TenantBlock className="tenant-skeleton-detail-label" /><TenantBlock className="tenant-skeleton-detail-value" /></div>
              <div className="tenant-skeleton-detail"><TenantBlock className="tenant-skeleton-detail-label" /><TenantBlock className="tenant-skeleton-detail-value" /></div>
            </div>
            <TenantBlock className="tenant-skeleton-management" />
          </section>
          <section className="tenant-skeleton-assignment">
            <TenantBlock className="tenant-skeleton-panel-title" />
            <div className="tenant-skeleton-room-field">
              <TenantBlock className="tenant-skeleton-detail-label" />
              <TenantBlock className="tenant-skeleton-input" />
            </div>
            <div className="tenant-skeleton-date-fields">
              {Array.from({ length: 2 }, (_, index) => <div className="tenant-skeleton-date-field" key={index}><TenantBlock className="tenant-skeleton-detail-label" /><TenantBlock className="tenant-skeleton-input" /></div>)}
            </div>
            <div className="tenant-skeleton-assignment-actions">
              <TenantBlock className="tenant-skeleton-submit" />
              <TenantBlock className="tenant-skeleton-cancel" />
            </div>
          </section>
        </div>
      </div>
    </>
  );
}

function TenantBlock({ className }: { className: string }) {
  return <span className={`tenant-skeleton-block ${className}`} aria-hidden="true" />;
}

function PageShape({ variant }: { variant: Variant }) {
  if (variant === "tenants") return <TenantsShape />;

  if (variant === "dashboard") {
    return (
      <>
        <div className="page-skeleton-heading">
          <Block width="120px" height={20} />
          <div className="page-skeleton-heading-actions"><Block width="130px" height={32} /><Block width="170px" height={32} /></div>
        </div>
        <StatCards count={4} />
        <div className="page-skeleton-row-wide">
          <section className="page-skeleton-panel page-skeleton-chart"><Block width="145px" height={15} /><Block className="page-skeleton-chart-area" height={245} /></section>
          <section className="page-skeleton-panel page-skeleton-chart"><Block width="145px" height={15} /><Block className="page-skeleton-chart-area" height={245} /></section>
        </div>
        <div className="page-skeleton-row-wide-right">
          <section className="page-skeleton-panel page-skeleton-chart"><Block width="110px" height={15} /><Block className="page-skeleton-chart-area" height={180} /></section>
          <TablePanel rows={4} columns={4} />
        </div>
      </>
    );
  }

  if (variant === "rooms" || variant === "bills" || variant === "history" || variant === "payments") {
    const title = variant === "rooms" ? "Rooms" : variant === "bills" ? "Monthly bills" : variant === "history" ? "Bill history" : "Payments";
    return (
      <>
        <div className="page-skeleton-heading">
          <div><Block width={title === "Monthly bills" ? "190px" : "150px"} height={20} />{variant === "history" && <Block className="page-skeleton-heading-sub" width="210px" height={13} />}</div>
          <div className="page-skeleton-heading-actions">
            {(variant === "bills" || variant === "payments" || variant === "history") && <Block width="135px" height={32} />}
            {(variant === "rooms" || variant === "bills") && <Block width="150px" height={32} />}
          </div>
        </div>
        <StatCards count={variant === "history" ? 2 : 3} />
        {variant === "payments" ? (
          <>
            <TablePanel rows={3} columns={7} />
            <TablePanel rows={5} columns={6} />
            <TablePanel rows={5} columns={6} />
          </>
        ) : <TablePanel rows={variant === "rooms" ? 6 : 7} columns={variant === "rooms" ? 7 : variant === "bills" ? 7 : 8} filters={variant === "bills"} />}
      </>
    );
  }

  if (variant === "profile") {
    return (
      <>
        <div className="page-skeleton-heading"><Block width="175px" height={20} /></div>
        <FormPanel fields={2} />
        <section className="page-skeleton-panel page-skeleton-profile-panel"><Block width="180px" height={17} /><Block width="72%" height={13} /><Block width="140px" height={32} /></section>
        <section className="page-skeleton-panel page-skeleton-profile-panel"><Block width="95px" height={17} /><Block width="75%" height={13} /><Block width="110px" height={40} /></section>
      </>
    );
  }

  if (variant === "archived") {
    return (
      <>
        <div className="page-skeleton-heading">
          <div><Block width="175px" height={20} /><Block className="page-skeleton-heading-sub" width="150px" height={13} /></div>
          <Block width="140px" height={32} />
        </div>
        <TablePanel rows={6} columns={4} />
      </>
    );
  }

  if (variant === "form") {
    return (
      <>
        <div className="page-skeleton-heading"><Block width="210px" height={20} /></div>
        <FormPanel fields={5} />
      </>
    );
  }

  if (variant === "roomDetail") {
    return (
      <>
        <div className="page-skeleton-heading">
          <div><Block width="170px" height={20} /><Block className="page-skeleton-heading-sub" width="120px" height={13} /></div>
          <Block width="125px" height={32} />
        </div>
        <div className="page-skeleton-room-grid">
          <div className="page-skeleton-room-stack">
            {[0, 1].map((card) => <section className="page-skeleton-panel" key={card}><Block width="145px" height={18} /><Block width="76%" height={12} /><div className="page-skeleton-room-lines">{Array.from({ length: card === 0 ? 4 : 3 }, (_, index) => <Block key={index} width={index % 2 ? "62%" : "92%"} height={14} />)}</div></section>)}
          </div>
          <div className="page-skeleton-room-stack">
            <section className="page-skeleton-panel page-skeleton-room-summary"><Block width="100px" height={17} /><Block width="78%" height={13} /><Block width="60%" height={25} /><Block width="82%" height={12} /><Block className="page-skeleton-button" width="100%" height={40} /></section>
            <section className="page-skeleton-panel"><Block width="145px" height={15} /><Block width="92%" height={12} /></section>
          </div>
        </div>
      </>
    );
  }

  if (variant === "billDetail") {
    return (
      <>
        <div className="page-skeleton-heading">
          <div><Block width="190px" height={20} /><Block className="page-skeleton-heading-sub" width="250px" height={13} /></div>
          <div className="page-skeleton-heading-actions"><Block width="105px" height={32} /><Block width="175px" height={32} /></div>
        </div>
        <div className="page-skeleton-bill-detail-grid">
          <div><section className="page-skeleton-panel page-skeleton-bill-card"><Block width="145px" height={21} />{Array.from({ length: 6 }, (_, index) => <Block key={index} width={index === 5 ? "100%" : "82%"} height={15} />)}</section><TablePanel rows={4} columns={3} /></div>
          <section className="page-skeleton-panel page-skeleton-bill-note"><Block width="90%" height={13} /><Block width="72%" height={13} /></section>
        </div>
      </>
    );
  }

  if (variant === "paymentDetail") {
    return (
      <>
        <div className="page-skeleton-heading">
          <div><Block width="190px" height={20} /><Block className="page-skeleton-heading-sub" width="250px" height={13} /></div>
          <Block width="145px" height={32} />
        </div>
        <div className="page-skeleton-detail-grid">
          <div><section className="page-skeleton-panel page-skeleton-bill-card"><Block width="145px" height={21} />{Array.from({ length: 5 }, (_, index) => <Block key={index} width={index === 4 ? "100%" : "82%"} height={15} />)}</section><section className="page-skeleton-panel page-skeleton-receipt-card"><Block width="145px" height={18} /><Block className="page-skeleton-receipt-image" /><div>{Array.from({ length: 4 }, (_, index) => <Block key={index} width="76%" height={13} />)}</div></section></div>
          <section className="page-skeleton-panel page-skeleton-payment-side"><Block width="145px" height={19} /><FormPanel fields={3} /></section>
        </div>
      </>
    );
  }

  return null;
}

// Content only: the (admin) layout already renders the sidebar and top bar.
export default function DashboardPageLoading({ variant }: { variant: Variant }) {
  return (
    <>
      <span role="status" className="sr-only">{variant === "tenants" ? "Loading tenants…" : "Loading page…"}</span>
      <div className={`dashboard-content ${variant === "tenants" ? "tenant-skeleton" : "rooms-content page-skeleton"}`} aria-busy="true">
        <PageShape variant={variant} />
      </div>
    </>
  );
}
