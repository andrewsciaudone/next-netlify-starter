import * as Location from 'expo-location';
import { Link, router } from 'expo-router';
import { useEffect, useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { DateTimeField } from '../components/DateTimeField';
import { LatenessSlider } from '../components/LatenessSlider';
import { PlaceSearch, type Place } from '../components/PlaceSearch';
import { PresetPicker } from '../components/PresetPicker';
import { BigButton, Card, Label } from '../components/ui';
import { copy, presetById, type PresetId } from '../content/copy';
import { hasMapboxToken, mapboxDeps } from '../lib/config';
import { planDelay } from '../lib/planDelay';
import { setActivePlan } from '../lib/planStore';
import { addHistory, loadPrefs, savePrefs } from '../lib/storage';
import { defaultEventStart } from '../lib/time';
import type { LatLng } from '../lib/types';
import { colors, space, type } from '../theme/tokens';

type OriginState =
  | { kind: 'locating' }
  | { kind: 'current'; location: LatLng }
  | { kind: 'denied' };

export default function Home() {
  const [destination, setDestination] = useState<Place | null>(null);
  const [originState, setOriginState] = useState<OriginState>({ kind: 'locating' });
  const [manualOrigin, setManualOrigin] = useState<Place | null>(null);
  const [eventStart, setEventStart] = useState<Date>(() => defaultEventStart());
  const [departure, setDeparture] = useState<Date | null>(null); // null = now
  const [presetId, setPresetId] = useState<PresetId>('thanksgiving');
  const [customName, setCustomName] = useState('');
  const [lateness, setLateness] = useState(30);
  const [planning, setPlanning] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadPrefs().then((p) => {
      if (!p) return;
      setPresetId(p.presetId);
      setLateness(p.latenessMin);
      if (p.customEventName) setCustomName(p.customEventName);
    });
    (async () => {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') return setOriginState({ kind: 'denied' });
      try {
        const last = await Location.getLastKnownPositionAsync();
        const pos = last ?? (await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced }));
        setOriginState({ kind: 'current', location: { lat: pos.coords.latitude, lng: pos.coords.longitude } });
      } catch {
        setOriginState({ kind: 'denied' });
      }
    })();
  }, []);

  const origin: LatLng | null =
    originState.kind === 'current' ? originState.location : manualOrigin?.location ?? null;

  const plan = async () => {
    setError(null);
    if (!hasMapboxToken()) return setError(copy.home.missingToken);
    if (!destination) return setError(copy.home.missingDestination);
    if (!origin) return setError(copy.home.missingOrigin);
    setPlanning(true);
    try {
      const preset = presetById(presetId);
      const eventName = presetId === 'custom' ? customName.trim() || 'The Thing' : preset.label;
      const result = await planDelay(
        {
          origin,
          destination: destination.location,
          eventStart,
          departure: departure ?? new Date(),
          latenessMin: lateness,
        },
        mapboxDeps(),
      );
      const id = String(Date.now());
      setActivePlan({
        id,
        plan: result,
        origin,
        destination: destination.location,
        destinationName: destination.name,
        preset,
        eventName,
      });
      await Promise.all([
        savePrefs({ presetId, latenessMin: lateness, customEventName: customName }),
        addHistory({
          id,
          createdAt: new Date().toISOString(),
          destinationName: destination.name,
          presetId,
          eventName,
          minutesLate: result.minutesLate,
          stopCount: result.stops.length,
        }),
      ]);
      router.push('/route');
    } catch (e) {
      setError(`Couldn't plan a route. ${e instanceof Error ? e.message : ''}`.trim());
    } finally {
      setPlanning(false);
    }
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
          <View style={styles.brandRow}>
            <Text style={styles.brand}>{copy.appName.toUpperCase()}</Text>
            <Link href="/history" asChild>
              <Pressable hitSlop={8}>
                <Text style={styles.historyLink}>{copy.home.historyLink} →</Text>
              </Pressable>
            </Link>
          </View>
          <Text style={styles.hero}>{copy.home.title}</Text>

          <View style={styles.section}>
            <PlaceSearch
              placeholder={copy.home.destinationPlaceholder}
              value={destination}
              onSelect={setDestination}
              proximity={origin ?? undefined}
            />
          </View>

          <View style={styles.section}>
            <Label>{copy.home.fromLabel}</Label>
            {originState.kind === 'current' && <Text style={styles.fromText}>📍 {copy.home.fromCurrent}</Text>}
            {originState.kind === 'locating' && <Text style={styles.fromMuted}>{copy.home.fromLocating}</Text>}
            {originState.kind === 'denied' && (
              <>
                <Text style={styles.fromMuted}>{copy.home.fromDenied}</Text>
                <View style={{ height: space.sm }} />
                <PlaceSearch placeholder={copy.home.fromPlaceholder} value={manualOrigin} onSelect={setManualOrigin} />
              </>
            )}
          </View>

          <Card style={styles.section}>
            <Label>{copy.home.presetLabel}</Label>
            <PresetPicker
              value={presetId}
              onChange={setPresetId}
              customName={customName}
              onCustomNameChange={setCustomName}
            />
          </Card>

          <Card style={styles.section}>
            <Label>{copy.home.eventStartLabel}</Label>
            <DateTimeField value={eventStart} onChange={(d) => d && setEventStart(d)} />
          </Card>

          <Card style={styles.section}>
            <Label>{copy.home.latenessLabel}</Label>
            <LatenessSlider value={lateness} onChange={setLateness} />
          </Card>

          <Card style={styles.section}>
            <Label>{copy.home.departureLabel}</Label>
            <DateTimeField value={departure} onChange={setDeparture} nowLabel={copy.home.departureNow} />
          </Card>

          {error && <Text style={styles.error}>{error}</Text>}

          <View style={styles.section}>
            <BigButton title={planning ? copy.home.planning : copy.home.planButton} onPress={plan} loading={planning} />
          </View>
          <Text style={styles.safety}>{copy.safety.footer}</Text>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  scroll: { padding: space.lg, paddingBottom: 60 },
  brandRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: space.md },
  brand: { fontSize: 14, fontWeight: '900', letterSpacing: 2, color: colors.accent },
  historyLink: { ...type.small, fontWeight: '800', color: colors.ink },
  hero: { ...type.hero, color: colors.ink, marginBottom: space.lg },
  section: { marginBottom: space.lg },
  fromText: { ...type.body, fontWeight: '700', color: colors.ink },
  fromMuted: { ...type.body, color: colors.inkMuted },
  error: { ...type.body, fontWeight: '700', color: colors.accent, marginBottom: space.md },
  safety: { ...type.small, color: colors.inkMuted, textAlign: 'center' },
});
