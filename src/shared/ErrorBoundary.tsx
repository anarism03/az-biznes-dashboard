import { t } from "../i18n";
import { Component, type ReactNode } from "react";

/** One broken section (bad data, changed source format) must not blank the whole page. */
export class ErrorBoundary extends Component<
  { children: ReactNode; name?: string },
  { failed: boolean }
> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch(error: unknown) {
    console.error("AzərDash section failed:", this.props.name, error);
  }
  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <section className="panel" role="alert">
        <h2>{t("Bu bölmə göstərilə bilmədi")}</h2>
        <p>
          {t("Məlumat gözlənilən formatda deyil. Səhifənin qalan hissəsi işləyir.")}
        </p>
        <button className="link" onClick={() => this.setState({ failed: false })}>
          {t("Yenidən cəhd et")}
        </button>
      </section>
    );
  }
}
