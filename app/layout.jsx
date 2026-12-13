import '@fontsource/passions-conflict/latin-400.css';
import '@fontsource/cormorant-garamond/latin-500.css';
import './globals.css';
import './papeleria.css';
export const viewport = {width:'device-width', initialScale:1, viewportFit:'cover', themeColor:'#e7dccb'};
const title = 'Sofi y Nico · ¡Nos casamos!';
const description = 'El 20 de febrero de 2027 queremos celebrar con vos. Abrí nuestra invitación.';
const url = 'https://sofiynicoinvitacion.vercel.app/';
const images = [{
  url: new URL('sofi-y-nico.jpg', url).href,
  width: 1200,
  height: 630,
  type: 'image/jpeg',
  alt: 'Sofi y Nico abrazados en un banco al aire libre',
}];

export const metadata = {
  title,
  description,
  openGraph: { title, description, url, type: 'website', locale: 'es_AR', images },
  twitter: { card: 'summary_large_image', title, description, images },
};
export default function Layout({children}) {return <html lang="es-AR"><body>{children}</body></html>}
