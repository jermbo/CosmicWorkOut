import type { Program, Routine, RoutineColor, Week } from '../types';
import { STRENGTH_DISCIPLINE_ID, singleSection } from '#lib/discipline';
import { estimateMinutes } from '#lib/training/guidance';
import { strengthExerciseSeeds } from './strength-exercises';

const typeOf = new Map(strengthExerciseSeeds.map((e) => [e.id, e.exerciseType]));

type ExerciseSlot = { itemId: string; sets: number; reps: string };

type RoutineTemplate = {
	letter: 'A' | 'B' | 'C';
	name: string;
	focus: string;
	color: RoutineColor;
	exercises: ExerciseSlot[];
};

type CourseConfig = {
	id: string;
	name: string;
	level: 'beginner' | 'intermediate';
	description: string;
	durationWeeks: number;
	routines: [RoutineTemplate, RoutineTemplate, RoutineTemplate];
};

const PROGRESSION =
	'Pick a weight that leaves 2–3 reps in the tank. When every set reaches the top of its range, add one weight step next time.';

const COURSES: CourseConfig[] = [
	{
		id: 'st-beginner-101',
		name: 'Beginner 101',
		level: 'beginner',
		description: `Machine and bodyweight basics — learn to squat, hinge, push, and pull on machines and cables. Three full-body sessions a week. ${PROGRESSION}`,
		durationWeeks: 4,
		routines: [
			{
				letter: 'A',
				name: 'Machine Full Body',
				focus: 'Leg press · Chest press · Pulldown',
				color: 'lime',
				exercises: [
					{ itemId: 'st-leg-press', sets: 3, reps: '8-12' },
					{ itemId: 'st-machine-chest-press', sets: 3, reps: '8-12' },
					{ itemId: 'st-lat-pulldown-wide', sets: 3, reps: '8-12' },
					{ itemId: 'st-machine-shoulder-press', sets: 3, reps: '8-12' },
					{ itemId: 'st-leg-curl', sets: 3, reps: '10-15' },
					{ itemId: 'st-plank', sets: 3, reps: '30 s' },
				],
			},
			{
				letter: 'B',
				name: 'Bodyweight & Cables',
				focus: 'Goblet squat · Rows · Push-ups',
				color: 'lavender',
				exercises: [
					{ itemId: 'st-goblet-squat', sets: 3, reps: '8-12' },
					{ itemId: 'st-seated-cable-row', sets: 3, reps: '8-12' },
					{ itemId: 'st-push-ups', sets: 3, reps: '8-12' },
					{ itemId: 'st-glute-bridge', sets: 3, reps: '10-15' },
					{ itemId: 'st-face-pull', sets: 3, reps: '12-15' },
					{ itemId: 'st-side-plank', sets: 3, reps: '20 s ea' },
				],
			},
			{
				letter: 'C',
				name: 'Hinge & Machines',
				focus: 'KB deadlift · Machine row · Pec deck',
				color: 'red',
				exercises: [
					{ itemId: 'st-kb-deadlift', sets: 3, reps: '8-12' },
					{ itemId: 'st-machine-row', sets: 3, reps: '8-12' },
					{ itemId: 'st-lat-pulldown-close', sets: 3, reps: '8-12' },
					{ itemId: 'st-pec-deck', sets: 3, reps: '10-15' },
					{ itemId: 'st-leg-extension', sets: 3, reps: '10-15' },
					{ itemId: 'st-dead-bug', sets: 3, reps: '6-10 ea' },
				],
			},
		],
	},
	{
		id: 'st-beginner-102',
		name: 'Beginner 102',
		level: 'beginner',
		description: `Dumbbell fundamentals — presses, rows, hinges, and one-leg work, plus a cable row and pulldown. Build on Beginner 101. ${PROGRESSION}`,
		durationWeeks: 4,
		routines: [
			{
				letter: 'A',
				name: 'DB Push & Pull',
				focus: 'Goblet squat · Bench · One-arm row',
				color: 'lime',
				exercises: [
					{ itemId: 'st-goblet-squat', sets: 3, reps: '8-12' },
					{ itemId: 'st-db-bench-press', sets: 3, reps: '8-12' },
					{ itemId: 'st-one-arm-db-row', sets: 3, reps: '8-12 ea' },
					{ itemId: 'st-db-curl', sets: 3, reps: '10-15' },
					{ itemId: 'st-db-tricep-extension', sets: 3, reps: '10-15' },
					{ itemId: 'st-plank', sets: 3, reps: '45 s' },
				],
			},
			{
				letter: 'B',
				name: 'Unilateral Legs',
				focus: 'Reverse lunge · Incline press · Pulldown',
				color: 'lavender',
				exercises: [
					{ itemId: 'st-reverse-lunge', sets: 3, reps: '8-12 ea' },
					{ itemId: 'st-incline-db-bench', sets: 3, reps: '8-12' },
					{ itemId: 'st-lat-pulldown-wide', sets: 3, reps: '8-12' },
					{ itemId: 'st-step-up', sets: 3, reps: '8-12 ea' },
					{ itemId: 'st-standing-calf-raise', sets: 3, reps: '10-15' },
					{ itemId: 'st-side-plank', sets: 3, reps: '30 s ea' },
				],
			},
			{
				letter: 'C',
				name: 'Hinge & Press',
				focus: 'DB RDL · Overhead press · Cable row',
				color: 'red',
				exercises: [
					{ itemId: 'st-db-rdl', sets: 3, reps: '8-12' },
					{ itemId: 'st-db-ohp', sets: 3, reps: '8-12' },
					{ itemId: 'st-seated-cable-row', sets: 3, reps: '8-12' },
					{ itemId: 'st-bench-dip', sets: 3, reps: '8-12' },
					{ itemId: 'st-hammer-curl', sets: 3, reps: '10-15' },
					{ itemId: 'st-dead-bug', sets: 3, reps: '6-10 ea' },
				],
			},
		],
	},
	{
		id: 'st-beginner-103',
		name: 'Beginner 103',
		level: 'beginner',
		description: `Barbell introduction — squat, bench, overhead press, row, and deadlift. The bridge from dumbbells to the bar. ${PROGRESSION}`,
		durationWeeks: 4,
		routines: [
			{
				letter: 'A',
				name: 'Barbell Basics',
				focus: 'Squat · Bench · Row',
				color: 'lime',
				exercises: [
					{ itemId: 'st-bb-squat', sets: 3, reps: '6-10' },
					{ itemId: 'st-bb-bench-press', sets: 3, reps: '6-10' },
					{ itemId: 'st-bb-bent-over-row', sets: 3, reps: '6-10' },
					{ itemId: 'st-leg-curl', sets: 3, reps: '10-15' },
					{ itemId: 'st-tricep-bar-pushdown', sets: 3, reps: '10-15' },
					{ itemId: 'st-plank', sets: 3, reps: '45 s' },
				],
			},
			{
				letter: 'B',
				name: 'Hinge & Overhead',
				focus: 'RDL · Overhead press · Pulldown',
				color: 'lavender',
				exercises: [
					{ itemId: 'st-rdl', sets: 3, reps: '8-12' },
					{ itemId: 'st-bb-ohp', sets: 3, reps: '6-10' },
					{ itemId: 'st-lat-pulldown-wide', sets: 3, reps: '8-12' },
					{ itemId: 'st-leg-press', sets: 3, reps: '8-12' },
					{ itemId: 'st-face-pull', sets: 3, reps: '12-15' },
					{ itemId: 'st-side-plank', sets: 3, reps: '30 s ea' },
				],
			},
			{
				letter: 'C',
				name: 'Deadlift & Incline',
				focus: 'Deadlift · Incline bench · Pull-ups',
				color: 'red',
				exercises: [
					{ itemId: 'st-bb-deadlift', sets: 3, reps: '5' },
					{ itemId: 'st-incline-bb-bench', sets: 3, reps: '6-10' },
					{ itemId: 'st-assisted-pull-up', sets: 3, reps: '6-10' },
					{ itemId: 'st-lateral-raise', sets: 3, reps: '10-15' },
					{ itemId: 'st-ez-bar-curl', sets: 3, reps: '8-12' },
					{ itemId: 'st-cable-crunch', sets: 3, reps: '12-15' },
				],
			},
		],
	},
	{
		id: 'st-home-101',
		name: 'Home 101',
		level: 'beginner',
		description: `Dumbbells and the floor — no bench, bar, or machine. Squat, hinge, push, and pull with one pair of dumbbells, three full-body sessions a week. ${PROGRESSION}`,
		durationWeeks: 4,
		routines: [
			{
				letter: 'A',
				name: 'Home Full Body',
				focus: 'Goblet squat · Floor press · Row',
				color: 'lime',
				exercises: [
					{ itemId: 'st-goblet-squat', sets: 3, reps: '8-12' },
					{ itemId: 'st-db-floor-press', sets: 3, reps: '8-12' },
					{ itemId: 'st-db-bent-over-row', sets: 3, reps: '8-12' },
					{ itemId: 'st-db-rdl', sets: 3, reps: '8-12' },
					{ itemId: 'st-lateral-raise', sets: 3, reps: '10-15' },
					{ itemId: 'st-plank', sets: 3, reps: '30 s' },
				],
			},
			{
				letter: 'B',
				name: 'Lunge & Push-Ups',
				focus: 'Lunge · Push-ups · Row',
				color: 'lavender',
				exercises: [
					{ itemId: 'st-reverse-lunge', sets: 3, reps: '8-12 ea' },
					{ itemId: 'st-push-ups', sets: 3, reps: '6-10' },
					{ itemId: 'st-db-bent-over-row', sets: 3, reps: '8-12' },
					{ itemId: 'st-glute-bridge', sets: 3, reps: '10-15' },
					{ itemId: 'st-db-curl', sets: 3, reps: '8-12' },
					{ itemId: 'st-dead-bug', sets: 3, reps: '8 ea' },
				],
			},
			{
				letter: 'C',
				name: 'Hinge & Press',
				focus: 'RDL · Overhead press · Floor press',
				color: 'red',
				exercises: [
					{ itemId: 'st-db-rdl', sets: 3, reps: '8-12' },
					{ itemId: 'st-db-ohp', sets: 3, reps: '8-12' },
					{ itemId: 'st-db-floor-press', sets: 3, reps: '8-12' },
					{ itemId: 'st-goblet-squat', sets: 3, reps: '8-12' },
					{ itemId: 'st-bent-over-reverse-fly', sets: 3, reps: '10-15' },
					{ itemId: 'st-side-plank', sets: 3, reps: '20 s ea' },
				],
			},
		],
	},
	{
		id: 'st-intermediate-101',
		name: 'Intermediate 101',
		level: 'intermediate',
		description: `Full body with a push focus — heavy bench and overhead press lead each day, with squats, hinges, and rows to keep you balanced. ${PROGRESSION}`,
		durationWeeks: 4,
		routines: [
			{
				letter: 'A',
				name: 'Heavy Bench',
				focus: 'Bench · Squat · Row',
				color: 'lime',
				exercises: [
					{ itemId: 'st-bb-bench-press', sets: 4, reps: '4-6' },
					{ itemId: 'st-bb-squat', sets: 3, reps: '4-6' },
					{ itemId: 'st-bb-bent-over-row', sets: 3, reps: '6-10' },
					{ itemId: 'st-lateral-raise', sets: 3, reps: '10-15' },
					{ itemId: 'st-tricep-rope-pushdown', sets: 3, reps: '10-15' },
					{ itemId: 'st-plank', sets: 3, reps: '60 s' },
				],
			},
			{
				letter: 'B',
				name: 'Overhead & Hinge',
				focus: 'OHP · RDL · Pull-ups',
				color: 'lavender',
				exercises: [
					{ itemId: 'st-bb-ohp', sets: 4, reps: '4-6' },
					{ itemId: 'st-rdl', sets: 3, reps: '6-10' },
					{ itemId: 'st-wide-pull-up', sets: 3, reps: '4-6' },
					{ itemId: 'st-incline-db-bench', sets: 3, reps: '8-12' },
					{ itemId: 'st-tricep-overhead-extension', sets: 3, reps: '10-15' },
					{ itemId: 'st-face-pull', sets: 3, reps: '12-15' },
				],
			},
			{
				letter: 'C',
				name: 'Incline & Dips',
				focus: 'Incline bench · Front squat · Dips',
				color: 'red',
				exercises: [
					{ itemId: 'st-incline-bb-bench', sets: 4, reps: '6-10' },
					{ itemId: 'st-front-squat', sets: 3, reps: '4-6' },
					{ itemId: 'st-seated-cable-row', sets: 3, reps: '8-12' },
					{ itemId: 'st-tricep-dip', sets: 3, reps: '8-12' },
					{ itemId: 'st-lateral-raise', sets: 3, reps: '12-15' },
					{ itemId: 'st-cable-crunch', sets: 3, reps: '12-15' },
				],
			},
		],
	},
	{
		id: 'st-intermediate-102',
		name: 'Intermediate 102',
		level: 'intermediate',
		description: `Full body with a pull focus — deadlifts, rows, and pull-ups lead each day, with presses and squats to keep you balanced. ${PROGRESSION}`,
		durationWeeks: 4,
		routines: [
			{
				letter: 'A',
				name: 'Heavy Pull',
				focus: 'Deadlift · Pull-ups · DB bench',
				color: 'lime',
				exercises: [
					{ itemId: 'st-bb-deadlift', sets: 3, reps: '4-6' },
					{ itemId: 'st-wide-pull-up', sets: 4, reps: '4-6' },
					{ itemId: 'st-db-bench-press', sets: 3, reps: '6-10' },
					{ itemId: 'st-bb-curl', sets: 3, reps: '8-12' },
					{ itemId: 'st-face-pull', sets: 3, reps: '12-15' },
					{ itemId: 'st-hanging-knee-raise', sets: 3, reps: '8-12' },
				],
			},
			{
				letter: 'B',
				name: 'Row Variations',
				focus: 'T-bar row · Squat · OHP',
				color: 'lavender',
				exercises: [
					{ itemId: 'st-t-bar-row', sets: 4, reps: '6-10' },
					{ itemId: 'st-bb-squat', sets: 3, reps: '6-10' },
					{ itemId: 'st-bb-ohp', sets: 3, reps: '6-10' },
					{ itemId: 'st-lat-pulldown-close', sets: 3, reps: '8-12' },
					{ itemId: 'st-hammer-curl', sets: 3, reps: '10-15' },
					{ itemId: 'st-reverse-fly-machine', sets: 3, reps: '10-15' },
				],
			},
			{
				letter: 'C',
				name: 'Hinge & Lats',
				focus: 'RDL · Pendlay row · Chin-ups',
				color: 'red',
				exercises: [
					{ itemId: 'st-rdl', sets: 4, reps: '6-10' },
					{ itemId: 'st-pendlay-row', sets: 4, reps: '4-6' },
					{ itemId: 'st-chin-up', sets: 3, reps: '6-10' },
					{ itemId: 'st-incline-db-bench', sets: 3, reps: '8-12' },
					{ itemId: 'st-preacher-curl', sets: 3, reps: '8-12' },
					{ itemId: 'st-straight-arm-pulldown', sets: 3, reps: '10-15' },
				],
			},
		],
	},
	{
		id: 'st-intermediate-103',
		name: 'Intermediate 103',
		level: 'intermediate',
		description: `Full body with a leg focus — squats, deadlifts, hip thrusts, and one-leg work lead each day, with a press and a pull to keep you balanced. ${PROGRESSION}`,
		durationWeeks: 4,
		routines: [
			{
				letter: 'A',
				name: 'Squat & Hinge',
				focus: 'Squat · RDL · Bench',
				color: 'lime',
				exercises: [
					{ itemId: 'st-bb-squat', sets: 4, reps: '4-6' },
					{ itemId: 'st-rdl', sets: 3, reps: '6-10' },
					{ itemId: 'st-bb-bench-press', sets: 3, reps: '6-10' },
					{ itemId: 'st-lat-pulldown-wide', sets: 3, reps: '8-12' },
					{ itemId: 'st-standing-calf-raise', sets: 4, reps: '10-15' },
					{ itemId: 'st-plank', sets: 3, reps: '60 s' },
				],
			},
			{
				letter: 'B',
				name: 'Unilateral & Front Squat',
				focus: 'Front squat · Bulgarian · DB press',
				color: 'lavender',
				exercises: [
					{ itemId: 'st-front-squat', sets: 4, reps: '4-6' },
					{ itemId: 'st-bulgarian-split-squat', sets: 3, reps: '8-12 ea' },
					{ itemId: 'st-db-ohp', sets: 3, reps: '8-12' },
					{ itemId: 'st-one-arm-db-row', sets: 3, reps: '8-12 ea' },
					{ itemId: 'st-leg-curl', sets: 3, reps: '10-15' },
					{ itemId: 'st-seated-calf-raise', sets: 3, reps: '12-15' },
				],
			},
			{
				letter: 'C',
				name: 'Posterior Chain',
				focus: 'Deadlift · Hip thrust · Lunges',
				color: 'red',
				exercises: [
					{ itemId: 'st-bb-deadlift', sets: 3, reps: '4-6' },
					{ itemId: 'st-bb-hip-thrust', sets: 4, reps: '8-12' },
					{ itemId: 'st-walking-lunge', sets: 3, reps: '10-15 ea' },
					{ itemId: 'st-incline-db-bench', sets: 3, reps: '8-12' },
					{ itemId: 'st-bb-bent-over-row', sets: 3, reps: '6-10' },
					{ itemId: 'st-hanging-knee-raise', sets: 3, reps: '8-12' },
				],
			},
		],
	},
];

