import { Seo } from "../src/components/Seo";
import { useLanguage } from "../src/lib/language";
import { SITE_NAME, SITE_URL, SUPPORT_EMAIL } from "../src/lib/site";

const copy = {
  en: {
    title: "Privacy policy",
    description: "How VotePulse collects, uses, and shares information in the website and mobile apps.",
    eyebrow: "Legal",
    h1: "Privacy policy",
    updated: "Last updated: December 21, 2026",
    lead: `${SITE_NAME} (${SITE_URL}) is an independent U.S. presidential election guide. This policy covers the website and the Android and iOS apps (package site.votepulse.app).`,
    contact: "Questions: ",
    deleteHeading: "Delete your data",
    deleteLead: "VotePulse (site.votepulse.app) does not use accounts. To request deletion of data associated with your device:",
    deleteSteps: [
      `Email ${SUPPORT_EMAIL} with the subject “Delete my data”.`,
      "Describe the data you want removed, such as prior support correspondence. Send the request from the address used to contact us. Do not send passwords or device identifiers.",
      "Clear VotePulse storage in Android settings to erase local preferences. Firebase manages notification tokens. We cannot look them up by email. You can disable notifications and reset the advertising ID in Android settings.",
    ],
    sections: [
      {
        heading: "What we collect",
        body: "The app and site show public poll results, election calendar dates, and campaign news. We do not require an account. On Android we may process: app language and theme preferences stored on the device; a Firebase Cloud Messaging token so we can send optional alerts about new polls; and basic device identifiers used by Google Play services. The browser stores your language, theme and party filter locally. Optional Google sign-in uses Firebase Authentication, which processes your Google identifier, name and email and keeps your session in this browser until sign-out. The party filter is not linked to your account.",
      },
      {
        heading: "Notifications",
        body: "If you allow notifications, we subscribe the device to a topic for new presidential polls. You can turn notifications off in Android system settings. We do not send marketing mail.",
      },
      {
        heading: "Advertising",
        body: "VotePulse uses Google AdMob on Android and starting with version 1.0.1 on iOS. On iOS, language and theme preferences stay on the device. You can delete the app to clear them. Ad personalization is disabled on iOS. Google may process ad views, crashes and performance data. Google AdMob may collect and share the advertising ID and other device identifiers, IP addresses used to estimate approximate location, app interactions, and diagnostics for advertising, analytics, and fraud prevention. When required, the app asks for consent. You can review or withdraw your choices in Profile → Ad privacy options when that control is available, and reset or limit the advertising ID in Android settings. Ads may appear when you move between screens.",
      },
      {
        heading: "Analytics and crash reports",
        body: "We may use Google Firebase (Analytics, Crashlytics, Cloud Messaging) to understand stability and usage. These services process app-instance identifiers and technical logs. They are governed by Google’s privacy policy.",
      },
      {
        heading: "Poll and news sources",
        body: "Poll numbers come from public pollster publications (via VoteHub and similar sources). News headlines are gathered from public feeds. We do not collect voter files or campaign donations.",
      },
      {
        heading: "Sharing",
        body: "We share information with Google (Play, Firebase, AdMob) as needed to run the app. We do not sell personal information. We do not share contact lists. Legal requests are honored only when required by law.",
      },
      {
        heading: "Children",
        body: "VotePulse is not directed at children under 13. We do not knowingly collect personal information from children.",
      },
      {
        heading: "Retention",
        body: "Language and theme stay on the device until you clear app data. Firebase manages messaging tokens independently of notification permissions. Advertising identifiers follow Google’s retention rules.",
      },
      {
        heading: "Your choices",
        body: "You can deny notification permission, reset the advertising ID, or uninstall the app.",
      },
    ],
  },
  es: {
    title: "Política de privacidad",
    description: "Cómo VotePulse recopila, usa y comparte información en el sitio y las apps de Android e iOS.",
    eyebrow: "Legal",
    h1: "Política de privacidad",
    updated: "Última actualización: 21 de diciembre de 2026",
    lead: `${SITE_NAME} (${SITE_URL}) es una guía independiente de la elección presidencial de EE. UU. Esta política cubre el sitio web y las apps de Android e iOS (paquete site.votepulse.app).`,
    contact: "Consultas: ",
    deleteHeading: "Eliminar tus datos",
    deleteLead: "VotePulse (site.votepulse.app) no usa cuentas. Para pedir la eliminación de datos asociados a tu dispositivo:",
    deleteSteps: [
      `Escribe a ${SUPPORT_EMAIL} con el asunto “Delete my data”.`,
      "Indica qué datos quieres eliminar, como mensajes de soporte anteriores. Usa la dirección original. No envíes contraseñas ni identificadores del dispositivo.",
      "Borra el almacenamiento de VotePulse en Android para eliminar preferencias. Firebase gestiona los tokens de notificación. No podemos buscarlos por correo. Puedes desactivar avisos y restablecer el identificador de publicidad en Android.",
    ],
    sections: [
      {
        heading: "Qué recopilamos",
        body: "La app y el sitio muestran encuestas públicas, el calendario electoral y noticias de campaña. No pedimos una cuenta. En Android podemos tratar: idioma y tema guardados en el dispositivo; un token de Firebase Cloud Messaging para avisos opcionales de encuestas nuevas; e identificadores básicos de Google Play services. El navegador guarda localmente el idioma, el tema y el filtro de partido. El acceso opcional con Google usa Firebase Authentication, que procesa tu identificador, nombre y correo y mantiene la sesión en el navegador hasta que la cierres. El filtro de partido no se vincula a tu cuenta.",
      },
      {
        heading: "Notificaciones",
        body: "Si permites notificaciones, el dispositivo se suscribe a un tema de encuestas presidenciales nuevas. Puedes desactivarlas en los ajustes de Android. No enviamos correo comercial.",
      },
      {
        heading: "Publicidad",
        body: "VotePulse usa Google AdMob en Android y a partir de la versión 1.0.1 en iOS. En iOS, el idioma y el tema se guardan en el dispositivo y puedes borrarlos al eliminar la app. La personalización de anuncios está desactivada en iOS. Google puede procesar impresiones de anuncios, errores y datos de rendimiento. Google AdMob puede recopilar y compartir el identificador de publicidad y otros identificadores del dispositivo, direcciones IP para estimar la ubicación aproximada, interacciones con la app y datos de diagnóstico para publicidad, análisis y prevención de fraude. Cuando es necesario, la app solicita tu consentimiento. Puedes revisar o retirar tus preferencias en Perfil → Opciones de privacidad de anuncios si aparece ese control, y restablecer o limitar el identificador en los ajustes de Android. Los anuncios pueden aparecer al cambiar de pantalla.",
      },
      {
        heading: "Analítica e informes de fallos",
        body: "Podemos usar Google Firebase (Analytics, Crashlytics, Cloud Messaging) para estabilidad y uso. Tratan identificadores de instancia y registros técnicos, según la política de Google.",
      },
      {
        heading: "Fuentes de encuestas y noticias",
        body: "Las cifras salen de publicaciones públicas de encuestadoras (VoteHub y fuentes similares). Los titulares se recogen de feeds públicos. No recopilamos padrones ni donaciones de campaña.",
      },
      {
        heading: "Compartir",
        body: "Compartimos información con Google (Play, Firebase, AdMob) para operar la app. No vendemos información personal. No compartimos contactos. Solo respondemos a requerimientos legales cuando la ley lo exige.",
      },
      {
        heading: "Menores",
        body: "VotePulse no está dirigido a menores de 13 años. No recopilamos a sabiendas información personal de niños.",
      },
      {
        heading: "Conservación",
        body: "Idioma y tema permanecen en el dispositivo hasta que borres los datos de la app. Firebase gestiona los tokens independientemente de los permisos de notificación. El identificador de publicidad sigue las reglas de Google.",
      },
      {
        heading: "Tus opciones",
        body: "Puedes denegar notificaciones, restablecer el identificador de publicidad o desinstalar la app.",
      },
    ],
  },
  ru: {
    title: "Политика конфиденциальности",
    description: "Как VotePulse собирает, использует и передаёт данные на сайте и в приложениях для Android и iOS.",
    eyebrow: "Правовая информация",
    h1: "Политика конфиденциальности",
    updated: "Обновлено: 21 декабря 2026",
    lead: `${SITE_NAME} (${SITE_URL}) — независимый справочник по президентским выборам в США. Эта политика относится к сайту и приложениям для Android и iOS (пакет site.votepulse.app).`,
    contact: "Вопросы: ",
    deleteHeading: "Удаление данных",
    deleteLead: "VotePulse (site.votepulse.app) не использует аккаунты. Чтобы запросить удаление данных, связанных с устройством:",
    deleteSteps: [
      `Напишите на ${SUPPORT_EMAIL} с темой «Delete my data».`,
      "Укажите, какие данные удалить, например переписку с поддержкой. Пишите с адреса, с которого обращались. Не присылайте пароли или идентификаторы устройства.",
      "Чтобы удалить настройки, очистите хранилище VotePulse в Android. Токенами уведомлений управляет Firebase. По почте найти токен нельзя. В Android можно отключить уведомления и сбросить рекламный идентификатор.",
    ],
    sections: [
      {
        heading: "Что мы собираем",
        body: "Приложение и сайт показывают публичные опросы, календарь выборов и новости кампании. Аккаунт не нужен. На Android можем обрабатывать: язык и тему на устройстве; токен Firebase Cloud Messaging для необязательных уведомлений о новых опросах; базовые идентификаторы Google Play services. Язык, тема и фильтр партий сохраняются локально в браузере. При добровольном входе через Google сервис Firebase Authentication обрабатывает идентификатор, имя и почту и сохраняет сеанс в браузере до выхода. Фильтр партий не привязан к аккаунту.",
      },
      {
        heading: "Уведомления",
        body: "Если вы разрешите уведомления, устройство подписывается на тему новых президентских опросов. Их можно отключить в настройках Android. Маркетинговую почту мы не шлём.",
      },
      {
        heading: "Реклама",
        body: "VotePulse использует Google AdMob на Android и с версии 1.0.1 на iOS. В iOS язык и тема хранятся на устройстве. Удаление приложения стирает эти настройки. Персонализация рекламы в iOS отключена. Google может обрабатывать сведения о показах рекламы, сбоях и производительности. Google AdMob может собирать и передавать рекламный и другие идентификаторы устройства, IP-адрес для определения приблизительного местоположения, сведения о взаимодействиях с приложением и диагностические данные для рекламы, аналитики и предотвращения мошенничества. При необходимости приложение запрашивает согласие. Его можно изменить или отозвать в разделе настроек конфиденциальности рекламы в профиле, когда он доступен. Рекламный идентификатор можно сбросить или ограничить в настройках Android. Реклама может появляться при переходе между экранами.",
      },
      {
        heading: "Аналитика и сбои",
        body: "Можем использовать Google Firebase (Analytics, Crashlytics, Cloud Messaging) для стабильности и статистики. Эти сервисы обрабатывают идентификаторы экземпляра и технические логи по политике Google.",
      },
      {
        heading: "Источники опросов и новостей",
        body: "Цифры опросов берутся из публичных публикаций центров (VoteHub и похожие источники). Заголовки новостей — из открытых лент. Мы не собираем списки избирателей и данные о пожертвованиях.",
      },
      {
        heading: "Передача",
        body: "Данные передаются Google (Play, Firebase, AdMob), чтобы приложение работало. Персональные данные мы не продаём. Контакты не передаём. Запросы властей исполняем только когда это требует закон.",
      },
      {
        heading: "Дети",
        body: "VotePulse не предназначен для детей младше 13 лет. Мы сознательно не собираем их персональные данные.",
      },
      {
        heading: "Срок хранения",
        body: "Язык и тема остаются на устройстве, пока вы не очистите данные приложения. Firebase управляет токенами независимо от разрешения на уведомления. Рекламный идентификатор хранится по правилам Google.",
      },
      {
        heading: "Ваш выбор",
        body: "Можно отказаться от уведомлений, сбросить рекламный идентификатор или удалить приложение.",
      },
    ],
  },
} as const;

