import { useState, useEffect, useRef } from "react"
import {
    ChevronLeft,
    ChevronRight,
    CheckCircle2,
    Circle,
    RotateCcw,
} from "lucide-react"
import { WORKOUT_DAYS } from "./workoutData"
import "./App.css"

const STORAGE_KEY = "workout_project_completed_days_v1"

export default function App() {
    const [completedDays, setCompletedDays] = useState(() => {
        try {
            const saved = localStorage.getItem(STORAGE_KEY)
            return saved ? JSON.parse(saved) : []
        } catch {
            return []
        }
    })

    const [activeTab, setActiveTab] = useState("incomplete") // 'incomplete' | 'completed'
    const [currentDayIndex, setCurrentDayIndex] = useState(0)
    const [cycleMessage, setCycleMessage] = useState("")

    // Touch swipe tracking
    const touchStartX = useRef(null)
    const touchEndX = useRef(null)

    useEffect(() => {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(completedDays))
    }, [completedDays])

    const currentWorkout = WORKOUT_DAYS[currentDayIndex]
    const isCurrentCompleted = completedDays.includes(currentWorkout.day)

    const visibleDays = WORKOUT_DAYS.filter((w) =>
        activeTab === "completed"
            ? completedDays.includes(w.day)
            : !completedDays.includes(w.day),
    )

    // Keep currentDayIndex in bounds when switching tabs or completing items
    const handleSelectDay = (dayNumber) => {
        const idx = WORKOUT_DAYS.findIndex((w) => w.day === dayNumber)
        if (idx !== -1) setCurrentDayIndex(idx)
    }

    const toggleDayCompletion = (dayNumber) => {
        setCycleMessage("")

        // If checking off Day 31, reset the entire cycle back to Incomplete
        if (dayNumber === 31 && !completedDays.includes(31)) {
            setCompletedDays([])
            setCurrentDayIndex(0)
            setActiveTab("incomplete")
            setCycleMessage(
                "Day 31 complete! Cycle reset — all days are back in Incomplete.",
            )
            return
        }

        setCompletedDays((prev) => {
            if (prev.includes(dayNumber)) {
                return prev.filter((d) => d !== dayNumber)
            }
            return [...prev, dayNumber].sort((a, b) => a - b)
        })
    }

    const goPrevDay = () => {
        setCurrentDayIndex((prev) => Math.max(0, prev - 1))
    }

    const goNextDay = () => {
        setCurrentDayIndex((prev) =>
            Math.min(WORKOUT_DAYS.length - 1, prev + 1),
        )
    }

    // Swipe handlers (left swipe = next day, right swipe = previous day)
    const onTouchStart = (e) => {
        touchEndX.current = null
        touchStartX.current = e.targetTouches[0].clientX
    }

    const onTouchMove = (e) => {
        touchEndX.current = e.targetTouches[0].clientX
    }

    const onTouchEnd = () => {
        if (!touchStartX.current || !touchEndX.current) return
        const distance = touchStartX.current - touchEndX.current
        const minSwipe = 50
        if (distance > minSwipe) {
            goNextDay()
        } else if (distance < -minSwipe) {
            goPrevDay()
        }
    }

    const resetCycle = () => {
        if (window.confirm("Reset all 31 days back to Incomplete?")) {
            setCompletedDays([])
            setCurrentDayIndex(0)
            setActiveTab("incomplete")
            setCycleMessage("")
        }
    }

    return (
        <div className="app-shell">
            <header className="app-header">
                <div>
                    <h1>Workout Project</h1>
                    <p className="subtitle">
                        {completedDays.length} of 31 days completed
                    </p>
                </div>
                <button
                    className="icon-btn"
                    onClick={resetCycle}
                    title="Reset Cycle"
                >
                    <RotateCcw size={18} />
                </button>
            </header>

            {cycleMessage && (
                <div className="banner-success">{cycleMessage}</div>
            )}

            {/* Swipeable Daily Card */}
            <main
                className="card-container"
                onTouchStart={onTouchStart}
                onTouchMove={onTouchMove}
                onTouchEnd={onTouchEnd}
            >
                <div className="day-nav">
                    <button
                        className="nav-arrow"
                        onClick={goPrevDay}
                        disabled={currentDayIndex === 0}
                        aria-label="Previous day"
                    >
                        <ChevronLeft size={22} />
                    </button>

                    <div className="day-title-group">
                        <span className="day-label">
                            DAY {currentWorkout.day}
                        </span>
                        <span className="swipe-hint">
                            Swipe left/right to browse days
                        </span>
                    </div>

                    <button
                        className="nav-arrow"
                        onClick={goNextDay}
                        disabled={currentDayIndex === WORKOUT_DAYS.length - 1}
                        aria-label="Next day"
                    >
                        <ChevronRight size={22} />
                    </button>
                </div>

                <ul className="exercise-list">
                    {currentWorkout.exercises.map((ex) => (
                        <li key={ex.id} className="exercise-item">
                            <span className="exercise-name">{ex.name}</span>
                            <span className="exercise-target">{ex.target}</span>
                        </li>
                    ))}
                </ul>

                <label
                    className={`complete-checkbox ${isCurrentCompleted ? "checked" : ""}`}
                >
                    <input
                        type="checkbox"
                        checked={isCurrentCompleted}
                        onChange={() => toggleDayCompletion(currentWorkout.day)}
                    />
                    {isCurrentCompleted ? (
                        <CheckCircle2 size={22} />
                    ) : (
                        <Circle size={22} />
                    )}
                    <span>
                        {isCurrentCompleted
                            ? `Day ${currentWorkout.day} Completed`
                            : currentWorkout.day === 31
                              ? "Complete Day 31 (Resets Cycle)"
                              : `Mark Day ${currentWorkout.day} Complete`}
                    </span>
                </label>
            </main>

            {/* Filtered List for Active Tab */}
            <section className="list-section">
                <h2>
                    {activeTab === "incomplete"
                        ? "Incomplete Days"
                        : "Completed Days"}
                </h2>
                {visibleDays.length === 0 ? (
                    <p className="empty-state">
                        {activeTab === "completed"
                            ? "No completed days yet. Check off a workout above!"
                            : "All days are completed!"}
                    </p>
                ) : (
                    <div className="day-pills">
                        {visibleDays.map((w) => (
                            <div
                                key={w.day}
                                className={`day-pill ${w.day === currentWorkout.day ? "active" : ""}`}
                            >
                                <button
                                    className="pill-select"
                                    onClick={() => handleSelectDay(w.day)}
                                >
                                    Day {w.day}
                                </button>
                                <input
                                    type="checkbox"
                                    checked={completedDays.includes(w.day)}
                                    onChange={() => toggleDayCompletion(w.day)}
                                    aria-label={`Toggle Day ${w.day}`}
                                />
                            </div>
                        ))}
                    </div>
                )}
            </section>

            {/* Fixed Bottom Tabs */}
            <nav className="bottom-tabs">
                <button
                    className={`tab-btn ${activeTab === "incomplete" ? "active" : ""}`}
                    onClick={() => setActiveTab("incomplete")}
                >
                    Incomplete ({31 - completedDays.length})
                </button>
                <button
                    className={`tab-btn ${activeTab === "completed" ? "active" : ""}`}
                    onClick={() => setActiveTab("completed")}
                >
                    Completed ({completedDays.length})
                </button>
            </nav>
        </div>
    )
}
