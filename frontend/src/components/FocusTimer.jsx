import { useEffect, useState } from 'react';

const LENGTHS = [
  { minutes: 25, label: '25 min' },
  { minutes: 15, label: '15 min' },
  { minutes: 5, label: 'Break' },
];
const PAGE_TITLE = 'Student Task Tracker';

const clock = (seconds) =>
  `${String(Math.floor(seconds / 60)).padStart(2, '0')}:${String(seconds % 60).padStart(2, '0')}`;

// A study timer. It works only in the browser and never calls the API.
export default function FocusTimer({ tasks }) {
  const [minutes, setMinutes] = useState(25);
  const [seconds, setSeconds] = useState(25 * 60); // time left
  const [endsAt, setEndsAt] = useState(null); // null = not running
  const [taskId, setTaskId] = useState('');
  const task = tasks.find((item) => item.id === taskId);
  const running = endsAt !== null;
  const finished = seconds === 0;

  // Compares with the clock, so the time stays right even when the browser slows down a hidden tab
  useEffect(() => {
    if (!running) return;
    const timer = setInterval(() => {
      const left = Math.max(0, Math.ceil((endsAt - Date.now()) / 1000));
      setSeconds(left);
      if (left === 0) setEndsAt(null);
    }, 250);
    return () => clearInterval(timer);
  }, [running, endsAt]);

  // Shows the time in the browser tab as well
  useEffect(() => {
    if (finished) document.title = `Time is up | ${PAGE_TITLE}`;
    else document.title = running ? `${clock(seconds)} | ${PAGE_TITLE}` : PAGE_TITLE;
    return () => { document.title = PAGE_TITLE; };
  }, [running, finished, seconds]);

  function reset(length = minutes) {
    setEndsAt(null);
    setMinutes(length);
    setSeconds(length * 60);
  }

  return (
    <section className="timer" aria-labelledby="timer-title">
      <h2 id="timer-title">Focus timer</h2>
      <div className="lengths">
        {LENGTHS.map((length) => (
          <button key={length.minutes} aria-pressed={minutes === length.minutes} onClick={() => reset(length.minutes)}>
            {length.label}
          </button>
        ))}
      </div>
      <p className="clock" role="timer">{clock(seconds)}</p>
      <select aria-label="Task to focus on" value={task ? taskId : ''} onChange={(event) => setTaskId(event.target.value)}>
        <option value="">Choose a task</option>
        {tasks.map((item) => <option key={item.id} value={item.id}>{item.title}</option>)}
      </select>
      <div className="timer-actions">
        {!finished && (
          <button className="primary" onClick={() => setEndsAt(running ? null : Date.now() + seconds * 1000)}>
            {running ? 'Pause' : seconds < minutes * 60 ? 'Continue' : 'Start'}
          </button>
        )}
        <button onClick={() => reset()}>Reset</button>
      </div>
      <p className="timer-note" role="status">
        {finished && (task && minutes > 5 ? `Time is up for “${task.title}”.` : 'Time is up.')}
      </p>
    </section>
  );
}
