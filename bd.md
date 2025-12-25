CREATE TABLE app_user (
  id UUID PRIMARY KEY,
  name TEXT,
  created_at TIMESTAMP DEFAULT NOW()
);



CREATE TABLE day (
  id UUID PRIMARY KEY,
  date DATE UNIQUE NOT NULL,
  mood TEXT CHECK (mood IN ('very_low', 'low', 'normal', 'high')),
  hand_status TEXT CHECK (hand_status IN ('open', 'closed')),
  streak INTEGER DEFAULT 0,
  gym_status BOOLEAN DEFAULT FALSE,
  sleep_bedtime TIMESTAMP,
  sleep_waketime TIMESTAMP,
  created_at TIMESTAMP DEFAULT NOW()
);


CREATE TABLE mission (
  id UUID PRIMARY KEY,
  day_id UUID REFERENCES day(id) ON DELETE CASCADE,
  type TEXT CHECK (type IN ('water', 'movement', 'emotional', 'productivity', 'gym', 'social', 'rest')),
  title TEXT NOT NULL,
  description TEXT,
  difficulty TEXT DEFAULT 'easy' CHECK (difficulty IN ('easy', 'medium', 'hard')),
  completed BOOLEAN DEFAULT FALSE,
  completed_at TIMESTAMP
);

CREATE TABLE water_log (
  id UUID PRIMARY KEY,
  day_id UUID REFERENCES day(id) ON DELETE CASCADE,
  amount_ml INTEGER NOT NULL,
  created_at TIMESTAMP DEFAULT NOW()
);


CREATE TABLE routine (
  id UUID PRIMARY KEY,
  name TEXT NOT NULL,
  active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP DEFAULT NOW()
);


CREATE TABLE exercise (
  id UUID PRIMARY KEY,
  routine_id UUID REFERENCES routine(id) ON DELETE CASCADE,
  name TEXT NOT NULL
);

CREATE TABLE workout_log (
  id UUID PRIMARY KEY,
  day_id UUID REFERENCES day(id) ON DELETE CASCADE,
  exercise_id UUID REFERENCES exercise(id) ON DELETE CASCADE,
  sets INTEGER,
  weight TEXT,
  completed BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP DEFAULT NOW()
);


CREATE TABLE journal (
  id UUID PRIMARY KEY,
  day_id UUID REFERENCES day(id) ON DELETE CASCADE,
  question TEXT,
  answer TEXT,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);


CREATE TABLE prayer (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  content TEXT NOT NULL,
  category TEXT DEFAULT 'general',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);


CREATE INDEX idx_day_date ON day(date);
CREATE INDEX idx_mission_day ON mission(day_id);
CREATE INDEX idx_water_day ON water_log(day_id);
CREATE INDEX idx_workout_day ON workout_log(day_id);
