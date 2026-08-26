CREATE TABLE IF NOT EXISTS health_tips (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  week_number INTEGER NOT NULL CHECK (week_number BETWEEN 1 AND 40),
  category VARCHAR(40) NOT NULL,
  language VARCHAR(2) NOT NULL CHECK (language IN ('en', 'rw')),
  title VARCHAR(255) NOT NULL,
  content TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (week_number, category, language)
);

CREATE INDEX IF NOT EXISTS idx_health_tips_filters
  ON health_tips (week_number, category, language);

INSERT INTO health_tips (week_number, category, language, title, content)
SELECT week_number, category, language,
  CASE language
    WHEN 'en' THEN 'Week ' || week_number || ': ' || initcap(replace(category, '_', ' '))
    ELSE 'Icyumweru cya ' || week_number || ': ' ||
      CASE category
        WHEN 'nutrition' THEN 'Imirire myiza'
        WHEN 'wellbeing' THEN 'Ubuzima bwiza'
        WHEN 'appointments' THEN 'Gahunda yo kwa muganga'
        ELSE 'Ibimenyetso byo kwitondera'
      END
  END,
  CASE language
    WHEN 'en' THEN CASE category
      WHEN 'nutrition' THEN 'Choose varied foods, drink safe water, and include iron-rich foods in your meals.'
      WHEN 'wellbeing' THEN 'Rest when you can, stay gently active, and talk to someone you trust about how you feel.'
      WHEN 'appointments' THEN 'Keep your antenatal care appointments and write down questions before each visit.'
      ELSE 'Seek urgent medical care for heavy bleeding, severe headache, trouble breathing, or reduced baby movement.'
    END
    ELSE CASE category
      WHEN 'nutrition' THEN 'Rya indyo itandukanye, unywe amazi meza, kandi ushyiremo ibiribwa bikungahaye ku butare.'
      WHEN 'wellbeing' THEN 'Ruhuka igihe ubishoboye, ukore imyitozo yoroheje, kandi ubwire uwo wizeye uko wiyumva.'
      WHEN 'appointments' THEN 'Jya ku biganiro byo kwa muganga kandi wandike ibibazo ushaka kubaza mbere yo kujyayo.'
      ELSE 'Jya kwa muganga byihutirwa niba kuva cyane, kubabara umutwe bikabije, guhumeka nabi, cyangwa umwana atagikina.'
    END
  END
FROM generate_series(1, 40) AS weeks(week_number)
CROSS JOIN unnest(ARRAY['nutrition', 'wellbeing', 'appointments', 'warning_signs']) AS categories(category)
CROSS JOIN unnest(ARRAY['en', 'rw']) AS languages(language)
ON CONFLICT (week_number, category, language) DO NOTHING;
