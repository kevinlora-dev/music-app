import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatBytes(bytes: number): string {
  if (bytes === 0) return "0 B";
  const k = 1024;
  const sizes = ["B", "KB", "MB", "GB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${(bytes / Math.pow(k, i)).toFixed(1)} ${sizes[i]}`;
}

export const INSTRUMENTOS = [
  { value: "VIOLIN", label: "Violín" },
  { value: "VIOLIN_1", label: "Violín 1" },
  { value: "VIOLIN_2", label: "Violín 2" },
  { value: "GUITARRA", label: "Guitarra" },
  { value: "PIANO", label: "Piano" },
  { value: "FLAUTA", label: "Flauta traversa" },
  { value: "VIOLONCHELO", label: "Violonchelo" },
  { value: "VIOLONCHELO_1", label: "Violonchelo 1" },
  { value: "VIOLONCHELO_2", label: "Violonchelo 2" },
  { value: "VOZ", label: "Voz / Coro" },
  { value: "OTRO", label: "Otro" },
] as const;

export const DIFICULTADES = [
  { value: "PRINCIPIANTE", label: "Principiante" },
  { value: "INTERMEDIO", label: "Intermedio" },
  { value: "AVANZADO", label: "Avanzado" },
] as const;

export function instrumentoLabel(value: string): string {
  return INSTRUMENTOS.find((i) => i.value === value)?.label ?? value;
}

export function dificultadLabel(value: string): string {
  return DIFICULTADES.find((d) => d.value === value)?.label ?? value;
}
