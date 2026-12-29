import { afterEach, describe, expect, it, vi } from "vitest";

import {
  formatDateToInput,
  getTodayInputDate,
  isPast,
  isSameDay,
  isToday,
  parseDate,
} from "../src/app/utils/date";
import { formatDate } from "../src/app/utils/formatDate";
import { groupTasksByDate } from "../src/app/utils/groupTasksByDate";
import { groupTasksByDateAndCategory } from "../src/app/utils/groupTasksByDateCategory";
import type { Task } from "../src/types/Task";

function task(overrides: Partial<Task> & Pick<Task, "id" | "title" | "date">): Task {
  return {
    completed: false,
    category: "Pessoal",
    ...overrides,
  };
}

afterEach(() => {
  vi.useRealTimers();
});

describe("datas", () => {
  it("formata YYYY-MM-DD para DD/MM/YYYY", () => {
    expect(formatDate("2026-12-28")).toBe("28/12/2026");
  });

  it("faz parse de DD/MM/YYYY", () => {
    const data = parseDate("28/12/2026");

    expect(data.getFullYear()).toBe(2026);
    expect(data.getMonth()).toBe(11);
    expect(data.getDate()).toBe(28);
  });

  it("compara o mesmo dia ignorando o formato", () => {
    expect(isSameDay("2026-12-28", "2026-12-28")).toBe(true);
    expect(isSameDay("2026-12-28", "2026-12-29")).toBe(false);
    expect(isSameDay("2026-12-28", "2027-01-28")).toBe(false);
  });

  it("isToday reconhece os dois formatos e rejeita entradas inválidas", () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date(2026, 11, 28, 12, 0, 0));

    expect(isToday("2026-12-28")).toBe(true);
    expect(isToday("28/12/2026")).toBe(true);
    expect(isToday("2026-12-27")).toBe(false);
    expect(isToday("")).toBe(false);
    expect(isToday("não é data")).toBe(false);
  });

  it("isPast diferencia dias anteriores, o dia atual e dias futuros", () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date(2026, 11, 28, 12, 0, 0));

    expect(isPast("2026-12-27")).toBe(true);
    expect(isPast("27/12/2026")).toBe(true);
    expect(isPast("2026-12-28")).toBe(false);
    expect(isPast("2026-12-29")).toBe(false);
    expect(isPast("29/12/2026")).toBe(false);
  });

  it("gera a data de hoje no formato de input e converte Date para input", () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date(2026, 0, 5, 9, 30, 0));

    expect(getTodayInputDate()).toBe("2026-01-05");
    expect(formatDateToInput(new Date(2026, 11, 28))).toBe("2026-12-28");
  });
});

describe("agrupamento de tarefas", () => {
  const tarefas = [
    task({ id: "1", title: "Pagar conta", date: "2026-12-28", category: "Financeiro" }),
    task({ id: "2", title: "Estudar React", date: "2026-12-28", category: "Estudos" }),
    task({ id: "3", title: "Correr", date: "2026-12-29", category: "Saúde", completed: true }),
  ];

  it("groupTasksByDate separa por data preservando a ordem", () => {
    const grupos = groupTasksByDate(tarefas);

    expect(Object.keys(grupos)).toEqual(["2026-12-28", "2026-12-29"]);
    expect(grupos["2026-12-28"].map((t) => t.id)).toEqual(["1", "2"]);
    expect(grupos["2026-12-29"].map((t) => t.id)).toEqual(["3"]);
  });

  it("groupTasksByDateAndCategory agrupa por data e depois por categoria", () => {
    const grupos = groupTasksByDateAndCategory(tarefas);

    expect(Object.keys(grupos)).toEqual(["2026-12-28", "2026-12-29"]);
    expect(Object.keys(grupos["2026-12-28"])).toEqual(["Financeiro", "Estudos"]);
    expect(grupos["2026-12-28"]["Estudos"][0].title).toBe("Estudar React");
    expect(grupos["2026-12-29"]["Saúde"][0].completed).toBe(true);
  });
});
