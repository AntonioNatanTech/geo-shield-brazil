/// <reference types="vite/client" />
interface ImportMetaEnv {
  /** Base URL of the GeoRisco Spring Boot API, e.g. https://api.georisco.gov.br */
  readonly VITE_GEORISCO_API_URL?: string;
}
interface ImportMeta {
  readonly env: ImportMetaEnv;
}
