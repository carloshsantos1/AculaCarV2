import { useSyncExternalStore } from "react";
import type { SessionUser } from "../types/types";

// Guarda o usuário logado em memória para que todas as telas (Home, Perfil,
// Criar carona...) enxerguem o mesmo nome/e-mail. Ao fechar o app o login é perdido.
let currentUser: SessionUser | null = null;
const listeners = new Set<() => void>();

export const getUser = () => currentUser;

export const setUser = (user: SessionUser | null) => {
  currentUser = user;
  listeners.forEach((listener) => listener());
};

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
};

export const useUser = () => useSyncExternalStore(subscribe, getUser, getUser);
