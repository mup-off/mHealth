-- Replace the repeated tip texts with content that follows the pregnancy:
--   baby_development: one text per week
--   nutrition, wellbeing, warning_signs: one text per trimester
--   appointments: the next of the 8 recommended ANC contacts (weeks 12, 20, 26, 30, 34, 36, 38, 40)
-- The medical content and the Kinyarwanda need review by a health professional and a native speaker.

INSERT INTO health_tips (week_number, category, language, title, content)
SELECT t.week_number, 'baby_development', l.language,
  CASE l.language
    WHEN 'en' THEN 'Week ' || t.week_number || ': Your baby''s development'
    ELSE 'Icyumweru cya ' || t.week_number || ': Imikurire y''umwana'
  END,
  CASE l.language WHEN 'en' THEN t.en ELSE t.rw END
FROM (VALUES
  (1, 'Pregnancy is counted from the first day of your last period, so there is no baby yet. Your body is preparing for a possible pregnancy.', 'Inda ibarwa uhereye ku munsi wa mbere w''imihango iheruka, bityo nta mwana urabaho. Umubiri wawe uritegura gusama.'),
  (2, 'Around the end of this week an egg is released and may be fertilised.', 'Ahagana mu mpera z''iki cyumweru intanga ngore irarekurwa, ishobora guhura n''intanga ngabo.'),
  (3, 'The fertilised egg divides into many cells and travels towards the womb.', 'Intanga yahuye n''indi igenda yigabanyamo uturemangingo twinshi yerekeza muri nyababyeyi.'),
  (4, 'The tiny group of cells settles into the lining of the womb. A pregnancy test may now be positive.', 'Uturemangingo duto dufata ku rukuta rwa nyababyeyi. Ikizamini cy''inda gishobora kwerekana ko utwite.'),
  (5, 'The brain, spinal cord and heart are starting to form.', 'Ubwonko, urutirigongo n''umutima bitangiye kwirema.'),
  (6, 'The heart is beginning to beat, and small buds appear that will become arms and legs.', 'Umutima utangiye gutera, kandi hagaragara utumera tuzavamo amaboko n''amaguru.'),
  (7, 'The face is taking shape, and the brain is growing quickly.', 'Isura itangiye kwirema, kandi ubwonko burakura vuba.'),
  (8, 'Fingers and toes are forming. Your baby is about 1.6 cm long.', 'Intoki n''amano biri kwirema. Umwana wawe afite uburebure bwa santimetero 1,6.'),
  (9, 'The main organs keep developing, and tiny muscles are starting to form.', 'Ingingo z''ingenzi zikomeza gukura, kandi imitsi mito itangiye kwirema.'),
  (10, 'All the main organs are now in place and will keep growing. Your baby is about 3 cm long.', 'Ingingo z''ingenzi zose zamaze kwirema kandi zizakomeza gukura. Umwana afite uburebure bwa santimetero 3.'),
  (11, 'Your baby is moving, but is still too small for you to feel it.', 'Umwana wawe aranyeganyega, ariko aracyari muto ku buryo utabyumva.'),
  (12, 'Fingers and toes are separated, and nails are starting to grow. Your baby is about 5 to 6 cm long.', 'Intoki n''amano byaratandukanye, kandi inzara zitangiye kumera. Umwana afite uburebure bwa santimetero 5 kugeza kuri 6.'),
  (13, 'Your baby''s body is growing faster now to catch up with the head.', 'Umubiri w''umwana urakura vuba kugira ngo ujyane n''umutwe.'),
  (14, 'Your baby can make small movements of the face, such as frowning.', 'Umwana ashobora kunyeganyeza isura, nko gukanja umunya.'),
  (15, 'Bones are getting harder, and your baby is starting to sense light.', 'Amagufa agenda akomera, kandi umwana atangiye kumva urumuri.'),
  (16, 'Your baby weighs about 100 grams and can move the arms and legs.', 'Umwana apima hafi garama 100 kandi ashobora kunyeganyeza amaboko n''amaguru.'),
  (17, 'Your baby is beginning to store a little fat under the skin.', 'Umwana atangiye kubika ibinure bike munsi y''uruhu.'),
  (18, 'Your baby may begin to hear sounds. Some mothers feel the first movements around now.', 'Umwana ashobora gutangira kumva amajwi. Bamwe mu babyeyi batangira kumva umwana akina muri iki gihe.'),
  (19, 'A creamy layer forms to protect your baby''s skin in the womb.', 'Hirema urwererane rurinda uruhu rw''umwana akiri mu nda.'),
  (20, 'You are halfway. Your baby is about 25 cm long from head to heel.', 'Ugeze hagati mu gihe cyo gutwita. Umwana afite uburebure bwa santimetero 25 uhereye ku mutwe ukageza ku gatsinsino.'),
  (21, 'Your baby swallows small amounts of the fluid around them, which helps the stomach develop.', 'Umwana amira amazi make amukikije, bigafasha igifu cye gukura.'),
  (22, 'Eyebrows and hair can now be seen, and your baby''s grip is getting stronger.', 'Ibitsike n''umusatsi biragaragara, kandi umwana atangiye gufata akomeje.'),
  (23, 'Your baby can hear your voice. Talking and singing to your baby is a good way to bond.', 'Umwana ashobora kumva ijwi ryawe. Kumuvugisha no kumuririmbira bibafasha gukundana.'),
  (24, 'The lungs are developing, but still need many weeks to be ready for breathing.', 'Ibihaha birakura, ariko biracyakeneye ibyumweru byinshi ngo bibashe guhumeka.'),
  (25, 'Your baby may react to loud sounds by moving.', 'Umwana ashobora kunyeganyega iyo yumvise urusaku rwinshi.'),
  (26, 'Your baby''s eyes are beginning to open.', 'Amaso y''umwana atangiye gufunguka.'),
  (27, 'Your baby now has regular times of sleeping and being awake.', 'Umwana asigaye agira igihe cyo gusinzira n''igihe cyo kuba maso.'),
  (28, 'Your baby weighs about 1 kg. Get to know your baby''s usual pattern of movement.', 'Umwana apima hafi ikilo 1. Menya uko umwana wawe asanzwe akina.'),
  (29, 'Muscles and lungs keep maturing, and the brain is growing quickly.', 'Imitsi n''ibihaha bikomeza gukura, kandi ubwonko burakura vuba.'),
  (30, 'Your baby is gaining weight and can tell light from dark.', 'Umwana ariyongera ibiro kandi ashobora gutandukanya urumuri n''umwijima.'),
  (31, 'Your baby''s arms and legs are filling out as more fat is stored under the skin.', 'Amaboko n''amaguru by''umwana biragenda bibyibuha kuko abika ibinure munsi y''uruhu.'),
  (32, 'Your baby weighs about 1.7 kg and is practising breathing movements.', 'Umwana apima hafi ikilo 1,7 kandi aritoza guhumeka.'),
  (33, 'Your baby''s bones are hardening, but the skull stays soft to make birth easier.', 'Amagufa y''umwana arakomera, ariko ay''umutwe akomeza koroha kugira ngo kuvuka byorohe.'),
  (34, 'The lungs and brain are still maturing. Your baby should keep moving as usual.', 'Ibihaha n''ubwonko biracyakura. Umwana agomba gukomeza gukina nk''uko bisanzwe.'),
  (35, 'Your baby is gaining weight quickly and has less space, but the movements should not become fewer.', 'Umwana ariyongera ibiro vuba kandi umwanya waragabanutse, ariko gukina ntibigomba kugabanuka.'),
  (36, 'Many babies turn head-down by now. Your health worker can check your baby''s position.', 'Abana benshi baba bamaze gucurama umutwe ureba hasi. Umukozi w''ubuzima ashobora kureba uko umwana aryamye.'),
  (37, 'Your baby is nearly ready. The lungs and brain are still finishing their growth.', 'Umwana ari hafi kuba yiteguye. Ibihaha n''ubwonko biracyarangiza gukura.'),
  (38, 'Your baby may move lower into your pelvis to get ready for birth.', 'Umwana ashobora kumanuka hepfo mu nda yitegura kuvuka.'),
  (39, 'Your baby is fully developed for birth. Most weigh between 2.5 and 4 kg.', 'Umwana yiteguye kuvuka. Abenshi bapima hagati y''ibiro 2,5 na 4.'),
  (40, 'This is the week of your due date. Few babies arrive on the exact day, so stay in touch with your health centre.', 'Iki ni cyo cyumweru uteganyirijwe kubyaramo. Abana bake ni bo bavuka ku munsi nyawo, bityo komeza uvugane n''ikigo nderabuzima.')
) AS t(week_number, en, rw)
CROSS JOIN (VALUES ('en'), ('rw')) AS l(language)
ON CONFLICT (week_number, category, language)
  DO UPDATE SET title = EXCLUDED.title, content = EXCLUDED.content;

