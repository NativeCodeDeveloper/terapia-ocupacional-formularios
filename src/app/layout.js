import { ClerkProvider } from "@clerk/nextjs";
import { Geist, Geist_Mono } from "next/font/google";
import Script from "next/script";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata = {
  title: "Teraocupame.cl · Instrumentos de evaluación",
  description:
    "Formularios del SPM-2 y Perfil Sensorial 2 con fichas de Evaluación Inicial y descarga del informe en PDF",
};

export default function RootLayout({ children }) {
  return (
    <ClerkProvider>
      <html
        lang="es"
        className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
      >
        <head>
          {process.env.NODE_ENV === "development" && (
            <Script
              src="//unpkg.com/react-grab/dist/index.global.js"
              crossOrigin="anonymous"
              strategy="beforeInteractive"
            />
          )}
          {process.env.NODE_ENV === "development" && (
            <Script id="react-grab-abrir-editor" strategy="afterInteractive">
              {`
                (function () {
                  var intentos = 0;
                  (function esperar() {
                    var api = window.__REACT_GRAB__;
                    if (!api || typeof api.registerPlugin !== 'function') {
                      if (++intentos > 200) return;
                      return setTimeout(esperar, 50);
                    }
                    if (api.getPlugins().indexOf('abrir-editor') !== -1) return;
                    // React Grab manda rutas relativas a la raíz del repo y, en Next 16,
                    // su flujo por defecto no llega al fuente: este hook intercepta el
                    // "abrir archivo" y lo manda al route propio del proyecto
                    // (/__open-in-editor se reescribe a /dev-abrir-editor en next.config).
                    api.registerPlugin({
                      name: 'abrir-editor',
                      hooks: {
                        onOpenFile: function (filePath, lineNumber) {
                          try {
                            var params = new URLSearchParams();
                            params.set('file', filePath);
                            if (lineNumber) params.set('line', String(lineNumber));
                            params.set('column', '1');
                            fetch('/__open-in-editor?' + params.toString());
                            return true;
                          } catch (error) {
                            return false;
                          }
                        },
                      },
                    });
                  })();
                })();
              `}
            </Script>
          )}
        </head>
        <body className="min-h-full flex flex-col bg-white font-[family-name:var(--font-geist-sans)] text-neutral-900">
          {children}
        </body>
      </html>
    </ClerkProvider>
  );
}
