import { useSyncExternalStore } from "react";

import type { Coords } from "@/hooks/useCurrentLocation";

export type Role = "passageiro" | "motorista";

export type Ride = {
  id: string;
  author: Role; // passageiro = chamado; motorista = carona oferecida
  mine: boolean;
  from: string;
  to: string;
  fromCoords?: Coords; // ponto exato escolhido nas sugestões
  toCoords?: Coords;
  when: Date | null; // null = agora
  seats: number; // vagas oferecidas ou pessoas no chamado
  price: string;
  accepted: number; // passageiros na carona, ou 1 se um motorista aceitou o chamado
  joined: boolean; // eu aceitei
};

// Sem backend ainda: os dados ficam na memória e somem ao fechar o app.
let rides: Ride[] = [
  { id: "1", author: "motorista", mine: false, from: "Centro", to: "UFC - Pici", when: null, seats: 3, price: "5", accepted: 0, joined: false },
  { id: "2", author: "passageiro", mine: false, from: "Messejana", to: "Aldeota", when: null, seats: 1, price: "", accepted: 0, joined: false },
];
const listeners = new Set<() => void>();

function set(next: Ride[]) {
  rides = next;
  listeners.forEach((l) => l());
}

export function useRides() {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    () => rides,
    () => rides,
  );
}

export function addRide(data: Pick<Ride, "author" | "from" | "to" | "fromCoords" | "toCoords" | "when" | "seats" | "price">) {
  set([{ ...data, id: String(Date.now()), mine: true, accepted: 0, joined: false }, ...rides]);
}

export const removeRide = (id: string) => set(rides.filter((r) => r.id !== id));

// aceitar ou desistir: nunca altera os dados da corrida, só a participação
export const toggleJoin = (id: string) =>
  set(rides.map((r) => (r.id === id ? { ...r, joined: !r.joined, accepted: r.accepted + (r.joined ? -1 : 1) } : r)));