export default function PrivacyPage() {
  const { language } = useLanguage();
  const t = copy[language];
  return (
    <>
      <Seo title={t.title} description={t.description} path="/privacy" />
      <div className="campaign-stack">
        <section className="campaign-page-intro">
          <p className="campaign-kicker"><span className="campaign-kicker__dot" />{t.eyebrow}</p>
          <h1>{t.h1}</h1>
          <p>{t.updated}</p>
          <p>{t.lead}</p>
        </section>
        {t.sections.map((section) => (
          <section className="campaign-panel" key={section.heading}>
            <h2>{section.heading}</h2>
            <p>{section.body}</p>
          </section>
        ))}
        <section className="campaign-panel campaign-panel--list" id="delete" style={{ scrollMarginTop: "5.5rem" }}>
          <h2>{t.deleteHeading}</h2>
          <p>{t.deleteLead}</p>
          <a href={`mailto:${SUPPORT_EMAIL}?subject=Delete%20my%20data`}>{SUPPORT_EMAIL}</a>
          <ul>
            {t.deleteSteps.map((step, index) => (
              <li key={step}>
                <span>{String(index + 1).padStart(2, "0")}</span>
                <div><p>{step}</p></div>
              </li>
            ))}
          </ul>
        </section>
        <section className="campaign-panel">
          <p>{t.contact}<a href={`mailto:${SUPPORT_EMAIL}`}>{SUPPORT_EMAIL}</a></p>
        </section>
      </div>
    </>
  );
}
