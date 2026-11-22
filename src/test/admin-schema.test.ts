import { describe, expect, it } from "vitest";
import { geoJsonParaTexto, poligonoParaWkt } from "@/lib/admin-schema";

describe("Coordenadas da administração", () => {
  it("converte latitude/longitude para WKT e fecha o polígono automaticamente", () => {
    expect(poligonoParaWkt("-22.505, -43.178\n-22.505, -43.175\n-22.508, -43.175"))
      .toBe("SRID=4326;POLYGON((-43.178 -22.505,-43.175 -22.505,-43.175 -22.508,-43.178 -22.505))");
  });

  it("não aceita uma área com menos de três coordenadas", () => {
    expect(() => poligonoParaWkt("-22.5, -43.1\n-22.6, -43.2")).toThrow("pelo menos três");
  });

  it("não aceita coordenadas fora dos limites geográficos", () => {
    expect(() => poligonoParaWkt("-95, -43\n-22, -43\n-22, -44")).toThrow("fora dos limites");
  });

  it("recupera os pontos do GeoJSON sem repetir o fechamento", () => {
    const geojson = { coordinates: [[[-43.178, -22.505], [-43.175, -22.505], [-43.175, -22.508], [-43.178, -22.505]]] };
    expect(geoJsonParaTexto(geojson)).toBe("-22.505, -43.178\n-22.505, -43.175\n-22.508, -43.175");
  });
});
