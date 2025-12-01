import { useEffect } from 'react';
import PageShell from '../components/PageShell';
import StatCard from '../components/StatCard';
import useTaskStore from '../store/useTaskStore';
import type { Task } from '../store/types';

const labels: Record<Task['category'], string> = {
  shooting: 'Shooting',
  defense: 'Defense',
  conditioning: 'Conditioning',
  strategy: 'Strategy',
};

const InsightsPage = () => {
  const { tasks, fetchTasks, hydrateFromCache } = useTaskStore();

  useEffect(() => {
    hydrateFromCache();
    fetchTasks().catch(() => undefined);
  }, [fetchTasks, hydrateFromCache]);

  const total = tasks.length;
  const completed = tasks.filter((task) => task.completed).length;
  const active = total - completed;
  const completionRate = total ? Math.round((completed / total) * 100) : 0;
  const intensityMap = tasks.reduce(
    (acc, task) => {
      acc[task.intensity] += 1;
      return acc;
    },
    { low: 0, medium: 0, high: 0 }
  );

  const nextThree = tasks
    .filter((task) => !task.completed && task.dueDate)
    .sort((a, b) => new Date(a.dueDate!).getTime() - new Date(b.dueDate!).getTime())
    .slice(0, 3);

  return (
    <PageShell>
      <div className="grid two" style={{ marginBottom: '2rem' }}>
        <StatCard label="Total Tasks" value={`${total}`} sublabel={`${active} active / ${completed} completed`} />
        <StatCard label="Completion Rate" value={`${completionRate}%`} sublabel="Overall performance" />
        <StatCard label="High Intensity" value={`${intensityMap.high}`} sublabel="Maximum effort drills" />
        <StatCard label="Medium Intensity" value={`${intensityMap.medium}`} sublabel="Moderate effort drills" />
      </div>
      <section className="soft-card" style={{ padding: '1.5rem' }}>
        <h3>Upcoming Training Schedule</h3>
        <div className="grid two">
          {nextThree.length ? (
            nextThree.map((task) => (
              <article key={task._id} className="stride-card">
                <p className="chip">{labels[task.category]}</p>
                <h4 style={{ fontFamily: "'Oswald', sans-serif", textTransform: 'uppercase', letterSpacing: '0.5px', color: 'var(--gilas-blue)', marginTop: '0.5rem' }}>{task.title}</h4>
                <p style={{ color: 'var(--text-secondary)', marginTop: '0.5rem' }}>{task.description || 'No description'}</p>
                <p style={{ marginTop: '1rem', fontWeight: 700, color: 'var(--gilas-blue)', fontFamily: "'Oswald', sans-serif" }}>{new Date(task.dueDate!).toLocaleDateString()}</p>
              </article>
            ))
          ) : (
            <p style={{ color: 'var(--text-secondary)' }}>No upcoming items scheduled.</p>
          )}
        </div>
      </section>
    </PageShell>
  );
};

export default InsightsPage;

