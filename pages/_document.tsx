import { Head, Html, Main, NextScript } from "next/document";

export default function Document() {
  return (
    <Html dir="ltr" lang="en">
      <Head>
        <meta name="naver-site-verification" content="979154732516c0c0bda16bcee9cd75a4b0ecd2a7" />
        <meta name="seznam-wmt" content="eHiZvFIq27Lri591IzqAURfIztsFJCxA" />
        <meta name="google-site-verification" content="eWfwE74L1pdctTBNQKdVTqeqZDiKzcK9uzSEhsuQvok" />
        <meta name="msvalidate.01" content="6C4039ADE8CC2BF28AD52F475540E351" />
        <meta name="theme-color" content="#041024" />
        <meta name="mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent" />
        <meta name="apple-mobile-web-app-title" content="VotePulse" />
        <link rel="manifest" href="/manifest.webmanifest" />
        <link rel="icon" href="/favicon.svg?v=2" type="image/svg+xml" />
        <link rel="icon" href="/icons/favicon-32.png?v=2" sizes="32x32" type="image/png" />
        <link rel="apple-touch-icon" href="/icons/apple-touch-icon.png?v=2" />
        <link href="https://fonts.googleapis.com" rel="preconnect" />
        <link href="https://fonts.gstatic.com" rel="preconnect" crossOrigin="" />
        <link
          href="https://fonts.googleapis.com/css2?family=Source+Sans+3:wght@450;550;650;750;800&display=swap"
          rel="stylesheet"
        />
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){try{var k="uspolls-theme";var p=localStorage.getItem(k);if(p!=="light"&&p!=="dark"&&p!=="auto")p="auto";var d=p==="dark"||(p==="auto"&&window.matchMedia("(prefers-color-scheme: dark)").matches);var t=d?"dark":"light";var r=document.documentElement;r.dataset.themePref=p;r.dataset.theme=t;r.style.colorScheme=t;}catch(e){document.documentElement.dataset.theme="dark";document.documentElement.dataset.themePref="auto";}})();window.__pwaInstall=null;window.addEventListener("beforeinstallprompt",function(e){e.preventDefault();window.__pwaInstall=e;window.dispatchEvent(new Event("uspolls-pwa-available"));});`,
          }}
        />
      </Head>
      <body>
        <Main />
        <NextScript />
      </body>
    </Html>
  );
}
