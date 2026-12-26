import { PROJECT_REPOSITORY_URL, PROJECT_README_URL, PROJECT_ISSUES_URL } from "../../../constants/project"
import Barcode from "./Barcode"

const LOGO = "/assets/ba_logo_black.svg"

const Line = ({ children, value }) => <><span>{children}</span>{value && <><u aria-hidden="true" /><small aria-hidden="true">{value}</small></>}</>
const external = { target: "_blank", rel: "noopener noreferrer" }

export default function PublicFooter({ t, onSignup, onOpenPage, onSection }) {
  const goTo = (section) => (event) => {
    if (!onSection) return
    event.preventDefault()
    onSection(section)
  }

  return (
    <footer className="ld-footer">
      <div className="ld-wrap">
        <div className="ld-footer-top">
          <span className="ld-logo"><img src={LOGO} alt="BudgetAssist" /></span>
          <Barcode />
        </div>
        <div className="ld-footer-cols">
          <div>
            <strong>{t.footer.product}</strong>
            <a href="#features" onClick={goTo("features")}><Line value={t.modules.list.length}>{t.nav.features}</Line></a>
            <a href="#plans" onClick={goTo("plans")}><Line value={t.plans.list.length}>{t.nav.plans}</Line></a>
            <button type="button" onClick={onSignup}><Line value="₺0">{t.nav.signup}</Line></button>
          </div>
          <div>
            <strong>{t.footer.project}</strong>
            <a href={PROJECT_REPOSITORY_URL} {...external}><Line value="MIT">GitHub</Line></a>
            <a href={PROJECT_README_URL} {...external}><Line value="README">{t.footer.readme}</Line></a>
            <a href={PROJECT_ISSUES_URL} {...external}><Line value="Issues">{t.footer.issues}</Line></a>
          </div>
          <div>
            <strong>{t.footer.info}</strong>
            {["privacy", "terms", "security", "contact"].map((id) => (
              <button key={id} type="button" onClick={() => onOpenPage(id)}><Line>{id === "contact" ? t.footer.about : t.footer[id]}</Line></button>
            ))}
          </div>
        </div>
        <div className="ld-footer-end">
          <span>{t.footer.rights}</span>
          <b>{t.footer.thanks}</b>
        </div>
      </div>
    </footer>
  )
}
