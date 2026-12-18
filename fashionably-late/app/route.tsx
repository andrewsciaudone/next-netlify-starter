import { Redirect, router } from 'expo-router';
import { useEffect, useMemo, useState } from 'react';
import { AppState, Linking, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { ExcuseList } from '../components/ExcuseList';
import { RouteMap } from '../components/RouteMap';
import { StopList } from '../components/StopList';
import { BigButton, Card, Label, Narrator } from '../components/ui';
import { copy } from '../content/copy';
import { googleMapsUrlForPlan, nextAppleLeg } from '../lib/deeplink';
import { buildExcuses } from '../lib/excuses';
import { getActivePlan } from '../lib/planStore';
import { formatClock, formatDuration } from '../lib/time';
import { colors, radius, space, type } from '../theme/tokens';

export default function RouteScreen() {
  const active = getActivePlan();
  const [seed, setSeed] = useState(0);
  const [showArrivedBanner, setShowArrivedBanner] = useState(false);

  const excuses = useMemo(
    () => (active ? buildExcuses(active.plan, active.eventName, seed) : []),
    [active, seed],
  );

  // When the user comes back to the app around arrival time, offer the recap.
  // A passive banner only. No alerts, sounds or notifications.
  useEffect(() => {
    if (!active) return;
    const check = () =>
      setShowArrivedBanner(Date.now() >= active.plan.arrival.getTime() - 2 * 60000);
    check();
    const sub = AppState.addEventListener('change', (s) => s === 'active' && check());
    return () => sub.remove();
  }, [active]);

  if (!active) return <Redirect href="/" />;
  const { plan, origin, destination, destinationName } = active;

  const startGoogle = () => Linking.openURL(googleMapsUrlForPlan(plan, origin, destination));
  const apple = nextAppleLeg(plan, destination, destinationName, new Date());

  return (
    <ScrollView contentContainerStyle={styles.scroll}>
      {showArrivedBanner && (
        <Pressable style={styles.banner} onPress={() => router.push('/recap')}>
          <Text style={styles.bannerText}>{copy.route.arrivedBanner} →</Text>
        </Pressable>
      )}

      <Text style={styles.title}>{copy.route.title}</Text>
      <Narrator>{copy.route.status[plan.status]}</Narrator>

      <View style={styles.stats}>
        <Stat label={copy.route.totalDrive} value={formatDuration(plan.totalDriveMin)} />
        <Stat label={copy.route.totalStops} value={String(plan.stops.length)} />
      </View>
      <View style={styles.lateBox}>
        <Text style={styles.lateLabel}>
          {copy.route.arrival} {formatClock(plan.arrival)}
        </Text>
        <Text style={styles.lateText}>{copy.route.minutesLate(plan.minutesLate)}</Text>
      </View>

      <RouteMap
        route={plan.route.geometry}
        origin={origin}
        destination={destination}
        stops={plan.stops.map((s) => s.poi.location)}
      />

      <View style={styles.section}>
        <BigButton
          title={Platform.OS === 'ios' ? copy.route.startDrivingGoogle : copy.route.startDriving}
          onPress={startGoogle}
        />
        {Platform.OS === 'ios' && (
          <View style={{ marginTop: space.md }}>
            <BigButton
              variant="ghost"
              title={copy.route.startDrivingApple}
              onPress={() => Linking.openURL(apple.url)}
            />
            <Text style={styles.note}>
              {copy.route.nextStop(apple.name)}. {copy.route.appleNote}
            </Text>
          </View>
        )}
      </View>

      <Card style={styles.section}>
        <Label>{copy.route.stopsHeader}</Label>
        <StopList plan={plan} destinationName={destinationName} />
      </Card>

      <Card style={styles.section}>
        <Label>{copy.route.excusesHeader}</Label>
        <ExcuseList excuses={excuses} onShuffle={() => setSeed((s) => s + 1)} />
      </Card>

      <View style={{ height: space.lg }} />
      <BigButton variant="dark" title={copy.route.arrivedButton} onPress={() => router.push('/recap')} />
      <Text style={styles.safety}>{copy.safety.footer}</Text>
    </ScrollView>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.stat}>
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  scroll: { padding: space.lg, paddingBottom: 60 },
  banner: {
    backgroundColor: colors.ink,
    borderRadius: radius.md,
    padding: space.md,
    marginBottom: space.md,
  },
  bannerText: { ...type.body, fontWeight: '800', color: colors.bg },
  title: { ...type.h1, color: colors.ink },
  stats: { flexDirection: 'row', gap: space.sm, marginTop: space.lg },
  stat: {
    flex: 1,
    borderWidth: 2.5,
    borderColor: colors.line,
    borderRadius: radius.md,
    backgroundColor: colors.surface,
    padding: space.md,
  },
  statValue: { ...type.h2, fontWeight: '900', color: colors.ink },
  statLabel: { ...type.label, fontSize: 11, color: colors.inkMuted, marginTop: 2, marginBottom: 0 },
  lateBox: {
    backgroundColor: colors.accent,
    borderWidth: 2.5,
    borderColor: colors.line,
    borderRadius: radius.md,
    padding: space.md,
    marginVertical: space.md,
  },
  lateLabel: { ...type.label, color: colors.accentInk, marginBottom: 2 },
  lateText: { ...type.h2, color: colors.accentInk },
  section: { marginTop: space.lg },
  note: { ...type.small, color: colors.inkMuted, marginTop: space.sm },
  safety: { ...type.small, color: colors.inkMuted, textAlign: 'center', marginTop: space.lg },
});
