"use client"

import { useEffect, useState } from "react"
import { Task } from "../types/Task";
import { getTasksFromStorage, saveTasksToStorage } from "../app/utils/storage";
import { getTodayInputDate, isSameDay } from "../app/utils/date";

function ensureHabitTasks(tasks: Task[]) {
    const today = getTodayInputDate();
  
    const habitBases = tasks.filter(
      (task) => task.category === "Hábito" && task.isHabitBase
    );
  
    if (habitBases.length === 0) return tasks;
  
    const habitInstancesToday = tasks.filter(
      (task) =>
        task.category === "Hábito" &&
        !task.isHabitBase &&
        isSameDay(task.date, today)
    );
  
    const newInstances: Task[] = [];
  
    habitBases.forEach((base) => {
      const exists = habitInstancesToday.some(
        (t) => t.title === base.title
      );
  
      if (!exists) {
        newInstances.push({
          ...base,
          id: crypto.randomUUID(),
          date: today,
          completed: false,
          isHabitBase: false,
        });
      }
    });
  
    if (newInstances.length === 0) return tasks;
  
    return [...tasks, ...newInstances];
  }

export function useTasks() {
  const [tasks, setTasks] = useState<Task[]>([]);

  // Carrega do localStorage
  useEffect(() => {
    const storedTasks = getTasksFromStorage();
    // eslint-disable-next-line react-hooks/set-state-in-effect -- hidratação: tarefas só existem no localStorage do cliente
    setTasks(storedTasks);
  }, []);

  useEffect(() => {
    if (tasks.length === 0) return;
  
    const updated = ensureHabitTasks(tasks);
  
    if (updated.length !== tasks.length) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- instancia hábitos do dia uma única vez quando a data ainda não tem a instância
      setTasks(updated);
    }
  }, [tasks]);

  // Persiste no localStorage
  useEffect(() => {
    saveTasksToStorage(tasks);
  }, [tasks]);

  function addTask(title: string, date: string, category: string) {
    if (!title.trim()) return;
  
    const isHabit = category === "Hábito";
  
    const newTask: Task = {
      id: crypto.randomUUID(),
      title,
      completed: false,
      date: isHabit ? "" : date,
      category,
      isHabitBase: isHabit,
    };
  
    setTasks((prev) => [...prev, newTask]);
  }
  
  

  function toggleTask(id: string) {
    updateTask(id, {
      completed: !tasks.find((t) => t.id === id)?.completed,
    });
  }

  function removeTask(id: string) {
    setTasks((prev) => {
      const task = prev.find((t) => t.id === id);
      if (!task) return prev;
  
      if (task.category === "Hábito") {
        return prev.filter(
          (t) =>
            !(t.category === "Hábito" && t.title === task.title)
        );
      }
  
      return prev.filter((t) => t.id !== id);
    });
  }
  

  function updateTask(id: string, data: Partial<Task>) {
    setTasks((prev) => {
      const updated = prev.map((task) =>
        task.id === id ? { ...task, ...data } : task
      );

      saveTasksToStorage(updated);
      return updated;
    });
  }

  return {
    tasks,
    addTask,
    toggleTask,
    removeTask,
    updateTask,
  };
}