function makeRoutine(courseId: string, weekNum: number, template: RoutineTemplate): Routine {
	return {
		id: `${courseId}-w${weekNum}-${template.letter.toLowerCase()}`,
		disciplineId: STRENGTH_DISCIPLINE_ID,
		name: template.name,
		letter: template.letter,
		focus: template.focus,
		color: template.color,
		estMin: estimateMinutes(
			template.exercises.map((x) => ({ ...x, exerciseType: typeOf.get(x.itemId) })),
		),
		sections: singleSection(template.exercises),
	};
}

function makeCourseWeeks(course: CourseConfig): Week[] {
	return Array.from({ length: course.durationWeeks }, (_, i) => {
		const weekNum = i + 1;
		return {
			weekNumber: weekNum,
			routines: course.routines.map((r) => makeRoutine(course.id, weekNum, r)),
		};
	});
}

function makeCourse(config: CourseConfig): Program {
	return {
		id: config.id,
		disciplineId: STRENGTH_DISCIPLINE_ID,
		name: config.name,
		description: config.description,
		durationWeeks: config.durationWeeks,
		daysPerWeek: 3,
		level: config.level,
		weeks: makeCourseWeeks(config),
		createdAt: new Date().toISOString(),
		isBuiltIn: true,
	};
}

export const strengthPrograms: Program[] = COURSES.map(makeCourse);
