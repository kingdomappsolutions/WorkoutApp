import { useState, useEffect, useRef } from "react"
import {
    CheckCircle2,
    Circle,
    RotateCcw,
    ChevronLeft,
    ChevronRight,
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
    const [cycleMessage, setCycleMessage] = useState("")
    const [exitingDay, setExitingDay] = useState(null)
    const [enteringDay, setEnteringDay] = useState(null)
    const [currentIndex, setCurrentIndex] = useState(0)
    const carouselRef = useRef(null)

    useEffect(() => {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(completedDays))
    }, [completedDays])

    const visibleDays = WORKOUT_DAYS.filter((w) =>
        activeTab === "completed"
            ? completedDays.includes(w.day)
            : !completedDays.includes(w.day),
    )

    // Reset scroll and index when switching tabs
    useEffect(() => {
        if (carouselRef.current) {
            carouselRef.current.scrollLeft = 0
        }
        setCurrentIndex(0)
    }, [activeTab])

    // Keep currentIndex in sync when the user swipes manually
    const handleScroll = () => {
        if (!carouselRef.current) return
        const { scrollLeft, clientWidth } = carouselRef.current
        if (clientWidth === 0) return
        const newIndex = Math.round(scrollLeft / clientWidth)
        setCurrentIndex(newIndex)
    }

    const scrollByCard = (direction) => {
        if (!carouselRef.current) return
        const targetIndex = Math.max(
            0,
            Math.min(visibleDays.length - 1, currentIndex + direction),
        )
        carouselRef.current.scrollTo({
            left: targetIndex * carouselRef.current.clientWidth,
            behavior: "smooth",
        })
        setCurrentIndex(targetIndex)
    }

    const toggleDayCompletion = (dayNumber) => {
        if (exitingDay !== null) return
        setCycleMessage("")

        const isMarkingComplete = !completedDays.includes(dayNumber)
        const idx = visibleDays.findIndex((w) => w.day === dayNumber)
        const nextWorkout = visibleDays[idx + 1] || visibleDays[idx - 1]

        setExitingDay(dayNumber)

        setTimeout(() => {
            if (dayNumber === 31 && isMarkingComplete) {
                setCompletedDays([])
                setActiveTab("incomplete")
                setCycleMessage(
                    "Day 31 complete! Cycle reset — all days are back in Incomplete.",
                )
                setEnteringDay(1)
            } else {
                setCompletedDays((prev) => {
                    if (prev.includes(dayNumber)) {
                        return prev.filter((d) => d !== dayNumber)
                    }
                    return [...prev, dayNumber].sort((a, b) => a - b)
                })

                if (nextWorkout) {
                    setEnteringDay(nextWorkout.day)
                }
            }

            setExitingDay(null)
            setCurrentIndex(0)

            if (carouselRef.current) {
                carouselRef.current.scrollLeft = 0
            }

            setTimeout(() => setEnteringDay(null), 450)
        }, 380)
    }

    const resetCycle = () => {
        if (window.confirm("Reset all 31 days back to Incomplete?")) {
            setCompletedDays([])
            setActiveTab("incomplete")
            setCycleMessage("")
            setExitingDay(null)
            setEnteringDay(1)
            setCurrentIndex(0)
            if (carouselRef.current) carouselRef.current.scrollLeft = 0
            setTimeout(() => setEnteringDay(null), 450)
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

            {/* Horizontal Swipeable Deck with Desktop Prev/Next Buttons */}
            <main className="deck-viewport">
                {visibleDays.length === 0 ? (
                    <div className="empty-card">
                        <h2>
                            {activeTab === "completed"
                                ? "No Completed Days Yet"
                                : "All Caught Up!"}
                        </h2>
                        <p>
                            {activeTab === "completed"
                                ? "Swipe through your Incomplete cards and check off a day to see it here."
                                : "Every day is marked complete."}
                        </p>
                    </div>
                ) : (
                    <div className="carousel-wrapper">
                        {visibleDays.length > 1 && (
                            <button
                                className="carousel-nav-btn prev"
                                onClick={() => scrollByCard(-1)}
                                disabled={currentIndex === 0}
                                aria-label="Previous day"
                            >
                                <ChevronLeft size={20} />
                            </button>
                        )}

                        <div
                            className="card-carousel"
                            ref={carouselRef}
                            onScroll={handleScroll}
                        >
                            {visibleDays.map((workout) => {
                                const isCompleted = completedDays.includes(
                                    workout.day,
                                )
                                const isExiting = exitingDay === workout.day
                                const isEntering = enteringDay === workout.day

                                const animClass = isExiting
                                    ? "card-exit"
                                    : isEntering
                                      ? "card-enter"
                                      : ""

                                return (
                                    <div
                                        key={workout.day}
                                        className="card-slide"
                                    >
                                        <article
                                            className={`workout-card ${animClass}`}
                                        >
                                            <div className="card-top">
                                                <span className="day-badge">
                                                    DAY {workout.day}
                                                </span>
                                                <span className="swipe-hint">
                                                    Swipe →
                                                </span>
                                            </div>

                                            <ul className="exercise-list">
                                                {workout.exercises.map((ex) => (
                                                    <li
                                                        key={ex.id}
                                                        className="exercise-item"
                                                    >
                                                        <span className="exercise-name">
                                                            {ex.name}
                                                        </span>
                                                        <span className="exercise-target">
                                                            {ex.target}
                                                        </span>
                                                    </li>
                                                ))}
                                            </ul>

                                            <label
                                                className={`complete-checkbox ${
                                                    isCompleted || isExiting
                                                        ? "checked"
                                                        : ""
                                                }`}
                                            >
                                                <input
                                                    type="checkbox"
                                                    checked={
                                                        isCompleted || isExiting
                                                    }
                                                    onChange={() =>
                                                        toggleDayCompletion(
                                                            workout.day,
                                                        )
                                                    }
                                                />
                                                {isCompleted || isExiting ? (
                                                    <CheckCircle2 size={24} />
                                                ) : (
                                                    <Circle size={24} />
                                                )}
                                                <span>
                                                    {isCompleted || isExiting
                                                        ? `Day ${workout.day} Completed`
                                                        : workout.day === 31
                                                          ? "Complete Day 31 (Resets Cycle)"
                                                          : `Mark Day ${workout.day} Complete`}
                                                </span>
                                            </label>
                                        </article>
                                    </div>
                                )
                            })}
                        </div>

                        {visibleDays.length > 1 && (
                            <button
                                className="carousel-nav-btn next"
                                onClick={() => scrollByCard(1)}
                                disabled={
                                    currentIndex >= visibleDays.length - 1
                                }
                                aria-label="Next day"
                            >
                                <ChevronRight size={20} />
                            </button>
                        )}
                    </div>
                )}
            </main>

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
