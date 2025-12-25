const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api';

/**
 * Fetch wrapper with error handling
 */
async function fetchAPI(endpoint, options = {}) {
    const url = `${API_BASE}${endpoint}`;

    const config = {
        ...options,
        headers: {
            'Content-Type': 'application/json',
            ...options.headers,
        },
    };

    const response = await fetch(url, config);

    if (!response.ok) {
        const error = await response.json().catch(() => ({ error: 'Unknown error' }));
        throw new Error(error.error || `HTTP ${response.status}`);
    }

    return response.json();
}

// ============ Day / Today ============
export async function getToday() {
    return fetchAPI('/today');
}

// ============ Missions ============
export async function getMissions() {
    return fetchAPI('/missions');
}

export async function toggleMission(missionId) {
    return fetchAPI(`/missions/${missionId}/toggle`, { method: 'POST' });
}

// ============ Water ============
export async function getWaterLogs() {
    return fetchAPI('/water/today');
}

export async function addWater(amount_ml) {
    return fetchAPI('/water', {
        method: 'POST',
        body: JSON.stringify({ amount_ml }),
    });
}

export async function deleteWaterLog(id) {
    return fetchAPI(`/water/${id}`, { method: 'DELETE' });
}

// ============ Mood ============
export async function getMood() {
    return fetchAPI('/mood');
}

export async function setMood(mood) {
    return fetchAPI('/mood', {
        method: 'POST',
        body: JSON.stringify({ mood }),
    });
}

// ============ Journal ============
export async function getJournal() {
    return fetchAPI('/journal');
}

export async function saveJournal(answer) {
    return fetchAPI('/journal', {
        method: 'POST',
        body: JSON.stringify({ answer }),
    });
}

// ============ Gym ============
export async function getRoutines() {
    return fetchAPI('/gym/routines');
}

export async function createRoutine(name, exercises) {
    return fetchAPI('/gym/routines', {
        method: 'POST',
        body: JSON.stringify({ name, exercises }),
    });
}

export async function deleteRoutine(id) {
    return fetchAPI(`/gym/routines/${id}`, { method: 'DELETE' });
}

export async function getTodayWorkouts() {
    return fetchAPI('/gym/workouts/today');
}

export async function logWorkout(exercise_id, sets, weight) {
    return fetchAPI('/gym/workouts', {
        method: 'POST',
        body: JSON.stringify({ exercise_id, sets, weight }),
    });
}

export async function updateWorkout(id, sets, weight, reps = null) {
    return fetchAPI(`/gym/workouts/${id}`, {
        method: 'PUT',
        body: JSON.stringify({ sets, weight, reps }),
    });
}

// ============ Hand Status ============
export async function setHandStatus(status) {
    return fetchAPI('/hand', {
        method: 'POST',
        body: JSON.stringify({ status }),
    });
}

export async function setHandStatusForDay(dayId, status) {
    return fetchAPI(`/hand/${dayId}`, {
        method: 'POST',
        body: JSON.stringify({ status }),
    });
}

export async function getPendingDays() {
    return fetchAPI('/hand/pending');
}

export async function getHandHistory() {
    return fetchAPI('/hand/history');
}

export async function getGymHeatmap() {
    return fetchAPI('/stats/gym-heatmap');
}

export async function getSleepStats() {
    return fetchAPI('/stats/sleep');
}

export async function updateGymStatus(status) {
    return fetchAPI('/today/gym', {
        method: 'POST',
        body: JSON.stringify({ status }),
    });
}

export async function updateSleep(bedtime, waketime) {
    return fetchAPI('/today/sleep', {
        method: 'POST',
        body: JSON.stringify({ bedtime, waketime }),
    });
}

// ============ Prayers ============
export async function getTodayPrayer() {
    return fetchAPI('/prayer/today');
}

export async function getAllPrayers() {
    return fetchAPI('/prayer');
}

export async function addPrayer(title, content, category = 'general') {
    return fetchAPI('/prayer', {
        method: 'POST',
        body: JSON.stringify({ title, content, category }),
    });
}


