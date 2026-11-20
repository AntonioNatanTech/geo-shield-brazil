import "leaflet/dist/leaflet.css";
import { useEffect } from "react";
import { CircleMarker, MapContainer, Polygon, Popup, TileLayer, Tooltip, useMap } from "react-leaflet";
import type { AreaRisco, Sensor } from "@/lib/domain";
import { SEVERIDADE_LABEL, SEVERIDADE_TOM, TIPO_RISCO_LABEL } from "@/lib/rules";
import { SENSOR_LABEL } from "@/data/areas";
import { formatNumero } from "@/lib/format";

// Leaflet draws on SVG and needs concrete colors; read them from the design tokens at runtime.
function token(name: string) {
  return getComputedStyle(document.documentElement).getPropertyValue(name).trim() || "gray";
}

function FlyTo({ alvo }: { alvo: [number, number] | null }) {
  const map = useMap();
  useEffect(() => {
    if (alvo) map.flyTo(alvo, 13, { duration: 1.2 });
    else map.flyTo([-17.5, -50], 4, { duration: 1 });
  }, [alvo, map]);
  return null;
}

export default function RiskMap({
  areas,
  sensores,
  alvo,
  onSelect,
}: {
  areas: AreaRisco[];
  sensores: Sensor[];
  alvo: [number, number] | null;
  onSelect: (a: AreaRisco) => void;
}) {
  const cores = {
    safe: token("--safe"),
    warning: token("--warning"),
    danger: token("--danger"),
    tech: token("--tech"),
    navy: token("--navy"),
  };
  const corSensor = { PLUVIOMETRO: cores.tech, REGUA_FLUVIOMETRICA: cores.navy, ACELEROMETRO: cores.warning };

  return (
    <MapContainer center={[-17.5, -50]} zoom={4} minZoom={3} className="size-full" scrollWheelZoom>
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      <FlyTo alvo={alvo} />
      {areas.map((a) => {
        const cor = cores[SEVERIDADE_TOM[a.severidade]];
        return (
          <Polygon
            key={a.id}
            positions={a.poligono}
            pathOptions={{ color: cor, fillColor: cor, fillOpacity: 0.35, weight: 2 }}
            eventHandlers={{ click: () => onSelect(a) }}
          >
            <Popup>
              <strong>{a.nome}</strong>
              <br />
              {a.municipio}/{a.uf}
              <br />
              {TIPO_RISCO_LABEL[a.tipo]} · Risco {SEVERIDADE_LABEL[a.severidade]}
              <br />
              População exposta: {a.populacaoExposta == null ? 'Não informada' : formatNumero(a.populacaoExposta)}
            </Popup>
          </Polygon>
        );
      })}
      {/* Area centroids stay visible at country zoom, where small polygons vanish */}
      {areas.map((a) => (
        <CircleMarker
          key={`${a.id}-c`}
          center={a.centro}
          radius={6}
          pathOptions={{
            color: "white",
            weight: 1.5,
            fillColor: cores[SEVERIDADE_TOM[a.severidade]],
            fillOpacity: 1,
          }}
          eventHandlers={{ click: () => onSelect(a) }}
        >
          <Tooltip>{a.nome}</Tooltip>
        </CircleMarker>
      ))}
      {sensores.map((s) => (
        <CircleMarker
          key={s.id}
          center={[s.lat, s.lng]}
          radius={5}
          pathOptions={{ color: corSensor[s.tipo], weight: 3, fillColor: "white", fillOpacity: 1 }}
        >
          <Popup>
            <strong>{SENSOR_LABEL[s.tipo]}</strong>
            <br />
            {s.id}
            <br />
            Leitura: <strong>
              {s.leitura == null ? 'Sem leitura' : String(s.leitura).replace(".", ",")} {s.unidade}
            </strong>
            <br />
            Status: {s.status}
          </Popup>
        </CircleMarker>
      ))}
    </MapContainer>
  );
}
