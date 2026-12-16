import { Ride } from "../types/types";

export const sortRides = (rides: Ride[]): Ride[] => {
    const result = rides.sort((a, b) => {
        const dateA = new Date(`${a.created_at}T${a.ride_time}`);
        const dateB = new Date(`${b.created_at}T${b.ride_time}`);
        return dateB.getTime() - dateA.getTime();
    });

    return result.reverse();
};

export function formatTime(minutes: number): string {
    const formattedMinutes = +minutes?.toFixed(0) || 0;

    if (formattedMinutes < 60) {
        return `${minutes} min`;
    } else {
        const hours = Math.floor(formattedMinutes / 60);
        const remainingMinutes = formattedMinutes % 60;
        return `${hours}h ${remainingMinutes}m`;
    }
}

export function formatDate(dateString: string): string {
    const date = new Date(dateString);
    const day = date.getDate();
    const monthNames = [
        "January",
        "February",
        "March",
        "April",
        "May",
        "June",
        "July",
        "August",
        "September",
        "October",
        "November",
        "December",
    ];
    const month = monthNames[date.getMonth()];
    const year = date.getFullYear();

    return `${day < 10 ? "0" + day : day} ${month} ${year}`;
}
// ---------------------------------------------------------------------------
// Helpers de caronas (datas em português, máscaras e validação do formulário)
// ---------------------------------------------------------------------------

const WEEKDAYS_PT = ["dom", "seg", "ter", "qua", "qui", "sex", "sáb"];
const MONTHS_PT = [
    "jan", "fev", "mar", "abr", "mai", "jun",
    "jul", "ago", "set", "out", "nov", "dez",
];

const pad = (n: number) => String(n).padStart(2, "0");

const isSameDay = (a: Date, b: Date) =>
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate();

/** "Hoje às 14:30", "Amanhã às 07:00" ou "sex, 20 dez às 09:15". */
export function formatDeparture(iso: string): string {
    const date = new Date(iso);
    if (isNaN(date.getTime())) return "";

    const now = new Date();
    const tomorrow = new Date();
    tomorrow.setDate(now.getDate() + 1);

    const time = `${pad(date.getHours())}:${pad(date.getMinutes())}`;

    if (isSameDay(date, now)) return `Hoje às ${time}`;
    if (isSameDay(date, tomorrow)) return `Amanhã às ${time}`;

    return `${WEEKDAYS_PT[date.getDay()]}, ${date.getDate()} ${MONTHS_PT[date.getMonth()]} às ${time}`;
}

/** 12.5 -> "R$ 12,50". Valor zero vira "Grátis". */
export function formatPrice(value: number): string {
    if (!value || value <= 0) return "Grátis";
    return `R$ ${value.toFixed(2).replace(".", ",")}`;
}

/** Date -> "DD/MM/AAAA" */
export function formatDateBR(date: Date): string {
    return `${pad(date.getDate())}/${pad(date.getMonth() + 1)}/${date.getFullYear()}`;
}

/** Máscara de digitação: "15122026" -> "15/12/2026" */
export function maskDate(text: string): string {
    const digits = text.replace(/\D/g, "").slice(0, 8);
    if (digits.length > 4) return `${digits.slice(0, 2)}/${digits.slice(2, 4)}/${digits.slice(4)}`;
    if (digits.length > 2) return `${digits.slice(0, 2)}/${digits.slice(2)}`;
    return digits;
}

/** Máscara de digitação: "1430" -> "14:30" */
export function maskTime(text: string): string {
    const digits = text.replace(/\D/g, "").slice(0, 4);
    if (digits.length > 2) return `${digits.slice(0, 2)}:${digits.slice(2)}`;
    return digits;
}

/** Converte "DD/MM/AAAA" + "HH:MM" em Date. Retorna null se for inválido (ex.: 31/02). */
export function parseDateTimeBR(dateText: string, timeText: string): Date | null {
    const d = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(dateText);
    const t = /^(\d{2}):(\d{2})$/.exec(timeText);
    if (!d || !t) return null;

    const day = Number(d[1]);
    const month = Number(d[2]);
    const year = Number(d[3]);
    const hours = Number(t[1]);
    const minutes = Number(t[2]);

    const result = new Date(year, month - 1, day, hours, minutes);
    const valid =
        result.getFullYear() === year &&
        result.getMonth() === month - 1 &&
        result.getDate() === day &&
        hours < 24 &&
        minutes < 60;

    return valid ? result : null;
}

// ---------------------------------------------------------------------------
// Helpers do chat
// ---------------------------------------------------------------------------

/** "14:32" */
export function formatClock(iso: string): string {
    const date = new Date(iso);
    if (isNaN(date.getTime())) return "";
    return `${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

/** Horário na lista de conversas: "14:32" (hoje), "Ontem" ou "12/12". */
export function formatChatListTime(iso: string): string {
    const date = new Date(iso);
    if (isNaN(date.getTime())) return "";

    const now = new Date();
    const yesterday = new Date();
    yesterday.setDate(now.getDate() - 1);

    if (isSameDay(date, now)) return formatClock(iso);
    if (isSameDay(date, yesterday)) return "Ontem";
    return `${pad(date.getDate())}/${pad(date.getMonth() + 1)}`;
}
