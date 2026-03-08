import React from "react";
import "./Footer.css";

function Footer() {
  const year = new Date().getFullYear();
  const docsUrl =
    process.env.REACT_APP_DOCS_URL ||
    "https://example.com/docs";
  const githubUrl =
    process.env.REACT_APP_GITHUB_REPO_URL ||
    "https://github.com/rajatmourya/OnlineAuctionSystem";

  return (
    <footer className="app-footer">
      <div className="container app-footer__inner">
        <div className="app-footer__brand">Online Auction System</div>
        <div className="app-footer__links">
          <a className="app-footer__link" href={docsUrl} target="_blank" rel="noreferrer">
            Documentation
          </a>
          <a className="app-footer__link" href={githubUrl} target="_blank" rel="noreferrer">
            GitHub
          </a>
        </div>
        <div className="app-footer__copy">Copyright © {year}. All rights reserved.</div>
      </div>
    </footer>
  );
}

export default Footer;
