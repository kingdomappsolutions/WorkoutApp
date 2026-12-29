// Schedule transcribed from Calisthenics Challenge (Days 1–31)
// Front crunches, back crunches, side crunches, and curls follow the pushup schedule.
const rawSchedule = [
    { day: 1, pushups: 10, plank: 10, squats: 10 },
    { day: 2, pushups: 10, plank: 10, squats: 10 },
    { day: 3, pushups: 10, plank: 12, squats: 12 },
    { day: 4, pushups: 11, plank: 13, squats: 13 },
    { day: 5, pushups: 11, plank: 15, squats: 15 },
    { day: 6, pushups: 11, plank: 17, squats: 17 },
    { day: 7, pushups: 12, plank: 18, squats: 18 },
    { day: 8, pushups: 12, plank: 20, squats: 20 },
    { day: 9, pushups: 13, plank: 21, squats: 21 },
    { day: 10, pushups: 13, plank: 22, squats: 22 },
    { day: 11, pushups: 13, plank: 24, squats: 24 },
    { day: 12, pushups: 14, plank: 25, squats: 25 },
    { day: 13, pushups: 14, plank: 25, squats: 25 },
    { day: 14, pushups: 14, plank: 27, squats: 27 },
    { day: 15, pushups: 15, plank: 28, squats: 28 },
    { day: 16, pushups: 15, plank: 30, squats: 30 },
    { day: 17, pushups: 15, plank: 33, squats: 33 },
    { day: 18, pushups: 16, plank: 34, squats: 34 },
    { day: 19, pushups: 16, plank: 36, squats: 36 },
    { day: 20, pushups: 17, plank: 39, squats: 39 },
    { day: 21, pushups: 17, plank: 40, squats: 40 },
    { day: 22, pushups: 18, plank: 42, squats: 42 },
    { day: 23, pushups: 18, plank: 43, squats: 43 },
    { day: 24, pushups: 20, plank: 45, squats: 45 },
    { day: 25, pushups: 20, plank: 48, squats: 48 },
    { day: 26, pushups: 21, plank: 50, squats: 50 },
    { day: 27, pushups: 22, plank: 52, squats: 52 },
    { day: 28, pushups: 22, plank: 54, squats: 54 },
    { day: 29, pushups: 23, plank: 56, squats: 56 },
    { day: 30, pushups: 24, plank: 58, squats: 58 },
    { day: 31, pushups: 25, plank: 60, squats: 60 },
]

export const WORKOUT_DAYS = rawSchedule.map(
    ({ day, pushups, plank, squats }) => ({
        day,
        exercises: [
            { id: "pushups", name: "Pushups", target: `${pushups} reps` },
            { id: "plank", name: "Plank", target: `${plank} sec` },
            { id: "squats", name: "Squats", target: `${squats} reps` },
            {
                id: "frontCrunches",
                name: "Front Crunches",
                target: `${pushups} reps`,
            },
            {
                id: "backCrunches",
                name: "Back Crunches",
                target: `${pushups} reps`,
            },
            {
                id: "sideCrunches",
                name: "Side Crunches",
                target: `${pushups} reps`,
            },
            { id: "curls", name: "Curls (10 lb)", target: `${pushups} reps` },
        ],
    }),
)
