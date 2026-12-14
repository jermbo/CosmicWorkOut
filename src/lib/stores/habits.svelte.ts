import type { Habit, HabitLog, HabitType } from '#lib/db/types';
import { db } from '#lib/db/database';
import { generateId } from '#lib/utils';
import { todayIso } from '#lib/date';
import { STORAGE_KEYS } from '#lib/storageKeys';
import { isHabitComplete, habitProgressPct } from '#lib/habits';
import { nextDefaultColor, withDefaultColors } from '#lib/habitColors';
import { reachesDailyGoal } from '#lib/mascot/celebrate';
import { mascotStore } from './mascot.svelte';

const TODAY_KEY = STORAGE_KEYS.habitDay;

class HabitStore {
	habits = $state<Habit[]>([]);
	logs = $state<HabitLog[]>([]);
	loaded = $state(false);

	activeHabits = $derived(
		[...this.habits].filter((h) => h.active).sort((a, b) => a.sortOrder - b.sortOrder),
	);

	/** Active habits shown in grids and completion counts — mood is tracked separately. */
	trackableHabits = $derived(this.activeHabits.filter((h) => h.type !== 'mood'));

	todayStr(): string {
		return todayIso();
	}

	todayLogs = $derived.by(() => {
		const today = todayIso();
		return this.logs.filter((l) => l.date === today);
	});

	getLog(habitId: string, date?: string): HabitLog | undefined {
		const d = date ?? this.todayStr();
		return this.logs.find((l) => l.habitId === habitId && l.date === d);
	}

	logsForDate(date: string): HabitLog[] {
		return this.logs.filter((l) => l.date === date);
	}

	valueFor(habit: Habit, date?: string): number {
		return this.getLog(habit.id, date)?.value ?? 0;
	}

	isComplete(habit: Habit, date?: string): boolean {
		return isHabitComplete(habit, this.getLog(habit.id, date));
	}

	progressPct(habit: Habit, date?: string): number {
		return habitProgressPct(habit, this.getLog(habit.id, date));
	}

	loggedCountForDate(date: string): number {
		return this.trackableHabits.filter((h) => this.isComplete(h, date)).length;
	}

	async load(): Promise<void> {
		const [habits, logs] = await Promise.all([db.habits.getAll(), db.habitLogs.getAll()]);
		const normalized = habits.map((h) => {
			if ((h.type as string) === 'duration') return { ...h, type: 'minutes' as HabitType };
			return h;
		});
		this.habits = normalized.sort((a, b) => a.sortOrder - b.sortOrder);
		this.logs = logs;
		this.loaded = true;

		const mood = this.habits.find((h) => h.type === 'mood');
		if (mood && !mood.active) {
			await this.updateHabit({ ...mood, active: true });
		}

		// v1.10.0: every habit gets a chart color; existing habits receive defaults once.
		for (const habit of withDefaultColors(this.habits)) {
			await this.updateHabit(habit);
		}

		localStorage.setItem(TODAY_KEY, this.todayStr());
	}

	async addHabit(data: {
		name: string;
		unit: string;
		type: HabitType;
		dailyGoal?: number;
		color?: string;
	}): Promise<Habit> {
		const maxOrder = this.habits.reduce((m, h) => Math.max(m, h.sortOrder), -1);
		const color =
			data.color ??
			nextDefaultColor(
				this.habits.map((h) => h.color),
				maxOrder + 1,
			);
		const habit: Habit = {
			id: generateId(),
			name: data.name,
			unit: data.unit,
			type: data.type,
			dailyGoal: data.dailyGoal,
			active: true,
			sortOrder: maxOrder + 1,
			createdAt: new Date().toISOString(),
			color,
		};
		await db.habits.put(habit);
		this.habits = [...this.habits, habit];
		return habit;
	}

	async updateHabit(habit: Habit): Promise<void> {
		await db.habits.put(habit);
		this.habits = this.habits.map((h) => {
			if (h.id === habit.id) return habit;
			return h;
		});
	}

	async toggleActive(id: string): Promise<void> {
		const habit = this.habits.find((h) => h.id === id);
		if (!habit || habit.type === 'mood') return;
		await this.updateHabit({ ...habit, active: !habit.active });
	}

	async reorder(orderedIds: string[]): Promise<void> {
		const updated = this.habits.map((h) => {
			const idx = orderedIds.indexOf(h.id);
			if (idx >= 0) return { ...h, sortOrder: idx };
			return h;
		});
		await Promise.all(updated.map((h) => db.habits.put(h)));
		this.habits = updated.sort((a, b) => a.sortOrder - b.sortOrder);
	}

	async deleteHabit(id: string): Promise<void> {
		const habit = this.habits.find((h) => h.id === id);
		if (!habit || habit.type === 'mood') return;
		await db.habits.remove(id);
		this.habits = this.habits.filter((h) => h.id !== id);
	}

	async logValue(habitId: string, value: number, date?: string): Promise<void> {
		const d = date ?? this.todayStr();
		const logId = `${habitId}:${d}`;
		const before = this.logs.find((l) => l.id === logId)?.value ?? 0;
		const entry: HabitLog = { id: logId, habitId, date: d, value };
		await db.habitLogs.put(entry);
		this.logs = [...this.logs.filter((l) => l.id !== logId), entry];
		const habit = this.habits.find((h) => h.id === habitId);
		if (habit && reachesDailyGoal(habit, before, value)) mascotStore.celebrateHabitGoal();
	}

	async increment(habitId: string, date?: string): Promise<void> {
		const existing = this.getLog(habitId, date);
		await this.logValue(habitId, (existing?.value ?? 0) + 1, date);
	}

	async toggle(habitId: string, date?: string): Promise<void> {
		const existing = this.getLog(habitId, date);
		let nextValue = 1;
		if (existing?.value) nextValue = 0;
		await this.logValue(habitId, nextValue, date);
	}

	async setMinutes(habitId: string, minutes: number, date?: string): Promise<void> {
		await this.logValue(habitId, minutes, date);
	}

	async correctValue(habitId: string, value: number, date?: string): Promise<void> {
		await this.logValue(habitId, Math.max(0, value), date);
	}

	async logMood(habitId: string, value: number, date?: string): Promise<void> {
		const clamped = Math.max(-5, Math.min(5, value));
		await this.logValue(habitId, clamped, date);
	}
}

export const habitStore = new HabitStore();
