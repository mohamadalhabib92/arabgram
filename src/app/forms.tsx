import React, { useEffect, useMemo, useState } from 'react';
import { View } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useTheme } from '@/kit/theme';
import { Button, Card, EmptyState, Screen, T } from '@/kit/ui';
import { AR, BackHeader } from '@/components/common';
import { UNITS } from '@/data/curriculum';
import { FORM_POSITIONS, type FormPosition, type FormQuestion } from '@/lib/formsDrill';
import { FORMS_KEY, formCardId, localDay, nextFormDue, nextFormSession, parseForms, reviewForm, saveFormBox, type FormBox } from '@/lib/formsSrs';
import { useI18n } from '@/lib/i18n';

const LABELS: Record<FormPosition, { fr: string; ar: string; en: string }> = {
  isolated: { fr: 'Isolée', ar: 'مُنْفَصِلَة', en: 'Isolated' },
  initial: { fr: 'Début', ar: 'أَوَّل', en: 'Initial' },
  medial: { fr: 'Milieu', ar: 'وَسَط', en: 'Medial' },
  final: { fr: 'Fin', ar: 'آخِر', en: 'Final' },
};

export default function FormsDrill() {
  const p = useTheme();
  const { pick } = useI18n();
  const letters = useMemo(() => UNITS.flatMap((unit) => unit.lessons.flatMap((lesson) => lesson.items.filter((item) => item.kind === 'letter').map((item) => item.ar))), []);
  const [box, setBox] = useState<FormBox | null>(null);
  const [queue, setQueue] = useState<FormQuestion[] | null>(null);
  const [index, setIndex] = useState(0);
  const [picked, setPicked] = useState<FormPosition | null>(null);
  const [correct, setCorrect] = useState(0);
  const [done, setDone] = useState(false);

  useEffect(() => {
    let alive = true;
    AsyncStorage.getItem(FORMS_KEY)
      .then((raw) => {
        if (!alive) return;
        const parsed = parseForms(raw);
        setBox(parsed);
        setQueue(nextFormSession(letters, parsed, localDay()));
      })
      .catch(() => {
        if (!alive) return;
        const empty = { cards: {} };
        setBox(empty);
        setQueue(nextFormSession(letters, empty, localDay()));
      });
    return () => {
      alive = false;
    };
  }, [letters]);

  const question = queue?.[index];
  const title = pick({ fr: 'Formes des lettres', ar: 'أَشْكَالُ الحُرُوف', en: 'Letter shapes' });

  const grade = (ok: boolean) => {
    if (!question || !box) return;
    const day = localDay();
    const id = formCardId(question.letter, question.answer);
    const cards = { ...box.cards, [id]: reviewForm(box.cards[id], ok, day) };
    const next = { cards };
    setBox(next);
    void saveFormBox(AsyncStorage, FORMS_KEY, next).catch(() => undefined);
  };

  if (!queue || !box) {
    return (
      <Screen header={<BackHeader title={title} />}>
        <T v="small" muted>{pick({ fr: 'Chargement…', ar: '…', en: 'Loading…' })}</T>
      </Screen>
    );
  }

  if (!question && !done) {
    const when = nextFormDue(box, localDay());
    return (
      <Screen header={<BackHeader title={title} />}>
        <EmptyState
          icon="checkmark-circle-outline"
          title={pick({ fr: 'Rien à revoir aujourd’hui', ar: 'لَا مُرَاجَعَةَ اليَوْم', en: 'Nothing due today' })}
          text={when ? pick({ fr: `Prochaine carte : ${when}`, ar: `البِطَاقَةُ التَّالِيَة: ${when}`, en: `Next card: ${when}` }) : pick({ fr: 'Les formes déjà vues reviendront toutes seules.', ar: 'الأَشْكَالُ تَعُودُ وَحْدَهَا', en: 'Shapes you have seen will come back on their own.' })}
        />
      </Screen>
    );
  }

  return (
    <Screen header={<BackHeader title={title} subtitle={done || !queue.length ? undefined : `${index + 1}/${queue.length}`} />}>
      {done ? (
        <Card>
          <T v="h2" center>{pick({ fr: 'Formes reconnues', ar: 'أَشْكَالٌ مَعْرُوفَة', en: 'Shapes recognized' })}</T>
          <T v="h1" center color={p.primary}>{correct}/{queue.length}</T>
          <T v="small" muted center>{pick({ fr: 'Chaque réponse avance ou recule sa boîte, sur cet appareil.', ar: 'كُلُّ جَوَابٍ يُغَيِّرُ صُنْدُوقَهُ، هُنَا.', en: 'Each answer moves its box, on this device.' })}</T>
          <Button
            title={pick({ fr: 'Suite des révisions', ar: 'تَابِعِ المُرَاجَعَة', en: 'Continue reviews' })}
            onPress={() => {
              const again = nextFormSession(letters, box, localDay());
              setQueue(again);
              setIndex(0);
              setPicked(null);
              setCorrect(0);
              setDone(false);
            }}
          />
        </Card>
      ) : question ? (
        <View style={{ gap: 12 }}>
          <Card>
            <T v="label" center>{pick({ fr: 'Où se place cette forme ?', ar: 'أَيْنَ هٰذَا الشَّكْلُ؟', en: 'Where does this shape sit?' })}</T>
            <AR size={56} center weight="700">{question.glyph}</AR>
          </Card>
          {FORM_POSITIONS.map((pos) => (
            <Button
              key={pos}
              full
              kind={picked == null ? 'secondary' : pos === question.answer ? 'success' : pos === picked ? 'danger' : 'ghost'}
              title={pick(LABELS[pos])}
              disabled={picked != null && pos !== question.answer && pos !== picked}
              onPress={() => {
                if (!picked) setPicked(pos);
              }}
            />
          ))}
          {picked ? (
            <Button
              title={index + 1 >= queue.length ? pick({ fr: 'Voir le résultat', ar: 'النَّتِيجَة', en: 'See the result' }) : pick({ fr: 'Suivant', ar: 'التَّالِي', en: 'Next' })}
              onPress={() => {
                const ok = picked === question.answer;
                grade(ok);
                const nextCorrect = correct + (ok ? 1 : 0);
                if (index + 1 >= queue.length) {
                  setCorrect(nextCorrect);
                  setDone(true);
                } else {
                  setCorrect(nextCorrect);
                  setIndex(index + 1);
                  setPicked(null);
                }
              }}
            />
          ) : null}
        </View>
      ) : null}
    </Screen>
  );
}