UPDATE health_tips h SET content = s.content
FROM (VALUES
  (1, 13, 'nutrition', 'en', 'Take the iron and folic acid tablets your health centre gives you. If you feel sick, eat small meals often. Avoid alcohol.'),
  (1, 13, 'nutrition', 'rw', 'Fata ibinini bya feri na aside folike uhabwa ku kigo nderabuzima. Niba ugira iseseme, rya bike kenshi. Irinde inzoga.'),
  (14, 27, 'nutrition', 'en', 'Eat iron-rich foods such as beans, dodo and small fish, with fruit to help your body use the iron. Keep taking your iron and folic acid tablets.'),
  (14, 27, 'nutrition', 'rw', 'Rya ibikungahaye ku butare nk''ibishyimbo, dodo n''indagara, ubiherekeze imbuto kugira ngo umubiri ubyakire neza. Komeza ufate ibinini bya feri na aside folike.'),
  (28, 40, 'nutrition', 'en', 'Your baby is growing quickly, so add a healthy snack each day. Include beans, eggs, milk or fish, and drink plenty of safe water.'),
  (28, 40, 'nutrition', 'rw', 'Umwana arakura vuba, bityo ongeraho ifunguro rito ryiza buri munsi. Rya ibishyimbo, amagi, amata cyangwa amafi, kandi unywe amazi meza ahagije.'),
  (1, 13, 'wellbeing', 'en', 'Feeling tired is common now, so rest when you can. Ask a health worker before taking any medicine, including traditional medicine.'),
  (1, 13, 'wellbeing', 'rw', 'Kumva unaniwe ni ibisanzwe muri iki gihe, bityo ruhuka igihe ubishoboye. Banza ubaze umukozi w''ubuzima mbere yo gufata umuti uwo ari wo wose, n''uwa gakondo.'),
  (14, 27, 'wellbeing', 'en', 'Walking and other gentle activity are good for you. Sleep under a treated mosquito net, and talk to someone you trust about how you feel.'),
  (14, 27, 'wellbeing', 'rw', 'Kugenda n''amaguru n''indi myitozo yoroheje ni byiza. Ryama mu nzitiramubu iteye umuti, kandi ubwire uwo wizeye uko wiyumva.'),
  (28, 40, 'wellbeing', 'en', 'Sleep on your side. Plan your birth: choose the health facility, how you will get there, who will go with you, and what you will bring.'),
  (28, 40, 'wellbeing', 'rw', 'Ryama ku rubavu. Tegura kubyara: hitamo ikigo nderabuzima, uko uzagerayo, uzaguherekeza n''ibyo uzitwaza.'),
  (1, 13, 'warning_signs', 'en', 'Go to a health facility immediately for vaginal bleeding, severe belly pain, fever, fainting, or vomiting that stops you keeping food or water down.'),
  (1, 13, 'warning_signs', 'rw', 'Ihutire kujya kwa muganga niba uva amaraso, ubabara mu nda cyane, ufite umuriro, ugira isereri ukagwa, cyangwa uruka ku buryo utagumana ibyo kurya n''amazi.'),
  (14, 27, 'warning_signs', 'en', 'Go to a health facility immediately for vaginal bleeding, severe headache, blurred vision, sudden swelling of the face or hands, fever, or fluid leaking from the vagina.'),
  (14, 27, 'warning_signs', 'rw', 'Ihutire kujya kwa muganga niba uva amaraso, ubabara umutwe bikabije, utareba neza, ubyimba mu maso cyangwa ibiganza bitunguranye, ufite umuriro, cyangwa uva amazi mu gitsina.'),
  (28, 40, 'warning_signs', 'en', 'Go to a health facility immediately if your baby moves less than usual, or for bleeding, severe headache, blurred vision, fits, fever, trouble breathing, leaking fluid, or labour pains before week 37.'),
  (28, 40, 'warning_signs', 'rw', 'Ihutire kujya kwa muganga niba umwana akina gake kurusha ibisanzwe, cyangwa niba uva amaraso, ubabara umutwe bikabije, utareba neza, ugagara, ufite umuriro, uhumeka nabi, uva amazi, cyangwa ufashwe n''ibise mbere y''icyumweru cya 37.')
) AS s(from_week, to_week, category, language, content)
WHERE h.week_number BETWEEN s.from_week AND s.to_week
  AND h.category = s.category AND h.language = s.language;

UPDATE health_tips h SET content =
  CASE h.language
    WHEN 'en' THEN 'Antenatal contact ' || c.contact || ' of 8 is recommended around week ' || c.week ||
      '. Follow the dates your health worker gives you, and write down your questions before you go.'
    ELSE 'Isuzuma rya ' || c.contact || ' kuri 8 riteganywa ahagana mu cyumweru cya ' || c.week ||
      '. Kurikiza amatariki uhabwa n''umukozi w''ubuzima, kandi wandike ibibazo byawe mbere yo kujyayo.'
  END
FROM (VALUES (1, 1, 12), (2, 13, 20), (3, 21, 26), (4, 27, 30), (5, 31, 34), (6, 35, 36), (7, 37, 38), (8, 39, 40))
  AS c(contact, from_week, week)
WHERE h.category = 'appointments' AND h.week_number BETWEEN c.from_week AND c.week;
